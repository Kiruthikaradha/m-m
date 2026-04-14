'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import * as faceapi from 'face-api.js'
import type { Emotion } from '@/lib/store'

interface FaceDetectionResult {
  emotion: Emotion
  confidence: number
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
}

export function useFaceDetection(options: UseFaceDetectionOptions = {}) {
  const {
    onEmotionDetected,
    confidenceThreshold = 0.8,
    consecutiveFramesRequired = 2,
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
    (expressions: faceapi.FaceExpressions): { emotion: Emotion; confidence: number } => {
      const sorted = Object.entries(expressions).sort(([, a], [, b]) => b - a)
      const [expression, confidence] = sorted[0]

      // Map face-api expressions to our emotions
      const expressionMap: Record<string, Emotion> = {
        happy: 'happy',
        sad: 'sad',
        angry: 'angry',
        fearful: 'sad', // Map fearful to sad
        disgusted: 'angry', // Map disgusted to angry
        surprised: 'surprise',
        neutral: 'neutral',
      }

      return {
        emotion: expressionMap[expression] || 'neutral',
        confidence: confidence as number,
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
            .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions()

          if (detections) {
            setFaceDetected(true)
            const { emotion, confidence } = mapExpressionToEmotion(detections.expressions)

            const result: FaceDetectionResult = {
              emotion,
              confidence,
              box: {
                x: detections.detection.box.x,
                y: detections.detection.box.y,
                width: detections.detection.box.width,
                height: detections.detection.box.height,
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

            // Check for consecutive detections with high confidence
            if (confidence >= confidenceThreshold) {
              if (consecutiveDetections.current.emotion === emotion) {
                consecutiveDetections.current.count++
              } else {
                consecutiveDetections.current = { emotion, count: 1 }
              }

              if (consecutiveDetections.current.count >= consecutiveFramesRequired) {
                onEmotionDetected?.(result)
                consecutiveDetections.current = { emotion: 'neutral', count: 0 }
              }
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
    [isModelLoaded, mapExpressionToEmotion, onEmotionDetected, confidenceThreshold, consecutiveFramesRequired]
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
