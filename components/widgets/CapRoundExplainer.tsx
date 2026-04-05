"use client"

import { useState, useEffect } from "react"
import { X, HelpCircle, CheckCircle2, ArrowUpCircle, AlertTriangle } from "lucide-react"

// ─── Types ────────────────────────────────────────────────────────
interface CapRoundExplainerProps {
  /** Which rounds were detected in the message (e.g. [1, 2]) */
  mentionedRounds?: number[]
  /** Optional: called when user opens via "?" icon */
  forceOpen?: boolean
}

interface RoundInfo {
  round: number
  title: string
  description: string
  advice: string
  color: string     // tailwind color stem (emerald, blue, amber)
  hex: string       // hex for inline styles
  Icon: typeof CheckCircle2
}

const ROUNDS: RoundInfo[] = [
  {
    round: 1,
    title: "First Merit List",
    description: "Highest cutoffs. Accept if you get your target branch.",
    advice: "Best-ranked students fill top choices. Cutoffs are at their peak.",
    color: "emerald",
    hex: "#10B981",
    Icon: CheckCircle2,
  },
  {
    round: 2,
    title: "Second Merit List",
    description: "Cutoffs drop as seats vacate. Good window to upgrade college.",
    advice: "Students who didn't confirm R1 seats free up spots. Opportunity round.",
    color: "blue",
    hex: "#3B82F6",
    Icon: ArrowUpCircle,
  },
  {
    round: 3,
    title: "ARC Round — Final",
    description: "Lowest cutoffs, limited seats. Confirm immediately.",
    advice: "Last chance. Remaining seats go fast. No further rounds after this.",
    color: "amber",
    hex: "#F59E0B",
    Icon: AlertTriangle,
  },
]

const SESSION_KEY = "capRoundExplainerDismissed"

// ─── Component ────────────────────────────────────────────────────
export function CapRoundExplainer({ mentionedRounds = [1, 2, 3], forceOpen }: CapRoundExplainerProps) {
  const [dismissed, setDismissed] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Check session storage
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "true") {
        setDismissed(true)
        return
      }
    } catch {}
    // Animate in
    const timer = setTimeout(() => setVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  // Force-open overrides dismiss
  useEffect(() => {
    if (forceOpen) {
      setDismissed(false)
      setVisible(true)
      try { sessionStorage.removeItem(SESSION_KEY) } catch {}
    }
  }, [forceOpen])

  const handleDismiss = () => {
    setVisible(false)
    setTimeout(() => {
      setDismissed(true)
      try { sessionStorage.setItem(SESSION_KEY, "true") } catch {}
    }, 300)
  }

  if (dismissed) return null

  // Color utility maps
  const colorMap: Record<string, { bg: string; border: string; text: string; badge: string; badgeText: string; glow: string }> = {
    emerald: {
      bg: "bg-emerald-50 dark:bg-emerald-500/8",
      border: "border-emerald-200 dark:border-emerald-500/25",
      text: "text-emerald-700 dark:text-emerald-400",
      badge: "bg-emerald-500",
      badgeText: "text-white",
      glow: "shadow-emerald-500/15",
    },
    blue: {
      bg: "bg-blue-50 dark:bg-blue-500/8",
      border: "border-blue-200 dark:border-blue-500/25",
      text: "text-blue-700 dark:text-blue-400",
      badge: "bg-blue-500",
      badgeText: "text-white",
      glow: "shadow-blue-500/15",
    },
    amber: {
      bg: "bg-amber-50 dark:bg-amber-500/8",
      border: "border-amber-200 dark:border-amber-500/25",
      text: "text-amber-700 dark:text-amber-400",
      badge: "bg-amber-500",
      badgeText: "text-white",
      glow: "shadow-amber-500/15",
    },
  }

  return (
    <div
      className={`mt-3 rounded-2xl border border-app-border/50 overflow-hidden
        bg-app-surface/60 backdrop-blur-sm
        transition-all duration-300 ease-out
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-app-border/40
        bg-gradient-to-r from-primary/5 via-transparent to-amber-500/5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-emerald-500 via-blue-500 to-amber-500
            flex items-center justify-center">
            <HelpCircle className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-app-text">Understanding CAP Rounds</h4>
            <p className="text-[9px] text-app-text-muted">Maharashtra Centralised Admission Process</p>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="w-6 h-6 rounded-md flex items-center justify-center
            text-app-text-muted hover:text-app-text hover:bg-app-surface-hover
            transition-all duration-200"
          aria-label="Dismiss CAP round explainer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Round Cards */}
      <div className="p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {ROUNDS.map((round) => {
          const isMentioned = mentionedRounds.includes(round.round)
          const colors = colorMap[round.color]
          const Icon = round.Icon

          return (
            <div
              key={round.round}
              className={`relative rounded-xl border p-3 transition-all duration-300
                ${isMentioned
                  ? `${colors.bg} ${colors.border} shadow-md ${colors.glow} scale-[1.01]`
                  : "bg-app-surface/40 border-app-border/30 opacity-60"
                }`}
            >
              {/* Round badge */}
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-black
                    ${colors.badge} ${colors.badgeText} shadow-sm`}
                >
                  R{round.round}
                </span>
                <span className={`text-[11px] font-bold ${isMentioned ? colors.text : "text-app-text-muted"}`}>
                  {round.title}
                </span>
              </div>

              {/* Description */}
              <p className={`text-[11px] leading-relaxed font-medium
                ${isMentioned ? "text-app-text-secondary" : "text-app-text-muted"}`}>
                {round.description}
              </p>

              {/* Advice (only on mentioned rounds) */}
              {isMentioned && (
                <div className={`mt-2 pt-2 border-t ${colors.border} flex items-start gap-1.5`}>
                  <Icon className={`w-3 h-3 mt-0.5 shrink-0 ${colors.text}`} />
                  <p className={`text-[10px] ${colors.text} font-medium leading-snug`}>
                    {round.advice}
                  </p>
                </div>
              )}

              {/* Highlight indicator dot */}
              {isMentioned && (
                <div
                  className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full animate-pulse"
                  style={{ backgroundColor: round.hex }}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-app-border/30 flex items-center justify-between">
        <p className="text-[9px] text-app-text-muted">
          Cutoffs decrease each round as seats are vacated
        </p>
        <p className="text-[9px] text-app-text-muted">
          Source: MHT-CET CAP 2025
        </p>
      </div>
    </div>
  )
}
