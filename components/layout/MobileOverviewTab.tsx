"use client"

import { GraduationCap, Sparkles, Gauge, MessageSquare, Zap } from "lucide-react"
import { QuickStatsCard } from "@/components/widgets/QuickStatsCard"
import { COLLEGES, QUICK_QUERIES, type CollegeName } from "@/lib/constants"
import type { PinnedItem } from "@/components/widgets/ComparisonTray"

interface MobileOverviewTabProps {
  onOpenEligibility: () => void
  onQuickQuery: (query: string) => void
  onPinCompare: (college: string, branch: string) => void
  pinnedItems: PinnedItem[]
  selectedCollege: CollegeName | null
  setSelectedCollege: (college: CollegeName | null) => void
  onTabChange: (tab: "overview" | "compare" | "chat") => void
}

export function MobileOverviewTab({
  onOpenEligibility,
  onQuickQuery,
  onPinCompare,
  pinnedItems,
  selectedCollege,
  setSelectedCollege,
  onTabChange,
}: MobileOverviewTabProps) {
  const isCollegePinned = (college: string) =>
    pinnedItems.some((p) => p.college === college)

  return (
    <div className="flex-1 overflow-y-auto w-full px-4 pt-16 pb-[88px]">
      {/* Mobile Header elements (Logo/title) can also go in the top navbar, 
          but adding a nice prominent header here for the overview. */}
      <div className="flex items-center gap-3 mb-6 mt-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center glow-indigo shrink-0">
          <GraduationCap className="w-7 h-7 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-bold text-lg gradient-text flex items-center gap-1 leading-tight">
            Nashik Engineering Guide
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          </h1>
          <p className="text-xs text-app-text-muted mt-0.5">Admissions · Placements · Cutoffs</p>
        </div>
      </div>

      {/* Main Call to Action */}
      <button
        onClick={onOpenEligibility}
        className="w-full p-4 mb-8 rounded-2xl bg-gradient-to-r from-indigo-600/10 to-emerald-500/10
          border border-primary/20 hover:border-primary/40
          transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary/50
          group flex items-center gap-4"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
          <Gauge className="w-5 h-5 text-white" />
        </div>
        <div className="text-left flex-1">
          <p className="text-sm font-bold text-app-text">Check Eligibility</p>
          <p className="text-xs text-app-text-muted mt-0.5">MHT-CET percentile → eligible branches</p>
        </div>
      </button>

      {/* College Cards Section */}
      <div className="mb-8">
        <h2 className="text-sm font-bold text-app-text mb-1 tracking-tight">
          Colleges at a Glance
        </h2>
        <p className="text-xs text-app-text-muted mb-4">
          Tap to expand. Pin to compare.
        </p>
        <div className="space-y-3">
          {COLLEGES.map((college) => (
            <QuickStatsCard
              key={college}
              college={college}
              isSelected={selectedCollege === college}
              onSelect={() => setSelectedCollege(selectedCollege === college ? null : college)}
              onPin={(c, b) => {
                onPinCompare(c, b)
                // Optional: hint user to check compare tab?
              }}
              isPinned={isCollegePinned(college)}
              isMobile={true} // new prop we will add to QuickStatsCard
            />
          ))}
        </div>
      </div>

      {/* Quick Queries Section */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-bold text-app-text tracking-tight">
            Quick Queries
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {QUICK_QUERIES.map((query) => (
            <button
              key={query}
              onClick={() => {
                onQuickQuery(query)
                onTabChange("chat") // navigate to chat tab automatically
              }}
              className="w-full text-left p-3.5 rounded-xl glass-card border-app-border/40
                active:bg-primary/10 transition-colors flex items-start gap-3"
            >
              <Zap className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span className="text-xs text-app-text-secondary font-medium leading-relaxed">{query}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
