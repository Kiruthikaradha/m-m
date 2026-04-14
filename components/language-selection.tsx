'use client'

import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useAppStore, type Language } from '@/lib/store'
import { languageNames, languageIcons } from '@/lib/songs'

interface LanguageSelectionProps {
  onComplete: () => void
}

const languages: Language[] = ['tamil', 'malayalam', 'kannada', 'hindi']

const languageGradients: Record<Language, string> = {
  tamil: 'from-[#8B5CF6] to-[#EC4899]',
  malayalam: 'from-[#06B6D4] to-[#8B5CF6]',
  kannada: 'from-[#F97316] to-[#EF4444]',
  hindi: 'from-[#EC4899] to-[#F97316]',
}

export function LanguageSelection({ onComplete }: LanguageSelectionProps) {
  const { selectedLanguage, setLanguage } = useAppStore()

  const handleSelect = (language: Language) => {
    setLanguage(language)
    setTimeout(onComplete, 300)
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-background p-4">
      {/* Background */}
      <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-[#8B5CF6]/10 via-[#EC4899]/5 to-[#06B6D4]/10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex w-full max-w-lg flex-col items-center gap-8"
      >
        {/* Title */}
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="gradient-text text-2xl font-bold sm:text-3xl"
          >
            Choose Your Language
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-2 text-muted-foreground"
          >
            Select your preferred music language
          </motion.p>
        </div>

        {/* Language cards */}
        <div className="grid w-full grid-cols-2 gap-4">
          {languages.map((language, index) => (
            <motion.button
              key={language}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.2 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSelect(language)}
              className={`glass group relative flex flex-col items-center gap-3 rounded-2xl p-6 transition-all ${
                selectedLanguage === language
                  ? 'ring-2 ring-primary neon-glow'
                  : 'hover:ring-1 hover:ring-primary/50'
              }`}
            >
              {/* Selected indicator */}
              {selectedLanguage === language && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary"
                >
                  <Check className="h-4 w-4 text-white" />
                </motion.div>
              )}

              {/* Icon with gradient background */}
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${languageGradients[language]} p-[2px] transition-transform group-hover:scale-110`}
              >
                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-background">
                  <span className="text-2xl">{languageIcons[language]}</span>
                </div>
              </div>

              {/* Language name */}
              <span className="font-semibold">{languageNames[language]}</span>

              {/* Hover glow */}
              <motion.div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${languageGradients[language]} opacity-0 blur-xl transition-opacity group-hover:opacity-20`}
              />
            </motion.button>
          ))}
        </div>

        {/* Hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-sm text-muted-foreground"
        >
          You can change this later in settings
        </motion.p>
      </motion.div>
    </div>
  )
}
