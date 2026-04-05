"use client"

import { useState, useEffect, useCallback } from "react"
import {
  ChevronUp, ChevronDown, X, Trash2,
  TrendingUp, Target, DollarSign, Award, Users, Briefcase,
  BarChart3, Calculator
} from "lucide-react"
import { COLLEGE_COLORS, type CollegeName } from "@/lib/constants"

// ─── Types ────────────────────────────────────────────────────────
export interface PinnedItem {
  college: string
  branch: string
}

interface CompareData {
  college: string
  branch: string
  avgLpa: number | null
  highestLpa: number | null
  placementRate: number | null
  cutoffPercentile: number | null
  seats: number | null
  naacGrade: string | null
  tuitionFee: number | null
}

interface ComparisonTrayProps {
  items: PinnedItem[]
  onRemove: (index: number) => void
  onClear: () => void
  onOpenCostCalc?: (preselected?: string[]) => void
}

// Mock data for when API tables aren't populated
const MOCK_DATA: Record<string, Partial<CompareData>> = {
  "KK Wagh": { avgLpa: 8.98, highestLpa: 42, placementRate: 86.7, cutoffPercentile: 95.42, naacGrade: "A+", tuitionFee: 118000 },
  "KBTCOE": { avgLpa: 6.8, highestLpa: 36, placementRate: 82, cutoffPercentile: 88.76, naacGrade: "A", tuitionFee: 105000 },
  "MET-BKC": { avgLpa: 6.2, highestLpa: 28, placementRate: 78, cutoffPercentile: 82.31, naacGrade: "B++", tuitionFee: 95000 },
}

// ─── Comparison rows definition ───────────────────────────────────
interface RowDef {
  key: keyof CompareData
  label: string
  icon: any
  format: (v: any) => string
  higherIsBetter: boolean
}

const ROWS: RowDef[] = [
  { key: "avgLpa", label: "Avg LPA 2025", icon: TrendingUp, format: (v) => v != null ? `₹${v} LPA` : "—", higherIsBetter: true },
  { key: "placementRate", label: "Placement Rate %", icon: Users, format: (v) => v != null ? `${v}%` : "—", higherIsBetter: true },
  { key: "cutoffPercentile", label: "MHT-CET Cutoff (Open, R1)", icon: Target, format: (v) => v != null ? `${Number(v).toFixed(2)}` : "—", higherIsBetter: false },
  { key: "tuitionFee", label: "Tuition Fee / Year", icon: DollarSign, format: (v) => v != null ? `₹${Number(v).toLocaleString("en-IN")}` : "—", higherIsBetter: false },
  { key: "highestLpa", label: "Highest Package LPA", icon: Briefcase, format: (v) => v != null ? `₹${v} LPA` : "—", higherIsBetter: true },
  { key: "naacGrade", label: "NAAC Grade", icon: Award, format: (v) => v || "—", higherIsBetter: true },
]

// Grade ordering for comparison
const NAAC_ORDER: Record<string, number> = {
  "A++": 7, "A+": 6, "A": 5, "B++": 4, "B+": 3, "B": 2, "C": 1,
}

function numericValue(val: any): number | null {
  if (val == null || val === "") return null
  const n = Number(val)
  return isNaN(n) ? null : n
}

// ─── Component ────────────────────────────────────────────────────
export function ComparisonTray({ items, onRemove, onClear, onOpenCostCalc }: ComparisonTrayProps) {
  const [expanded, setExpanded] = useState(false)
  const [compareData, setCompareData] = useState<CompareData[]>([])
  const [loading, setLoading] = useState(false)

  const fetchComparison = useCallback(async () => {
    if (items.length === 0) {
      setCompareData([])
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      })
      const json = await res.json()

      if (json.data && json.data.length > 0) {
        // Merge with mock fallback for null fields
        const merged = json.data.map((d: CompareData) => ({
          ...d,
          avgLpa: d.avgLpa ?? MOCK_DATA[d.college]?.avgLpa ?? null,
          highestLpa: d.highestLpa ?? MOCK_DATA[d.college]?.highestLpa ?? null,
          placementRate: d.placementRate ?? MOCK_DATA[d.college]?.placementRate ?? null,
          cutoffPercentile: d.cutoffPercentile ?? MOCK_DATA[d.college]?.cutoffPercentile ?? null,
          naacGrade: d.naacGrade ?? MOCK_DATA[d.college]?.naacGrade ?? null,
          tuitionFee: d.tuitionFee ?? MOCK_DATA[d.college]?.tuitionFee ?? null,
        }))
        setCompareData(merged)
      } else {
        // Full fallback using mock data
        setCompareData(
          items.map((item) => ({
            college: item.college,
            branch: item.branch,
            avgLpa: MOCK_DATA[item.college]?.avgLpa ?? null,
            highestLpa: MOCK_DATA[item.college]?.highestLpa ?? null,
            placementRate: MOCK_DATA[item.college]?.placementRate ?? null,
            cutoffPercentile: MOCK_DATA[item.college]?.cutoffPercentile ?? null,
            seats: null,
            naacGrade: MOCK_DATA[item.college]?.naacGrade ?? null,
            tuitionFee: MOCK_DATA[item.college]?.tuitionFee ?? null,
          }))
        )
      }
    } catch {
      // Fallback on error
      setCompareData(
        items.map((item) => ({
          college: item.college,
          branch: item.branch,
          avgLpa: MOCK_DATA[item.college]?.avgLpa ?? null,
          highestLpa: MOCK_DATA[item.college]?.highestLpa ?? null,
          placementRate: MOCK_DATA[item.college]?.placementRate ?? null,
          cutoffPercentile: MOCK_DATA[item.college]?.cutoffPercentile ?? null,
          seats: null,
          naacGrade: MOCK_DATA[item.college]?.naacGrade ?? null,
          tuitionFee: MOCK_DATA[item.college]?.tuitionFee ?? null,
        }))
      )
    } finally {
      setLoading(false)
    }
  }, [items])

  // Fetch when items change
  useEffect(() => {
    fetchComparison()
  }, [fetchComparison])

  // Auto-expand when first item is pinned
  useEffect(() => {
    if (items.length > 0 && !expanded) setExpanded(true)
  }, [items.length])

  if (items.length === 0) return null

  // Find best value per row
  const getBestIndex = (row: RowDef): number | null => {
    if (compareData.length < 2) return null
    const values = compareData.map((d) => {
      if (row.key === "naacGrade") return NAAC_ORDER[d.naacGrade || ""] ?? 0
      return numericValue(d[row.key])
    })
    const validValues = values.filter((v): v is number => v !== null)
    if (validValues.length < 2) return null
    const best = row.higherIsBetter ? Math.max(...validValues) : Math.min(...validValues)
    return values.indexOf(best)
  }

  const getCollegeColor = (college: string) => {
    return (COLLEGE_COLORS as any)[college]?.chart || "#6366F1"
  }

  return (
    <div className="border-t border-app-border/50 bg-app-sidebar/60 backdrop-blur-xl transition-all duration-300 print:hidden">
      {/* Collapsed bar */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-primary/5 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-md bg-primary/15 flex items-center justify-center">
              <BarChart3 className="w-3.5 h-3.5 text-primary" />
            </div>
            {items.map((item, i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-full ring-2 ring-app-sidebar transition-transform duration-200 hover:scale-125"
                style={{ backgroundColor: getCollegeColor(item.college) }}
              />
            ))}
          </div>
          <span className="text-xs font-semibold text-app-text">
            Comparing {items.length} item{items.length !== 1 ? "s" : ""}
          </span>
          <div className="hidden sm:flex items-center gap-1.5">
            {items.map((item, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 rounded-full font-medium transition-colors"
                style={{
                  backgroundColor: `${getCollegeColor(item.college)}15`,
                  color: getCollegeColor(item.college),
                  border: `1px solid ${getCollegeColor(item.college)}30`,
                }}
              >
                {item.college}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => { e.stopPropagation(); onClear() }}
            className="flex items-center gap-1.5 text-[11px] font-medium text-app-text-muted
              hover:text-destructive transition-all duration-200
              px-2 py-1 rounded-md hover:bg-destructive/10"
          >
            <Trash2 className="w-3 h-3" />
            Clear all
          </button>
          <div className="w-6 h-6 rounded-md bg-app-surface-hover flex items-center justify-center transition-colors group-hover:bg-primary/10">
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-app-text-muted group-hover:text-primary transition-colors" />
            ) : (
              <ChevronUp className="w-4 h-4 text-app-text-muted group-hover:text-primary transition-colors" />
            )}
          </div>
        </div>
      </button>

      {/* Expanded comparison table */}
      {expanded && (
        <div className="px-4 pb-4 animate-in overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-app-border/40">
                <th className="text-left py-2.5 pr-4 text-[10px] font-semibold text-app-text-muted uppercase tracking-wider w-[180px]">
                  Metric
                </th>
                {compareData.map((d, i) => (
                  <th key={i} className="text-center py-2.5 px-3 min-w-[150px]">
                    <div className="flex items-center justify-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-offset-1 ring-offset-app-sidebar"
                        style={{
                          backgroundColor: getCollegeColor(d.college),
                          boxShadow: `0 0 8px ${getCollegeColor(d.college)}40`,
                        }}
                      />
                      <div className="text-left">
                        <p className="text-xs font-bold text-app-text">{d.college}</p>
                        <p className="text-[10px] text-app-text-muted font-normal truncate max-w-[120px]">{d.branch}</p>
                      </div>
                      <button
                        onClick={() => onRemove(i)}
                        className="ml-1 w-5 h-5 rounded-md flex items-center justify-center
                          text-app-text-muted hover:text-destructive hover:bg-destructive/10
                          transition-all duration-200 shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, rowIdx) => {
                const bestIdx = getBestIndex(row)
                const Icon = row.icon
                return (
                  <tr
                    key={row.key}
                    className={`border-b border-app-border/20 hover:bg-primary/5 transition-colors
                      ${rowIdx % 2 === 1 ? "bg-app-surface/10" : ""}`}
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-app-surface-hover flex items-center justify-center">
                          <Icon className="w-3.5 h-3.5 text-app-text-muted shrink-0" />
                        </div>
                        <span className="text-xs text-app-text-secondary font-medium">{row.label}</span>
                      </div>
                    </td>
                    {compareData.map((d, i) => {
                      const isBest = bestIdx === i
                      const value = d[row.key]
                      return (
                        <td key={i} className="text-center py-3 px-3">
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-all duration-300 inline-block
                              ${isBest
                                ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 shadow-sm shadow-emerald-500/10 scale-105"
                                : "text-app-text"
                              }
                              ${loading ? "animate-pulse bg-app-surface-hover rounded-lg" : ""}`}
                          >
                            {loading ? "···" : row.format(value)}
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Footer hint */}
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-app-border/20">
            <div className="flex items-center gap-3">
              <p className="text-[10px] text-app-text-muted">
                {items.length < 3
                  ? `Pin up to ${3 - items.length} more item${3 - items.length !== 1 ? "s" : ""} to compare`
                  : "Maximum 3 items reached"}
              </p>
              {onOpenCostCalc && (
                <button
                  onClick={() => onOpenCostCalc(items.map((i) => i.college))}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium
                    bg-primary/10 text-primary border border-primary/20
                    hover:bg-primary/20 hover:border-primary/30 transition-all duration-200"
                >
                  <Calculator className="w-3 h-3" />
                  4-Year Cost
                </button>
              )}
            </div>
            <p className="text-[10px] text-app-text-muted">
              <span className="inline-block w-2 h-2 rounded-sm bg-emerald-500/30 mr-1 align-middle" />
              Best value highlighted
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
