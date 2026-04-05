"use client"

import { useState, useEffect } from "react"
import { GraduationCap, Sparkles, ArrowRight, Check, BookOpen, Briefcase, Layers, Cpu, Wrench, HelpCircle, Users, Shield, Heart } from "lucide-react"

// ─── Types ────────────────────────────────────────────────────────
export interface OnboardingAnswers {
  goal: string
  branch: string
  category: string
}

interface OnboardingModalProps {
  onComplete: (answers: OnboardingAnswers) => void
}

// ─── Step Data ────────────────────────────────────────────────────
const STEPS = [
  {
    question: "What are you researching?",
    subtitle: "We'll tailor your experience accordingly",
    key: "goal" as const,
    options: [
      { label: "Admission cutoffs", icon: BookOpen, color: "from-indigo-500 to-blue-500" },
      { label: "Placements & packages", icon: Briefcase, color: "from-emerald-500 to-teal-500" },
      { label: "Both", icon: Layers, color: "from-violet-500 to-purple-500" },
    ],
  },
  {
    question: "Preferred branch?",
    subtitle: "Pick the branch you're most interested in",
    key: "branch" as const,
    options: [
      { label: "CS / IT / AI", icon: Cpu, color: "from-indigo-500 to-cyan-500" },
      { label: "Electronics", icon: Sparkles, color: "from-amber-500 to-orange-500" },
      { label: "Mechanical / Civil", icon: Wrench, color: "from-emerald-500 to-lime-500" },
      { label: "Not sure yet", icon: HelpCircle, color: "from-slate-400 to-slate-500" },
    ],
  },
  {
    question: "Your admission category?",
    subtitle: "For accurate CAP cutoff information",
    key: "category" as const,
    options: [
      { label: "Open (General)", icon: Users, color: "from-indigo-500 to-blue-500" },
      { label: "OBC", icon: Shield, color: "from-emerald-500 to-teal-500" },
      { label: "SC / ST", icon: Heart, color: "from-amber-500 to-orange-500" },
      { label: "EWS", icon: Users, color: "from-violet-500 to-purple-500" },
      { label: "PWD", icon: Shield, color: "from-rose-500 to-pink-500" },
    ],
  },
]

// ─── Component ────────────────────────────────────────────────────
export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<OnboardingAnswers>>({})
  const [animating, setAnimating] = useState(false)
  const [fadeIn, setFadeIn] = useState(true)

  // Trigger entrance animation
  useEffect(() => {
    setFadeIn(true)
  }, [])

  const currentStep = STEPS[step]
  const currentKey = currentStep.key
  const selectedValue = answers[currentKey]
  const allAnswered = step === STEPS.length - 1 && selectedValue

  const handleSelect = (value: string) => {
    if (animating) return
    setAnswers((prev) => ({ ...prev, [currentKey]: value }))
  }

  const handleNext = () => {
    if (animating || !selectedValue) return
    if (step < STEPS.length - 1) {
      setAnimating(true)
      // slide-out then slide-in
      setFadeIn(false)
      setTimeout(() => {
        setStep((s) => s + 1)
        setFadeIn(true)
        setAnimating(false)
      }, 250)
    }
  }

  const handleComplete = () => {
    if (!answers.goal || !answers.branch || !answers.category) return
    const final: OnboardingAnswers = {
      goal: answers.goal!,
      branch: answers.branch!,
      category: answers.category!,
    }
    localStorage.setItem("placebot_onboarded", "true")
    localStorage.setItem("placebot_profile", JSON.stringify(final))
    onComplete(final)
  }

  const progress = ((step + (selectedValue ? 1 : 0)) / STEPS.length) * 100

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-lg" />

      {/* Modal */}
      <div
        className={`relative w-full max-w-lg mx-4 rounded-3xl overflow-hidden
          glass-card border border-app-border/50 shadow-2xl
          transition-all duration-500 ${fadeIn ? "onboarding-enter" : "onboarding-exit"}`}
      >
        {/* Top gradient bar */}
        <div className="h-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-violet-500">
          <div
            className="h-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Header */}
        <div className="px-8 pt-8 pb-4 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 mb-4 glow-indigo">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <div className="flex items-center justify-center gap-3 mb-2">
            {STEPS.map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300
                    ${i < step
                      ? "bg-emerald-500 text-white scale-90"
                      : i === step
                        ? "bg-primary text-primary-foreground scale-110 ring-4 ring-primary/20"
                        : "bg-app-surface-hover text-app-text-muted"
                    }`}
                >
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`w-8 h-0.5 rounded-full transition-all duration-500 ${i < step ? "bg-emerald-500" : "bg-app-border"}`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Question */}
        <div className={`px-8 transition-all duration-250 ${fadeIn ? "onboarding-slide-in" : "onboarding-slide-out"}`}>
          <h2 className="text-xl font-bold text-app-text text-center mb-1">
            {currentStep.question}
          </h2>
          <p className="text-sm text-app-text-muted text-center mb-6">
            {currentStep.subtitle}
          </p>

          {/* Options Grid */}
          <div className={`grid gap-3 mb-6 ${currentStep.options.length <= 3 ? "grid-cols-1" : "grid-cols-2"}`}>
            {currentStep.options.map(({ label, icon: Icon, color }) => {
              const isSelected = selectedValue === label
              return (
                <button
                  key={label}
                  onClick={() => handleSelect(label)}
                  className={`group relative flex items-center gap-3 p-4 rounded-2xl text-left
                    transition-all duration-200 ease-out
                    ${isSelected
                      ? "bg-primary/15 border-2 border-primary/50 scale-[1.02] shadow-lg shadow-primary/10"
                      : "glass-card hover:bg-primary/5 hover:scale-[1.01] hover:border-primary/20 border-2 border-transparent"
                    }`}
                >
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-xl shrink-0
                      transition-all duration-200
                      ${isSelected
                        ? `bg-gradient-to-br ${color} shadow-lg`
                        : "bg-app-surface-hover group-hover:bg-app-surface"
                      }`}
                  >
                    <Icon className={`w-5 h-5 transition-colors duration-200 ${isSelected ? "text-white" : "text-app-text-muted group-hover:text-app-text"}`} />
                  </div>
                  <span className={`text-sm font-medium transition-colors duration-200 ${isSelected ? "text-app-text" : "text-app-text-secondary"}`}>
                    {label}
                  </span>
                  {isSelected && (
                    <div className="ml-auto">
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-primary-foreground" />
                      </div>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 pb-8">
          {allAnswered ? (
            <button
              onClick={handleComplete}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-500 text-white
                font-semibold flex items-center justify-center gap-2
                hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]
                active:scale-[0.98] transition-all duration-200"
            >
              <Sparkles className="w-5 h-5" />
              Get started
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={!selectedValue}
              className={`w-full py-3.5 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2
                transition-all duration-200
                ${selectedValue
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.01] active:scale-[0.98]"
                  : "bg-app-surface-hover text-app-text-muted cursor-not-allowed"
                }`}
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {/* Skip link */}
          <button
            onClick={() => {
              localStorage.setItem("placebot_onboarded", "true")
              onComplete({ goal: "Both", branch: "Not sure yet", category: "Open (General)" })
            }}
            className="w-full mt-3 text-xs text-app-text-muted hover:text-app-text transition-colors text-center"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  )
}
