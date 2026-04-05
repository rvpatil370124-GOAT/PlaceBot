"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  X, Search, ArrowUpDown, ChevronUp, ChevronDown,
  Gauge, GraduationCap, Building2, Target, Users, Layers
} from "lucide-react"
import { Button } from "@/components/ui/button"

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

interface EligibilityPanelProps {
  isOpen: boolean
  onClose: () => void
  categoryCode: string
}

type SortKey = "college_name" | "branch_name" | "mhtcet_cutoff_percentile" | "round_number" | "demand_index" | "available_seats"

// ─── Demand Badge ─────────────────────────────────────────────────
const DEMAND_COLORS: Record<string, { bg: string; text: string }> = {
  "Very High": { bg: "bg-emerald-100 dark:bg-emerald-500/20", text: "text-emerald-700 dark:text-emerald-400" },
  "High": { bg: "bg-blue-100 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  "Moderate": { bg: "bg-amber-100 dark:bg-amber-500/20", text: "text-amber-700 dark:text-amber-400" },
  "Low": { bg: "bg-slate-100 dark:bg-slate-500/20", text: "text-slate-500 dark:text-slate-400" },
  "Very Low": { bg: "bg-slate-100 dark:bg-slate-500/20", text: "text-slate-400 dark:text-slate-500" },
}

function DemandBadge({ demand }: { demand: string }) {
  const colors = DEMAND_COLORS[demand] || DEMAND_COLORS["Moderate"]
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${colors.bg} ${colors.text}`}>
      {demand}
    </span>
  )
}

// ─── Component ────────────────────────────────────────────────────
export function EligibilityPanel({ isOpen, onClose, categoryCode }: EligibilityPanelProps) {
  const [percentile, setPercentile] = useState(85.00)
  const [inputValue, setInputValue] = useState("85.00")
  const [results, setResults] = useState<CutoffRow[]>([])
  const [summary, setSummary] = useState({ branches: 0, colleges: 0 })
  const [loading, setLoading] = useState(false)
  const [showAllRounds, setShowAllRounds] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>("mhtcet_cutoff_percentile")
  const [sortAsc, setSortAsc] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  // Fetch eligibility data
  const fetchEligibility = useCallback(async (pct: number, allRounds: boolean) => {
    setLoading(true)
    setNotice(null)
    try {
      const params = new URLSearchParams({
        percentile: pct.toString(),
        categoryCode,
        allRounds: allRounds.toString(),
      })
      const res = await fetch(`/api/eligibility?${params}`)
      const json = await res.json()
      if (json.error) {
        setNotice(json.error)
        setResults([])
        setSummary({ branches: 0, colleges: 0 })
      } else {
        setResults(json.data || [])
        setSummary(json.summary || { branches: 0, colleges: 0 })
        if (json.notice) setNotice(json.notice)
      }
    } catch (err) {
      setNotice("Failed to fetch eligibility data")
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [categoryCode])

  // Debounced fetch on percentile or category change
  useEffect(() => {
    if (!isOpen) return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      fetchEligibility(percentile, showAllRounds)
    }, 400)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [percentile, categoryCode, showAllRounds, isOpen, fetchEligibility])

  // Sync slider → input
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value)
    setPercentile(val)
    setInputValue(val.toFixed(2))
  }

  // Sync input → slider
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleInputBlur = () => {
    const val = parseFloat(inputValue)
    if (!isNaN(val) && val >= 70 && val <= 99.99) {
      setPercentile(val)
      setInputValue(val.toFixed(2))
    } else {
      setInputValue(percentile.toFixed(2))
    }
  }

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleInputBlur()
  }

  // Sorting
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(false)
    }
  }

  const sortedResults = [...results].sort((a, b) => {
    const aVal = a[sortKey]
    const bVal = b[sortKey]
    if (aVal == null && bVal == null) return 0
    if (aVal == null) return 1
    if (bVal == null) return -1
    const cmp = typeof aVal === "string"
      ? aVal.localeCompare(bVal as string)
      : (aVal as number) - (bVal as number)
    return sortAsc ? cmp : -cmp
  })

  // Slider progress percentage for track fill
  const sliderProgress = ((percentile - 70) / (99.99 - 70)) * 100

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-4xl max-h-[85vh] mx-4 rounded-3xl overflow-hidden glass-card border border-app-border/50 shadow-2xl flex flex-col onboarding-enter">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-app-border/50 bg-gradient-to-r from-primary/5 via-transparent to-emerald-neon/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center">
              <Gauge className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-app-text">Check My Eligibility</h2>
              <p className="text-[10px] text-app-text-muted">MHT-CET 2025 · CAP Round cutoffs · Category: <span className="font-semibold text-primary">{categoryCode}</span></p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-app-text-muted hover:text-app-text">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Slider controls */}
        <div className="px-6 py-5 border-b border-app-border/30 shrink-0 bg-app-surface/20">
          <div className="flex items-center gap-6 flex-wrap">
            {/* Percentile slider */}
            <div className="flex-1 min-w-[260px]">
              <label className="text-xs font-semibold text-app-text-muted uppercase tracking-wider mb-2 block">
                Your MHT-CET Percentile
              </label>
              <div className="relative">
                <input
                  type="range"
                  min="70"
                  max="99.99"
                  step="0.01"
                  value={percentile}
                  onChange={handleSliderChange}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer eligibility-slider"
                  style={{
                    background: `linear-gradient(to right, #4F46E5 0%, #10B981 ${sliderProgress}%, var(--app-surface-hover) ${sliderProgress}%, var(--app-surface-hover) 100%)`,
                  }}
                />
                {/* Floating indicator */}
                <div
                  className="absolute -top-8 transform -translate-x-1/2 px-2 py-0.5 rounded-md bg-primary text-primary-foreground text-xs font-bold shadow-lg pointer-events-none"
                  style={{ left: `${sliderProgress}%` }}
                >
                  {percentile.toFixed(2)}
                </div>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-app-text-muted">70.00</span>
                <span className="text-[10px] text-app-text-muted">99.99</span>
              </div>
            </div>

            {/* Numeric input */}
            <div className="w-28">
              <label className="text-xs font-semibold text-app-text-muted uppercase tracking-wider mb-2 block">
                Percentile
              </label>
              <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onKeyDown={handleInputKeyDown}
                className="w-full px-3 py-2 rounded-xl glass-card text-app-text text-sm font-semibold text-center
                  focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                aria-label="Enter percentile"
              />
            </div>

            {/* All rounds toggle */}
            <div>
              <label className="text-xs font-semibold text-app-text-muted uppercase tracking-wider mb-2 block">
                Rounds
              </label>
              <button
                onClick={() => setShowAllRounds(!showAllRounds)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200
                  ${showAllRounds
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "glass hover:bg-primary/10 text-app-text-secondary"
                  }`}
              >
                {showAllRounds ? "All rounds" : "Round 1 only"}
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="px-6 py-3 border-b border-app-border/30 shrink-0 flex items-center gap-4 flex-wrap">
          {loading ? (
            <div className="flex items-center gap-2 text-app-text-muted">
              <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <span className="text-xs">Checking eligibility...</span>
            </div>
          ) : notice ? (
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-500" />
              <span className="text-xs text-amber-600 dark:text-amber-400">{notice}</span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-app-text">{summary.branches} branches</p>
                  <p className="text-[10px] text-app-text-muted">across {summary.colleges} colleges</p>
                </div>
              </div>
              <div className="h-6 w-px bg-app-border/50" />
              <p className="text-xs text-app-text-muted">
                You qualify for <span className="font-bold text-emerald-600 dark:text-emerald-400">{summary.branches}</span> branches across <span className="font-bold text-primary">{summary.colleges}</span> colleges at Round 1
              </p>
              <div className="ml-auto text-[10px] text-app-text-muted">
                {results.length} result{results.length !== 1 ? "s" : ""}
              </div>
            </>
          )}
        </div>

        {/* Results table */}
        <div className="flex-1 overflow-auto">
          {sortedResults.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="bg-app-surface/80 backdrop-blur-sm border-b border-app-border/50">
                  {([
                    { key: "college_name", label: "College", icon: Building2 },
                    { key: "branch_name", label: "Branch", icon: GraduationCap },
                    { key: "mhtcet_cutoff_percentile", label: "Cutoff %ile", icon: Target },
                    { key: "round_number", label: "Round", icon: Layers },
                    { key: "demand_index", label: "Demand", icon: null },
                    { key: "available_seats", label: "Seats", icon: Users },
                  ] as { key: SortKey; label: string; icon: any }[]).map(({ key, label, icon: Icon }) => (
                    <th
                      key={key}
                      onClick={() => handleSort(key)}
                      className={`text-left px-4 py-3 text-[10px] font-semibold uppercase tracking-wider cursor-pointer
                        hover:text-app-text hover:bg-primary/5 transition-all select-none
                        ${sortKey === key ? "text-primary bg-primary/5" : "text-app-text-muted"}`}
                    >
                      <div className="flex items-center gap-1.5">
                        {Icon && <Icon className="w-3 h-3" />}
                        {label}
                        <div className="flex flex-col">
                          <ChevronUp className={`w-2 h-2 -mb-0.5 ${sortKey === key && !sortAsc ? "text-primary" : "text-app-text-muted/30"}`} />
                          <ChevronDown className={`w-2 h-2 ${sortKey === key && sortAsc ? "text-primary" : "text-app-text-muted/30"}`} />
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedResults.map((row, i) => {
                  const margin = percentile - row.mhtcet_cutoff_percentile
                  const marginColor = margin >= 5
                    ? "text-emerald-600 dark:text-emerald-400"
                    : margin >= 1
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-amber-600 dark:text-amber-400"

                  return (
                    <tr
                      key={row.id ?? `${row.college_name}-${row.branch_name}-${row.round_number}-${i}`}
                      className={`border-b border-app-border/20 transition-colors hover:bg-primary/5 cursor-default
                        ${i % 2 === 0 ? "bg-transparent" : "bg-app-surface/10"}
                        ${row.round_number > 1 ? "opacity-80" : ""}`}
                    >
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold text-app-text">{row.college_name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-app-text-secondary">{row.branch_name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-app-text">{row.mhtcet_cutoff_percentile?.toFixed(2)}</span>
                          <span className={`text-[10px] font-medium ${marginColor}`}>
                            +{margin.toFixed(2)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full
                          ${row.round_number === 1
                            ? "bg-primary/15 text-primary"
                            : row.round_number === 2
                              ? "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400"
                              : "bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          R{row.round_number}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <DemandBadge demand={row.demand_index || "—"} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-app-text-muted">
                          {row.available_seats != null ? row.available_seats : "—"}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : !loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-app-surface-hover flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-app-text-muted" />
              </div>
              <p className="text-sm font-medium text-app-text-muted mb-1">No matching branches found</p>
              <p className="text-xs text-app-text-muted">
                Try lowering your percentile or changing your category
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
