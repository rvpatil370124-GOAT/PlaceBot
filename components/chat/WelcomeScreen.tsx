"use client"

import { GraduationCap, TrendingUp, Building2, Zap, GitBranch, BarChart3, Gauge } from "lucide-react"
import { DemandHeatmap } from "@/components/widgets/DemandHeatmap"

interface WelcomeScreenProps {
  onOpenEligibility?: () => void
  categoryCode?: string
}

const FEATURES = [
  { icon: GraduationCap, label: "3 Colleges Covered" },
  { icon: TrendingUp, label: "2023–2025 Data" },
  { icon: Building2, label: "500+ Companies" },
  { icon: GitBranch, label: "10 Branches" },
  { icon: BarChart3, label: "Visual comparisons" },
  { icon: Zap, label: "Real-time AI answers" },
]

export function WelcomeScreen({ onOpenEligibility, categoryCode }: WelcomeScreenProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="flex flex-col items-center p-8">
        <div className="text-center max-w-2xl">
          {/* Gradient Icon */}
          <div className="relative inline-block mb-8">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center glow-indigo animate-glow-pulse">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <div className="absolute -inset-4 bg-gradient-to-br from-indigo-600/20 to-emerald-500/10 rounded-3xl blur-2xl -z-10" />
          </div>

          {/* Headline */}
          <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-3 text-balance">
            Nashik Engineering Guide
          </h1>
          <p className="text-app-text-muted mb-10 text-balance">
            Admissions · Placements · Cutoffs · AI-powered
          </p>

          {/* Feature Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {FEATURES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="p-4 rounded-xl glass-card hover:glow-indigo hover:scale-105 transition-all duration-300 cursor-default group"
              >
                <Icon className="w-6 h-6 text-indigo-600 dark:text-indigo-400 mx-auto mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                <span className="text-sm text-app-text-secondary">{label}</span>
              </div>
            ))}
          </div>

          {/* Eligibility CTA */}
          {onOpenEligibility && (
            <button
              onClick={onOpenEligibility}
              className="inline-flex items-center gap-3 px-6 py-3 mb-8 rounded-2xl
                bg-gradient-to-r from-indigo-600 to-emerald-500 text-white font-semibold
                hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]
                active:scale-[0.98] transition-all duration-200 group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <Gauge className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <span className="block text-sm">Check my MHT-CET eligibility</span>
                <span className="block text-[10px] text-white/70">Enter percentile → see qualifying branches</span>
              </div>
            </button>
          )}
        </div>

        {/* Demand Heatmap — below hero, above prompt */}
        <div className="w-full max-w-4xl px-4 mb-6">
          <DemandHeatmap categoryCode={categoryCode || "GOPENH"} />
        </div>

        {/* Prompt */}
        <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-8">
          <span className="text-app-text-muted">Start by asking...</span>
          <span className="animate-pulse text-indigo-600 dark:text-indigo-400 font-bold">|</span>
        </div>
      </div>
    </div>
  )
}
