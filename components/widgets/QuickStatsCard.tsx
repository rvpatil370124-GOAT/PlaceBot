"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Minus, ChevronRight, Users, Building2, Pin } from "lucide-react"
import { Sparkline } from "./Sparkline"
import { TrendChart } from "./TrendChart"
import { COLLEGE_COLORS, SPARKLINE_DATA, MOCK_TREND, type CollegeName } from "@/lib/constants"

// Stats per college — sourced from placement_stats 2025 data
const COLLEGE_STATS: Record<CollegeName, { students: number; companies: number; placementRate: number }> = {
  "KK Wagh": { students: 420, companies: 85, placementRate: 86.7 },
  "KBTCOE": { students: 380, companies: 72, placementRate: 82 },
  "MET-BKC": { students: 310, companies: 58, placementRate: 78 },
}

// Fallback year labels for mock data
const FALLBACK_YEARS = ["2023", "2024", "2025"]

// Default branch for pinning
const DEFAULT_BRANCH = "Computer Engineering"

interface SparklineDataPoint {
  year: string
  avgLpa: number
}

interface QuickStatsCardProps {
  college: CollegeName
  isSelected?: boolean
  onSelect?: () => void
  onPin?: (college: string, branch: string) => void
  isPinned?: boolean
  isMobile?: boolean
}

/** Compute YoY growth % from last two data points */
function computeGrowth(data: number[]): { value: number; direction: "up" | "down" | "flat" } {
  if (data.length < 2) return { value: 0, direction: "flat" }
  const prev = data[data.length - 2]
  const curr = data[data.length - 1]
  const pctChange = ((curr - prev) / prev) * 100
  const direction = pctChange > 1 ? "up" : pctChange < -1 ? "down" : "flat"
  return { value: Math.abs(pctChange), direction }
}

/** Trend color for badge */
function trendBadgeClasses(direction: "up" | "down" | "flat") {
  switch (direction) {
    case "up":
      return {
        text: "text-emerald-600 dark:text-emerald-400",
        Icon: TrendingUp,
        prefix: "+",
      }
    case "down":
      return {
        text: "text-red-500 dark:text-red-400",
        Icon: TrendingDown,
        prefix: "-",
      }
    case "flat":
      return {
        text: "text-amber-500 dark:text-amber-400",
        Icon: Minus,
        prefix: "",
      }
  }
}

export function QuickStatsCard({ college, isSelected, onSelect, onPin, isPinned, isMobile }: QuickStatsCardProps) {
  const colors = COLLEGE_COLORS[college]
  const stats = COLLEGE_STATS[college]

  // State for real data from API (with fallback to constants)
  const [sparklineValues, setSparklineValues] = useState<number[]>(SPARKLINE_DATA[college])
  const [sparklineYears, setSparklineYears] = useState<string[]>(FALLBACK_YEARS)
  const [dataLoaded, setDataLoaded] = useState(false)

  // Fetch real sparkline data from API
  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      try {
        const res = await fetch("/api/sparkline")
        const json = await res.json()

        if (!cancelled && json.data && json.data[college]) {
          const points: SparklineDataPoint[] = json.data[college]
          if (points.length >= 2) {
            setSparklineValues(points.map((p) => p.avgLpa))
            setSparklineYears(points.map((p) => p.year))
            setDataLoaded(true)
          }
        }
      } catch {
        // Silently fall back to mock data
      }
    }

    fetchData()
    return () => { cancelled = true }
  }, [college])

  const currentPackage = sparklineValues[sparklineValues.length - 1]
  const growth = computeGrowth(sparklineValues)
  const badge = trendBadgeClasses(growth.direction)
  const BadgeIcon = badge.Icon

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation()
    onPin?.(college, DEFAULT_BRANCH)
  }

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect?.() } }}
        className={`w-full p-3 rounded-xl glass-card transition-all duration-300 text-left group cursor-pointer
          hover:border-primary/30 hover:scale-[1.01]
          ${isSelected ? "border-primary/50 glow-indigo ring-1 ring-primary/20" : "border-app-border"}`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isSelected ? "animate-pulse" : ""}`} style={{ backgroundColor: colors.chart }} />
            <span className={`text-xs font-semibold ${colors.text}`}>
              {college}
            </span>
            {dataLoaded && (
              <span className="text-[8px] px-1 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                LIVE
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Pin to compare button */}
            {onPin && (
              <button
                onClick={handlePin}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium transition-all duration-200
                  ${isPinned
                    ? "bg-primary/20 text-primary scale-100"
                    : "opacity-0 group-hover:opacity-100 bg-app-surface-hover text-app-text-muted hover:bg-primary/10 hover:text-primary"
                  }`}
                title={isPinned ? "Pinned" : "Pin to compare"}
              >
                <Pin className={`w-2.5 h-2.5 ${isPinned ? "fill-primary" : ""}`} />
                {isPinned ? "Pinned" : "Pin"}
              </button>
            )}
            {/* YoY % change badge */}
            <div className={`flex items-center gap-1 ${badge.text}`}>
              <BadgeIcon className="w-3 h-3" />
              <span className="text-[10px] font-medium">
                {badge.prefix}{growth.value.toFixed(1)}%
              </span>
            </div>
            <ChevronRight className={`w-3 h-3 text-app-text-muted transition-transform duration-300 ${isSelected ? "rotate-90" : "group-hover:translate-x-0.5"}`} />
          </div>
        </div>
        
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xl font-bold text-app-text">{currentPackage}</p>
            <p className="text-[10px] text-app-text-muted">
              Avg LPA {sparklineYears[sparklineYears.length - 1] || "2025"}
            </p>
          </div>
          {!isMobile && (
            <Sparkline
              data={sparklineValues}
              years={sparklineYears}
            />
          )}
        </div>

        {/* Quick stats row */}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-app-border/50">
          <div className="flex items-center gap-1 text-app-text-muted">
            <Users className="w-3 h-3" />
            <span className="text-[10px]">{stats.students}</span>
          </div>
          <div className="flex items-center gap-1 text-app-text-muted">
            <Building2 className="w-3 h-3" />
            <span className="text-[10px]">{stats.companies}</span>
          </div>
          <div className="ml-auto">
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
              {stats.placementRate}%
            </span>
          </div>
        </div>
      </div>

      {/* Expanded trend chart */}
      {isSelected && (
        <div className="animate-in slide-in-from-top-2 duration-300">
          <div className="p-3 rounded-xl glass-card border-primary/20">
            <h4 className="text-xs font-medium text-app-text-muted mb-2">3-Year Trend</h4>
            <div className="h-[120px]">
              <TrendChart data={MOCK_TREND} compactMode college={college} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
