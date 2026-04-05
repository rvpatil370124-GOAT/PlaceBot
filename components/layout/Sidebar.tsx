"use client"

import { useState } from "react"
import { GraduationCap, Moon, Sun, Sparkles, MessageSquare, BarChart3, Zap, Gauge, Calculator } from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuickStatsCard } from "@/components/widgets/QuickStatsCard"
import { QUICK_QUERIES, COLLEGES, type CollegeName } from "@/lib/constants"
import type { PinnedItem } from "@/components/widgets/ComparisonTray"

interface SidebarProps {
  onQuickQuery: (query: string) => void
  isDark: boolean
  onToggleTheme: () => void
  isOpen: boolean
  onClose: () => void
  onOpenEligibility: () => void
  onPinCompare?: (college: string, branch: string) => void
  pinnedItems?: PinnedItem[]
  onOpenCostCalc?: (preselected?: string[]) => void
}

export function Sidebar({
  onQuickQuery, isDark, onToggleTheme, isOpen, onClose,
  onOpenEligibility, onPinCompare, pinnedItems = [],
  onOpenCostCalc,
}: SidebarProps) {
  const [selectedCollege, setSelectedCollege] = useState<CollegeName | null>(null)

  const isCollegePinned = (college: string) =>
    pinnedItems.some((p) => p.college === college)

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-[300px] bg-app-sidebar backdrop-blur-xl border-r border-app-border/50
          flex flex-col
          transform transition-all duration-300 ease-in-out
          ${isOpen ? "translate-x-0 shadow-2xl shadow-primary/10" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className="p-5 border-b border-app-border/50 bg-gradient-to-r from-primary/5 via-transparent to-emerald-neon/5">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center glow-indigo">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-app-sidebar animate-pulse" />
            </div>
            <div>
              <h1 className="font-bold text-lg gradient-text flex items-center gap-1">
                Nashik Engineering Guide
                <Sparkles className="w-4 h-4 text-amber-400" />
              </h1>
              <p className="text-[10px] text-app-text-muted">Admissions · Placements · Cutoffs · AI-powered</p>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Eligibility Checker CTA */}
          <button
            onClick={onOpenEligibility}
            className="w-full p-3.5 rounded-xl bg-gradient-to-r from-indigo-600/10 to-emerald-500/10
              border border-primary/20 hover:border-primary/40
              transition-all duration-200 hover:scale-[1.01] hover:shadow-lg hover:shadow-primary/10
              group flex items-center gap-3"
            aria-label="Check my eligibility"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center shrink-0 group-hover:shadow-md group-hover:shadow-indigo-500/25 transition-shadow">
              <Gauge className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-app-text group-hover:text-primary transition-colors">Check my eligibility</p>
              <p className="text-[10px] text-app-text-muted">MHT-CET percentile → eligible branches</p>
            </div>
          </button>

          {/* 4-Year Cost Calculator CTA */}
          {onOpenCostCalc && (
            <button
              onClick={() => { onOpenCostCalc(); onClose() }}
              className="w-full p-3.5 rounded-xl bg-gradient-to-r from-emerald-600/10 to-amber-500/10
                border border-emerald-500/20 hover:border-emerald-500/40
                transition-all duration-200 hover:scale-[1.01] hover:shadow-lg hover:shadow-emerald-500/10
                group flex items-center gap-3"
              aria-label="Open 4-Year Cost Calculator"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-600 to-amber-500 flex items-center justify-center shrink-0 group-hover:shadow-md group-hover:shadow-emerald-500/25 transition-shadow">
                <Calculator className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-app-text group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">4-Year Cost Calculator</p>
                <p className="text-[10px] text-app-text-muted">Compare tuition + hostel across colleges</p>
              </div>
            </button>
          )}

          {/* College at a Glance */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-3.5 h-3.5 text-primary" />
              <h2 className="text-xs font-semibold text-app-text-muted uppercase tracking-wider">
                3 Colleges at a Glance
              </h2>
            </div>
            <p className="text-[10px] text-app-text-muted mb-3 -mt-1">
              Click to expand · hover to pin
            </p>
            <div className="space-y-2">
              {COLLEGES.map((college) => (
                <QuickStatsCard
                  key={college}
                  college={college}
                  isSelected={selectedCollege === college}
                  onSelect={() => setSelectedCollege(selectedCollege === college ? null : college)}
                  onPin={onPinCompare}
                  isPinned={isCollegePinned(college)}
                />
              ))}
            </div>
          </div>

          {/* Quick Queries */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xs font-semibold text-app-text-muted uppercase tracking-wider">
                Quick Queries
              </h2>
            </div>
            <div className="space-y-1.5">
              {QUICK_QUERIES.map((query) => (
                <button
                  key={query}
                  onClick={() => {
                    onQuickQuery(query)
                    onClose()
                  }}
                  className="w-full text-left text-xs text-app-text-secondary p-3 rounded-xl
                    glass-card hover:bg-primary/10 hover:border-l-2 hover:border-l-primary hover:pl-4
                    transition-all duration-200 hover:scale-[1.01] group flex items-start gap-2"
                  aria-label={`Ask: ${query}`}
                >
                  <Zap className="w-3 h-3 text-app-text-muted mt-0.5 group-hover:text-primary transition-colors flex-shrink-0" />
                  <span className="group-hover:text-app-text transition-colors">{query}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-app-border/50 bg-gradient-to-t from-app-surface/30 to-transparent">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              className="text-app-text-muted hover:text-app-text hover:bg-app-surface-hover transition-all duration-200"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] text-app-text-muted">Powered by Groq</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
