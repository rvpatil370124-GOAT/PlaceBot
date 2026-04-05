"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  Grid3X3, ChevronDown, ChevronUp, X,
  TrendingUp, Users, DollarSign, Briefcase, Loader2
} from "lucide-react"

// ─── Types ────────────────────────────────────────────────────────
interface CutoffRow {
  id: number
  college_name: string
  branch_name: string
  category_code: string
  round_number: number
  mhtcet_cutoff_percentile: number
  academic_year: number
  demand_index: string
  available_seats: number | null
}

interface DemandHeatmapProps {
  categoryCode: string
}

interface PopoverData {
  row: CutoffRow
  x: number
  y: number
}

// ─── Demand cell colors (CSS classes, not inline hex) ─────────────
const DEMAND_CELL_STYLES: Record<string, { cell: string; text: string; label: string }> = {
  "Very High": {
    cell: "bg-emerald-600 dark:bg-emerald-600",
    text: "text-emerald-50",
    label: "Very High",
  },
  "High": {
    cell: "bg-emerald-400 dark:bg-emerald-500",
    text: "text-emerald-950 dark:text-emerald-50",
    label: "High",
  },
  "Moderate": {
    cell: "bg-blue-400 dark:bg-blue-500",
    text: "text-blue-950 dark:text-blue-50",
    label: "Moderate",
  },
  "Low": {
    cell: "bg-amber-400 dark:bg-amber-500",
    text: "text-amber-950 dark:text-amber-50",
    label: "Low",
  },
  "Very Low": {
    cell: "bg-red-400 dark:bg-red-500",
    text: "text-red-950 dark:text-red-50",
    label: "Very Low",
  },
}

const FALLBACK_STYLE = {
  cell: "bg-app-surface-hover",
  text: "text-app-text-muted",
  label: "—",
}

const YEARS = [2025, 2024, 2023]

// ─── Fallback data for when table doesn't exist ───────────────────
const FALLBACK_BRANCHES = [
  "Computer Engineering",
  "Information Technology",
  "AI & Data Science",
  "Electronics & Telecom",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Computer Sci. & Eng.",
  "Instrumentation",
  "Chemical Engineering",
]
const FALLBACK_COLLEGES = ["KK Wagh", "KBTCOE", "MET-BKC"]

// Seeded mock demand for demo when DB table isn't ready
function getMockDemand(branch: string, college: string, year: number): string {
  const demands = ["Very High", "High", "Moderate", "Low", "Very Low"]
  // Deterministic pseudo-random based on string hash
  let hash = 0
  const key = `${branch}-${college}-${year}`
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0
  }
  // Weight towards higher demand for CS/IT
  if (branch.includes("Computer") || branch.includes("Information") || branch.includes("AI")) {
    return demands[Math.abs(hash) % 3] // Very High, High, or Moderate
  }
  return demands[Math.abs(hash) % 5]
}

function getMockPercentile(branch: string, college: string): number {
  let hash = 0
  const key = `${branch}-${college}-pct`
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0
  }
  return 75 + (Math.abs(hash) % 2400) / 100 // 75.00 – 98.99
}

// ─── Component ────────────────────────────────────────────────────
export function DemandHeatmap({ categoryCode }: DemandHeatmapProps) {
  const [expanded, setExpanded] = useState(false)
  const [year, setYear] = useState(2025)
  const [data, setData] = useState<CutoffRow[]>([])
  const [branches, setBranches] = useState<string[]>([])
  const [colleges, setColleges] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [useFallback, setUseFallback] = useState(false)
  const [popover, setPopover] = useState<PopoverData | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  // Fetch demand data
  const fetchDemand = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        year: year.toString(),
        categoryCode,
      })
      const res = await fetch(`/api/demand?${params}`)
      const json = await res.json()

      if (json.error || json.notice || (json.data && json.data.length === 0)) {
        // Use fallback data
        setUseFallback(true)
        setBranches(FALLBACK_BRANCHES)
        setColleges(FALLBACK_COLLEGES)
        setData([])
      } else {
        setUseFallback(false)
        setData(json.data || [])
        setBranches(json.branches?.length > 0 ? json.branches : FALLBACK_BRANCHES)
        setColleges(json.colleges?.length > 0 ? json.colleges : FALLBACK_COLLEGES)
      }
    } catch {
      setUseFallback(true)
      setBranches(FALLBACK_BRANCHES)
      setColleges(FALLBACK_COLLEGES)
      setData([])
    } finally {
      setLoading(false)
    }
  }, [year, categoryCode])

  useEffect(() => {
    if (expanded) fetchDemand()
  }, [expanded, fetchDemand])

  // Lookup cell data
  const getCellData = (branch: string, college: string): { demand: string; row: CutoffRow | null } => {
    if (useFallback) {
      return {
        demand: getMockDemand(branch, college, year),
        row: null,
      }
    }
    const match = data.find(
      (r) => r.branch_name === branch && r.college_name === college
    )
    return {
      demand: match?.demand_index || "",
      row: match || null,
    }
  }

  const handleCellClick = (branch: string, college: string, e: React.MouseEvent) => {
    const { demand, row } = getCellData(branch, college)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const containerRect = gridRef.current?.getBoundingClientRect()
    if (!containerRect) return

    const mockRow: CutoffRow = row || {
      id: 0,
      college_name: college,
      branch_name: branch,
      category_code: categoryCode,
      round_number: 1,
      mhtcet_cutoff_percentile: getMockPercentile(branch, college),
      academic_year: year,
      demand_index: demand,
      available_seats: Math.floor(30 + Math.random() * 90),
    }

    setPopover({
      row: mockRow,
      x: rect.left - containerRect.left + rect.width / 2,
      y: rect.top - containerRect.top,
    })
  }

  const displayBranches = branches.length > 0 ? branches : FALLBACK_BRANCHES
  const displayColleges = colleges.length > 0 ? colleges : FALLBACK_COLLEGES

  return (
    <div className="max-w-4xl mx-auto w-full">
      {/* Collapse trigger button */}
      <button
        onClick={() => {
          setExpanded(!expanded)
          setPopover(null)
        }}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl
          glass-card hover:bg-primary/5 transition-all duration-200 group mb-4"
      >
        <Grid3X3 className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
        <span className="text-xs font-medium text-app-text-secondary group-hover:text-app-text transition-colors">
          {expanded ? "Hide" : "View"} demand heatmap
        </span>
        {expanded ? (
          <ChevronUp className="w-3.5 h-3.5 text-app-text-muted" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-app-text-muted" />
        )}
      </button>

      {/* Expanded heatmap */}
      {expanded && (
        <div className="glass-card rounded-2xl overflow-hidden mb-6 animate-in" ref={gridRef}>
          {/* Header: title + year toggle */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-app-border/50">
            <div className="flex items-center gap-2">
              <Grid3X3 className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold text-app-text">Branch Demand Heatmap</h3>
              <span className="text-[10px] text-app-text-muted">CAP Round 1 · {categoryCode}</span>
            </div>
            <div className="flex items-center gap-1 glass rounded-xl p-0.5">
              {YEARS.map((y) => (
                <button
                  key={y}
                  onClick={() => { setYear(y); setPopover(null) }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200
                    ${year === y
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-app-text-muted hover:text-app-text hover:bg-primary/10"
                    }`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          {/* Loading spinner */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : (
            <div className="relative overflow-x-auto">
              {/* Legend */}
              <div className="flex items-center gap-3 px-5 py-2 border-b border-app-border/30">
                <span className="text-[10px] text-app-text-muted font-medium">Demand:</span>
                {Object.entries(DEMAND_CELL_STYLES).map(([label, style]) => (
                  <div key={label} className="flex items-center gap-1">
                    <div className={`w-3 h-3 rounded ${style.cell}`} />
                    <span className="text-[10px] text-app-text-muted">{label}</span>
                  </div>
                ))}
              </div>

              {/* Grid table */}
              <table className="w-full">
                <thead>
                  <tr className="border-b border-app-border/30">
                    <th className="text-left px-4 py-2.5 text-[10px] font-semibold text-app-text-muted uppercase tracking-wider w-[200px] sticky left-0 bg-app-surface/80 backdrop-blur-sm z-10">
                      Branch
                    </th>
                    {displayColleges.map((col) => (
                      <th
                        key={col}
                        className="text-center px-3 py-2.5 text-[10px] font-semibold text-app-text-muted uppercase tracking-wider"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayBranches.map((branch, bIdx) => (
                    <tr
                      key={branch}
                      className={`border-b border-app-border/20 ${bIdx % 2 === 0 ? "" : "bg-app-surface/5"}`}
                    >
                      <td className="px-4 py-1.5 text-xs font-medium text-app-text-secondary whitespace-nowrap sticky left-0 bg-app-surface/80 backdrop-blur-sm z-10">
                        {branch}
                      </td>
                      {displayColleges.map((college) => {
                        const { demand } = getCellData(branch, college)
                        const style = demand ? DEMAND_CELL_STYLES[demand] || FALLBACK_STYLE : FALLBACK_STYLE
                        return (
                          <td key={college} className="px-1.5 py-1.5 text-center">
                            <button
                              onClick={(e) => handleCellClick(branch, college, e)}
                              className={`w-full px-2 py-2 rounded-lg text-[10px] font-bold transition-all duration-150
                                hover:scale-105 hover:shadow-md cursor-pointer active:scale-95
                                ${style.cell} ${style.text}`}
                            >
                              {demand ? style.label : "—"}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Click popover */}
              {popover && (
                <>
                  {/* Backdrop for popover dismiss */}
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setPopover(null)}
                  />
                  <div
                    className="absolute z-30 w-64 glass-card rounded-xl shadow-2xl border border-app-border/50 p-4 animate-in"
                    style={{
                      left: `${Math.min(Math.max(popover.x - 128, 8), (gridRef.current?.offsetWidth || 600) - 270)}px`,
                      top: `${popover.y - 8}px`,
                      transform: "translateY(-100%)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-app-text">{popover.row.college_name}</h4>
                      <button
                        onClick={() => setPopover(null)}
                        className="text-app-text-muted hover:text-app-text"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] text-app-text-muted mb-3">{popover.row.branch_name}</p>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <TrendingUp className="w-3 h-3 text-primary" />
                          <span className="text-[10px] text-app-text-muted">Cutoff Percentile</span>
                        </div>
                        <span className="text-xs font-bold text-app-text">
                          {popover.row.mhtcet_cutoff_percentile?.toFixed(2) || "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3 h-3 text-emerald-500" />
                          <span className="text-[10px] text-app-text-muted">Available Seats</span>
                        </div>
                        <span className="text-xs font-bold text-app-text">
                          {popover.row.available_seats ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-3 h-3 text-amber-500" />
                          <span className="text-[10px] text-app-text-muted">Demand</span>
                        </div>
                        <span className="text-xs font-bold text-app-text">
                          {popover.row.demand_index || "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <DollarSign className="w-3 h-3 text-violet-500" />
                          <span className="text-[10px] text-app-text-muted">Round</span>
                        </div>
                        <span className="text-xs font-bold text-app-text">
                          R{popover.row.round_number}
                        </span>
                      </div>
                    </div>

                    {/* Popover arrow */}
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45 w-3 h-3 glass-card border-r border-b border-app-border/50" />
                  </div>
                </>
              )}
            </div>
          )}

          {/* Fallback notice */}
          {useFallback && !loading && (
            <div className="px-5 py-2 border-t border-app-border/30">
              <p className="text-[10px] text-amber-600 dark:text-amber-400">
                ⚠ Showing sample demand data — actual data will load once admission_cutoffs table is populated.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
