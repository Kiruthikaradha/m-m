'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore, type Mood, type Emotion } from '@/lib/store'
import { moodDescriptions } from '@/lib/songs'

interface EmotionResultProps {
  onComplete: () => void
}

const emotionIcons: Record<Emotion, string> = {
  happy: '😊',
  sad: '😢',
  angry: '😤',
  neutral: '😐',
  surprise: '😮',
}

const moodColors: Record<Mood, { from: string; via: string; to: string }> = {
  energetic: { from: '#F97316', via: '#EF4444', to: '#EC4899' },
  sad: { from: '#3B82F6', via: '#6366F1', to: '#8B5CF6' },
  relax: { from: '#8B5CF6', via: '#A855F7', to: '#D946EF' },
  mixed: { from: '#8B5CF6', via: '#EC4899', to: '#06B6D4' },
  happy: { from: '#22C55E', via: '#10B981', to: '#06B6D4' },
}

const moodNames: Record<Mood, string> = {
  energetic: 'Energetic',
  sad: 'Melancholic',
  relax: 'Relaxed',
  mixed: 'Mixed Vibes',
  happy: 'Happy',
}

export function EmotionResult({ onComplete }: EmotionResultProps) {
  const { detectedEmotion, currentMood, emotionConfidence, moodUncertain } = useAppStore()

  if (!detectedEmotion || !currentMood) {
    return null
  }

  const colors = moodColors[currentMood]

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-background p-4">
      {/* Animated mood-based background */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 animate-gradient"
        style={{
          background: `linear-gradient(135deg, ${colors.from}20, ${colors.via}15, ${colors.to}20)`,
          backgroundSize: '200% 200%',
        }}
      />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              background: `linear-gradient(135deg, ${colors.from}, ${colors.to})`,
              width: 4 + (i % 5) * 2,
              height: 4 + (i % 5) * 2,
            }}
            initial={{
              x: `${(i * 19) % 100}%`,
              y: `${(i * 31) % 100}%`,
              opacity: 0.3,
            }}
            animate={{
              y: [null, -150, 50, -100],
              x: [null, 30, -30, 15],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 6 + (i % 5),
              repeat: Infinity,
              delay: (i % 6) * 0.25,
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="relative z-10 flex flex-col items-center gap-8"
      >
        {/* Sparkles icon */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Sparkles className="h-8 w-8 text-primary" />
        </motion.div>

        {/* Emoji with glow */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="relative"
        >
          {/* Glow effect */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -inset-8 rounded-full blur-2xl"
            style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}
          />
          
          <span className="relative text-8xl">{emotionIcons[detectedEmotion]}</span>
        </motion.div>

        {/* Result text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <p className="text-lg text-muted-foreground">We detected</p>
          <h1
            className="mt-2 text-4xl font-bold"
            style={{
              background: `linear-gradient(135deg, ${colors.from}, ${colors.via}, ${colors.to})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {moodNames[currentMood]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{emotionConfidence}% confidence</p>
          {moodUncertain && (
            <p className="mt-1 text-xs text-amber-500">
              Signal is still stabilizing. Music will adapt as you interact.
            </p>
          )}
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="max-w-sm text-center text-muted-foreground"
        >
          {moodDescriptions[currentMood]}
        </motion.p>

        {/* Mood indicator bars */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex items-end gap-1"
        >
          {[...Array(7)].map((_, i) => (
            <motion.div
              key={i}
              className="w-2 rounded-full"
              style={{ background: `linear-gradient(to top, ${colors.from}, ${colors.to})` }}
              animate={{ height: [12, 28, 12, 20, 12] }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.1,
              }}
            />
          ))}
        </motion.div>

        {/* Continue button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Button
            onClick={onComplete}
            size="lg"
            className="group gap-2 rounded-xl px-8 transition-all hover:scale-105"
            style={{
              background: `linear-gradient(135deg, ${colors.from}, ${colors.via}, ${colors.to})`,
            }}
          >
            Continue
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </motion.div>
      </motion.div>
    </div>
  )
}
