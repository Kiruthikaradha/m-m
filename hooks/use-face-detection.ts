'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import * as faceapi from 'face-api.js'
import type { Emotion } from '@/lib/store'

interface FaceDetectionResult {
  emotion: Emotion
  confidence: number
  margin: number
  stable: boolean
  uncertain: boolean
  quality: number
  box: {
    x: number
    y: number
    width: number
    height: number
  }
}

interface UseFaceDetectionOptions {
  onEmotionDetected?: (result: FaceDetectionResult) => void
  confidenceThreshold?: number
  consecutiveFramesRequired?: number
  marginThreshold?: number
}

export function useFaceDetection(options: UseFaceDetectionOptions = {}) {
  const {
    onEmotionDetected,
    confidenceThreshold = 0.8,
    consecutiveFramesRequired = 2,
    marginThreshold = 0.12,
  } = options

  const [isModelLoaded, setIsModelLoaded] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentDetection, setCurrentDetection] = useState<FaceDetectionResult | null>(null)
  const [faceDetected, setFaceDetected] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const detectionInterval = useRef<NodeJS.Timeout | null>(null)
  const consecutiveDetections = useRef<{ emotion: Emotion; count: number }>({ emotion: 'neutral', count: 0 })
  const smoothScoresRef = useRef<Record<Emotion, number>>({
    happy: 0,
    sad: 0,
    angry: 0,
    neutral: 1,
    surprise: 0,
  })

  // Load face-api.js models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model'

        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ])

        setIsModelLoaded(true)
        console.log('[v0] Face detection models loaded successfully')
      } catch (err) {
        console.error('[v0] Failed to load face detection models:', err)
        setError('Failed to load face detection models')
      }
    }

    loadModels()
  }, [])

  // Map face-api expressions to our emotion types
  const mapExpressionToEmotion = useCallback(
    (expressions: faceapi.FaceExpressions): { emotion: Emotion; confidence: number; margin: number } => {
      const expressionMap: Record<string, Emotion> = {
        happy: 'happy',
        sad: 'sad',
        angry: 'angry',
        fearful: 'sad',
        disgusted: 'angry',
        surprised: 'surprise',
        neutral: 'neutral',
      }

      const aggregated: Record<Emotion, number> = {
        happy: 0,
        sad: 0,
        angry: 0,
        neutral: 0,
        surprise: 0,
      }

      for (const [expression, score] of Object.entries(expressions)) {
        const mappedEmotion = expressionMap[expression]
        if (mappedEmotion) {
          aggregated[mappedEmotion] += score as number
        }
      }

      const alpha = 0.35
      const nextScores: Record<Emotion, number> = { ...smoothScoresRef.current }
      ;(Object.keys(aggregated) as Emotion[]).forEach((emotion) => {
        nextScores[emotion] = alpha * aggregated[emotion] + (1 - alpha) * smoothScoresRef.current[emotion]
      })
      smoothScoresRef.current = nextScores

      const sorted = Object.entries(nextScores).sort(([, a], [, b]) => b - a)
      const [topExpression, topScore] = sorted[0]
      const secondScore = sorted[1]?.[1] || 0

      return {
        emotion: (topExpression as Emotion) || 'neutral',
        confidence: topScore as number,
        margin: (topScore as number) - (secondScore as number),
      }
    },
    []
  )

  // Start detection loop
  const startDetection = useCallback(
    async (video: HTMLVideoElement, canvas?: HTMLCanvasElement) => {
      if (!isModelLoaded) {
        setError('Models not loaded yet')
        return
      }

      videoRef.current = video
      if (canvas) canvasRef.current = canvas

      setIsDetecting(true)
      setError(null)

      const detectFace = async () => {
        if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return

        try {
          const detections = await faceapi
            .detectSingleFace(
              videoRef.current,
              new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.55 })
            )
            .withFaceLandmarks()
            .withFaceExpressions()

          if (detections) {
            setFaceDetected(true)
            const { emotion, confidence, margin } = mapExpressionToEmotion(detections.expressions)
            const box = detections.detection.box
            const faceArea = box.width * box.height
            const frameArea = videoRef.current.videoWidth * videoRef.current.videoHeight
            const quality = frameArea > 0 ? Math.min(1, faceArea / (frameArea * 0.23)) : 0
            const confidenceGate = confidence >= confidenceThreshold
            const marginGate = margin >= marginThreshold
            const qualityGate = quality >= 0.25
            const isStableFrame = confidenceGate && marginGate && qualityGate

            const result: FaceDetectionResult = {
              emotion,
              confidence,
              margin,
              stable: isStableFrame,
              uncertain: !isStableFrame,
              quality,
              box: {
                x: box.x,
                y: box.y,
                width: box.width,
                height: box.height,
              },
            }

            setCurrentDetection(result)

            // Draw face box on canvas if provided
            if (canvasRef.current) {
              const ctx = canvasRef.current.getContext('2d')
              if (ctx) {
                canvasRef.current.width = videoRef.current.videoWidth
                canvasRef.current.height = videoRef.current.videoHeight
                ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)

                // Draw face box
                ctx.strokeStyle = '#8B5CF6'
                ctx.lineWidth = 3
                ctx.strokeRect(
                  result.box.x,
                  result.box.y,
                  result.box.width,
                  result.box.height
                )

                // Draw emotion label
                ctx.fillStyle = '#8B5CF6'
                ctx.font = '16px Inter, sans-serif'
                ctx.fillText(
                  `${emotion} (${Math.round(confidence * 100)}%)`,
                  result.box.x,
                  result.box.y - 10
                )
              }
            }

            if (isStableFrame) {
              if (consecutiveDetections.current.emotion === emotion) {
                consecutiveDetections.current.count++
              } else {
                consecutiveDetections.current = { emotion, count: 1 }
              }

              if (consecutiveDetections.current.count >= consecutiveFramesRequired) {
                onEmotionDetected?.(result)
                consecutiveDetections.current = { emotion: 'neutral', count: 0 }
              }
            } else {
              consecutiveDetections.current = { emotion: 'neutral', count: 0 }
            }
          } else {
            setFaceDetected(false)
            setCurrentDetection(null)
            consecutiveDetections.current = { emotion: 'neutral', count: 0 }

            // Clear canvas
            if (canvasRef.current) {
              const ctx = canvasRef.current.getContext('2d')
              if (ctx) {
                ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
              }
            }
          }
        } catch (err) {
          console.error('[v0] Face detection error:', err)
        }
      }

      // Run detection every 100ms
      detectionInterval.current = setInterval(detectFace, 100)
    },
    [
      isModelLoaded,
      mapExpressionToEmotion,
      onEmotionDetected,
      confidenceThreshold,
      consecutiveFramesRequired,
      marginThreshold,
    ]
  )

  // Stop detection
  const stopDetection = useCallback(() => {
    if (detectionInterval.current) {
      clearInterval(detectionInterval.current)
      detectionInterval.current = null
    }
    setIsDetecting(false)
    setCurrentDetection(null)
    setFaceDetected(false)
    consecutiveDetections.current = { emotion: 'neutral', count: 0 }
    smoothScoresRef.current = {
      happy: 0,
      sad: 0,
      angry: 0,
      neutral: 1,
      surprise: 0,
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopDetection()
    }
  }, [stopDetection])

  return {
    isModelLoaded,
    isDetecting,
    error,
    currentDetection,
    faceDetected,
    startDetection,
    stopDetection,
  }
}
