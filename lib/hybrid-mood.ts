import type { Emotion, Mood } from '@/lib/store'

export interface MoodDistribution {
  energetic: number
  sad: number
  relax: number
  mixed: number
  happy: number
}

export interface BehaviorSignals {
  plays: number
  skips: number
  favoritesAdded: number
  searches: number
  recentMoodHints: Mood[]
}

export interface HybridMoodResult {
  distribution: MoodDistribution
  dominantMood: Mood
  confidence: number
  uncertain: boolean
}

const emptyDistribution: MoodDistribution = {
  energetic: 0,
  sad: 0,
  relax: 0,
  mixed: 0,
  happy: 0,
}

const faceWeightDefault = Number(process.env.NEXT_PUBLIC_MOOD_FACE_WEIGHT || '0.65')
const behaviorBaseWeight = Number(process.env.NEXT_PUBLIC_MOOD_BEHAVIOR_BASE_WEIGHT || '0.35')

const faceEmotionToMoodWeights: Record<Emotion, Partial<MoodDistribution>> = {
  happy: { happy: 0.8, energetic: 0.2 },
  sad: { sad: 0.85, relax: 0.15 },
  angry: { energetic: 0.4, relax: 0.6 },
  neutral: { mixed: 0.8, relax: 0.2 },
  surprise: { energetic: 0.45, happy: 0.55 },
}

function normalize(distribution: MoodDistribution): MoodDistribution {
  const sum = Object.values(distribution).reduce((acc, value) => acc + value, 0)
  if (!sum) return { ...emptyDistribution, mixed: 1 }

  return {
    energetic: distribution.energetic / sum,
    sad: distribution.sad / sum,
    relax: distribution.relax / sum,
    mixed: distribution.mixed / sum,
    happy: distribution.happy / sum,
  }
}

function getDominant(distribution: MoodDistribution): { mood: Mood; confidence: number; margin: number } {
  const entries = Object.entries(distribution) as Array<[Mood, number]>
  entries.sort((a, b) => b[1] - a[1])
  const [top, second] = entries
  return {
    mood: top[0],
    confidence: top[1],
    margin: top[1] - (second?.[1] || 0),
  }
}

export function buildFaceDistribution(emotion: Emotion, confidence: number): MoodDistribution {
  const weights = faceEmotionToMoodWeights[emotion]
  const scaled: MoodDistribution = { ...emptyDistribution }
  ;(Object.keys(weights) as Mood[]).forEach((key) => {
    scaled[key] = (weights[key] || 0) * confidence
  })
  if (scaled.energetic + scaled.sad + scaled.relax + scaled.mixed + scaled.happy === 0) {
    scaled.mixed = 1
  }
  return normalize(scaled)
}

export function buildBehaviorDistribution(signals: BehaviorSignals): MoodDistribution {
  const distribution: MoodDistribution = { ...emptyDistribution, mixed: 0.1 }
  const positiveRatio = signals.plays > 0 ? (signals.favoritesAdded + 1) / (signals.plays + 1) : 0.5
  const skipRatio = signals.plays > 0 ? signals.skips / signals.plays : 0

  distribution.happy += positiveRatio * 0.45
  distribution.energetic += Math.max(0, 0.35 - skipRatio * 0.2)
  distribution.relax += Math.min(0.35, skipRatio * 0.3)
  distribution.mixed += signals.searches > 0 ? 0.2 : 0.05

  for (const hint of signals.recentMoodHints.slice(-8)) {
    distribution[hint] += 0.12
  }

  return normalize(distribution)
}

export function combineMoodSignals(
  face: MoodDistribution,
  behavior: MoodDistribution,
  behaviorEvidence: number
): HybridMoodResult {
  const adaptiveBehaviorWeight = Math.min(0.5, behaviorBaseWeight + behaviorEvidence * 0.02)
  const behaviorWeight = Math.max(0.15, Math.min(0.7, adaptiveBehaviorWeight))
  const faceWeight = Math.max(0.3, Math.min(0.85, faceWeightDefault)) * (1 - behaviorWeight)
  const normalizedFaceWeight = Math.min(0.85, Math.max(0.25, faceWeight))
  const normalizedBehaviorWeight = 1 - normalizedFaceWeight

  const combined = normalize({
    energetic: face.energetic * normalizedFaceWeight + behavior.energetic * normalizedBehaviorWeight,
    sad: face.sad * normalizedFaceWeight + behavior.sad * normalizedBehaviorWeight,
    relax: face.relax * normalizedFaceWeight + behavior.relax * normalizedBehaviorWeight,
    mixed: face.mixed * normalizedFaceWeight + behavior.mixed * normalizedBehaviorWeight,
    happy: face.happy * normalizedFaceWeight + behavior.happy * normalizedBehaviorWeight,
  })

  const { mood, confidence, margin } = getDominant(combined)
  return {
    distribution: combined,
    dominantMood: mood,
    confidence,
    uncertain: confidence < 0.42 || margin < 0.1,
  }
}
