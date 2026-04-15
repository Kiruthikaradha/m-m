'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, AlertCircle, RefreshCw, User, Smile, Frown, Meh, Zap, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useAppStore, type Emotion } from '@/lib/store'
import { useFaceDetection } from '@/hooks/use-face-detection'

interface CameraScreenProps {
  onComplete: () => void
}

const emotionIcons: Record<Emotion, React.ElementType> = {
  happy: Smile,
  sad: Frown,
  angry: Zap,
  neutral: Meh,
  surprise: Sparkles,
}

const emotionColors: Record<Emotion, string> = {
  happy: '#22C55E',
  sad: '#3B82F6',
  angry: '#EF4444',
  neutral: '#8B5CF6',
  surprise: '#F59E0B',
}

export function CameraScreen({ onComplete }: CameraScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [detectionProgress, setDetectionProgress] = useState(0)
  const stopDetectionRef = useRef<() => void>(() => {})

  const { setEmotion, registerMoodHint } = useAppStore()

  const handleEmotionDetected = useCallback(
    (result: { emotion: Emotion; confidence: number; stable: boolean }) => {
      if (isCapturing) return

      if (!result.stable) return

      setIsCapturing(true)
      setTimeout(() => {
        setEmotion(result.emotion, Math.round(result.confidence * 100))
        registerMoodHint(result.emotion === 'neutral' ? 'mixed' : result.emotion === 'surprise' ? 'happy' : result.emotion === 'angry' ? 'energetic' : result.emotion)
        if (stream) {
          stream.getTracks().forEach((track) => track.stop())
        }
        stopDetectionRef.current()
        toast.success(`Detected: ${result.emotion} (${Math.round(result.confidence * 100)}% confidence)`)
        setIsCapturing(false)
        onComplete()
      }, 500)
    },
    [isCapturing, onComplete, registerMoodHint, setEmotion, stream]
  )

  const {
    isModelLoaded,
    isDetecting,
    currentDetection,
    faceDetected,
    startDetection,
    stopDetection,
  } = useFaceDetection({
    onEmotionDetected: handleEmotionDetected,
    confidenceThreshold: 0.75,
    consecutiveFramesRequired: 4,
    marginThreshold: 0.14,
  })

  useEffect(() => {
    stopDetectionRef.current = stopDetection
  }, [stopDetection])

  // Update progress based on detection
  useEffect(() => {
    if (faceDetected && currentDetection) {
      const progress = Math.min(currentDetection.confidence * 100, 100)
      setDetectionProgress(currentDetection.stable ? progress : progress * 0.55)
    } else {
      setDetectionProgress(0)
    }
  }, [faceDetected, currentDetection])

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      })

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        await videoRef.current.play()

        // Start face detection once video is playing
        if (isModelLoaded && overlayCanvasRef.current) {
          startDetection(videoRef.current, overlayCanvasRef.current)
        }
      }

      setStream(mediaStream)
      setHasPermission(true)
    } catch (error) {
      console.error('[v0] Camera error:', error)
      setHasPermission(false)
      toast.error('Unable to access camera. Please grant permission.')
    }
  }, [isModelLoaded, startDetection])

  // Start camera when models are loaded
  useEffect(() => {
    if (isModelLoaded && !stream) {
      startCamera()
    }
  }, [isModelLoaded, stream, startCamera])

  // Start detection when video is ready
  useEffect(() => {
    if (stream && isModelLoaded && videoRef.current && overlayCanvasRef.current && !isDetecting) {
      startDetection(videoRef.current, overlayCanvasRef.current)
    }
  }, [stream, isModelLoaded, isDetecting, startDetection])

  // Cleanup
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
      stopDetection()
    }
  }, [stream, stopDetection])

  const manualCapture = useCallback(() => {
    if (currentDetection && !isCapturing && currentDetection.stable) {
      handleEmotionDetected(currentDetection)
    }
  }, [currentDetection, isCapturing, handleEmotionDetected])

  // Loading state while models load
  if (!isModelLoaded) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background p-4">
        <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-[#8B5CF6]/10 via-[#EC4899]/5 to-[#06B6D4]/10" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass relative z-10 flex flex-col items-center rounded-3xl p-8 text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="mb-4 h-16 w-16 rounded-full border-4 border-primary/30 border-t-primary"
          />
          <h2 className="mb-2 text-xl font-semibold">Loading AI Models</h2>
          <p className="text-muted-foreground">
            Preparing face detection...
          </p>
        </motion.div>
      </div>
    )
  }

  if (hasPermission === false) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background p-4">
        <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-[#8B5CF6]/10 via-[#EC4899]/5 to-[#06B6D4]/10" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass relative z-10 flex max-w-md flex-col items-center rounded-3xl p-8 text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/20">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="mb-2 text-xl font-semibold">Camera Access Required</h2>
          <p className="mb-6 text-muted-foreground">
            MoodTunes needs camera access to detect your mood. Please enable camera permissions in your browser settings.
          </p>
          <Button
            onClick={() => {
              setHasPermission(null)
              startCamera()
            }}
            className="gap-2 bg-gradient-to-r from-[#8B5CF6] to-[#EC4899]"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        </motion.div>
      </div>
    )
  }

  const EmotionIcon = currentDetection ? emotionIcons[currentDetection.emotion] : User
  const emotionColor = currentDetection ? emotionColors[currentDetection.emotion] : '#8B5CF6'

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background p-4">
      {/* Background */}
      <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-[#8B5CF6]/10 via-[#EC4899]/5 to-[#06B6D4]/10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex flex-col items-center gap-6"
      >
        {/* Title */}
        <div className="text-center">
          <h1 className="gradient-text text-2xl font-bold">AI Mood Detection</h1>
          <p className="mt-2 text-muted-foreground">
            {faceDetected
              ? 'Analyzing your expression...'
              : 'Position your face in the camera'}
          </p>
        </div>

        {/* Camera viewport */}
        <div className="relative">
          {/* Outer glow ring - changes color based on detection */}
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -inset-4 rounded-full opacity-30 blur-xl"
            style={{
              background: faceDetected
                ? `radial-gradient(circle, ${emotionColor} 0%, transparent 70%)`
                : 'radial-gradient(circle, #8B5CF6 0%, #EC4899 50%, #06B6D4 100%)',
            }}
          />

          {/* Camera container */}
          <div className="relative h-72 w-72 overflow-hidden rounded-full border-4 border-primary/50 sm:h-80 sm:w-80">
            {/* Video feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full scale-x-[-1] object-cover"
            />

            {/* Face detection overlay canvas */}
            <canvas
              ref={overlayCanvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full scale-x-[-1]"
            />

            {/* Hidden canvas for capture */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Face detection indicators */}
            <AnimatePresence>
              {!isCapturing && hasPermission && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 overflow-hidden"
                >
                  {/* Face guide */}
                  {!faceDetected && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.div
                        animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.5, 0.3] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="h-40 w-32 rounded-full border-2 border-dashed border-primary/50"
                      />
                    </div>
                  )}

                  {/* Corner markers */}
                  <div className="absolute left-4 top-4 h-8 w-8 border-l-2 border-t-2 border-primary" />
                  <div className="absolute right-4 top-4 h-8 w-8 border-r-2 border-t-2 border-primary" />
                  <div className="absolute bottom-4 left-4 h-8 w-8 border-b-2 border-l-2 border-primary" />
                  <div className="absolute bottom-4 right-4 h-8 w-8 border-b-2 border-r-2 border-primary" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Capture flash */}
            <AnimatePresence>
              {isCapturing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-white"
                />
              )}
            </AnimatePresence>
          </div>

          {/* Progress ring */}
          <svg className="absolute -inset-1" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-secondary"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${detectionProgress * 3.02} 302`}
              transform="rotate(-90 50 50)"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="50%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Detection status */}
        <motion.div
          className="glass flex items-center gap-3 rounded-2xl px-6 py-3"
          animate={{
            borderColor: faceDetected ? emotionColor : 'transparent',
          }}
          style={{ borderWidth: 2 }}
        >
          <motion.div
            animate={{ scale: faceDetected ? [1, 1.2, 1] : 1 }}
            transition={{ duration: 0.5, repeat: faceDetected ? Infinity : 0, repeatDelay: 1 }}
            className="flex h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: `${emotionColor}20` }}
          >
            <EmotionIcon className="h-5 w-5" style={{ color: emotionColor }} />
          </motion.div>
          <div>
            <p className="font-semibold">
              {faceDetected && currentDetection
                ? `${currentDetection.emotion.charAt(0).toUpperCase() + currentDetection.emotion.slice(1)}`
                : 'Waiting for face...'}
            </p>
            <p className="text-sm text-muted-foreground">
              {faceDetected && currentDetection
                ? currentDetection.stable
                  ? `${Math.round(currentDetection.confidence * 100)}% confidence`
                  : 'Low confidence, hold still...'
                : 'Look at the camera'}
            </p>
          </div>
        </motion.div>

        {/* Manual capture button */}
        <motion.button
          onClick={manualCapture}
          disabled={isCapturing || !faceDetected}
          whileTap={{ scale: 0.95 }}
          className="group relative"
        >
          {/* Outer ring */}
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full border-4 transition-colors ${
              faceDetected ? 'border-primary' : 'border-primary/30'
            }`}
          >
            {/* Inner button */}
            <motion.div
              whileHover={{ scale: faceDetected ? 1.1 : 1 }}
              whileTap={{ scale: faceDetected ? 0.9 : 1 }}
              className={`flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all ${
                faceDetected
                  ? 'bg-gradient-to-br from-[#8B5CF6] via-[#EC4899] to-[#06B6D4] shadow-primary/30'
                  : 'bg-secondary/50'
              }`}
            >
              <Camera className={`h-6 w-6 ${faceDetected ? 'text-white' : 'text-muted-foreground'}`} />
            </motion.div>
          </div>

          {/* Pulse effect when face detected */}
          {faceDetected && currentDetection?.stable && (
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 rounded-full bg-primary"
            />
          )}
        </motion.button>

        <p className="text-sm text-muted-foreground">
          {faceDetected && currentDetection?.stable
            ? 'Stable mood detected. Auto-capturing, or tap to capture now'
            : faceDetected
            ? 'Analyzing face. Keep your head centered and steady'
            : 'Position your face in the camera frame'}
        </p>
      </motion.div>
    </div>
  )
}
