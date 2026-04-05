"use client"

import { useState, useMemo } from "react"
import {
  X, Calculator, IndianRupee, Building2, Home,
  ArrowRightLeft, TrendingDown, Sparkles
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { COLLEGES, COLLEGE_COLORS, type CollegeName } from "@/lib/constants"

// ─── Types ────────────────────────────────────────────────────────
interface CostCalculatorProps {
  isOpen: boolean
  onClose: () => void
  initialColleges?: string[]
}

// Tuition fee per year (₹) — sourced from admission_cutoffs / mock data
const TUITION_FEES: Record<CollegeName, number> = {
  "KK Wagh": 118000,
  "KBTCOE": 105000,
  "MET-BKC": 95000,
}

const YEARS = 4
const HOSTEL_MIN = 0
const HOSTEL_MAX = 150000
const HOSTEL_STEP = 5000
const HOSTEL_DEFAULT = 60000

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`
}

// ─── Component ────────────────────────────────────────────────────
export function CostCalculator({ isOpen, onClose, initialColleges = [] }: CostCalculatorProps) {
  const [selectedColleges, setSelectedColleges] = useState<CollegeName[]>(() => {
    // Pre-select from initialColleges if provided
    const valid = initialColleges.filter((c) =>
      COLLEGES.includes(c as CollegeName)
    ) as CollegeName[]
    return valid.length > 0 ? valid : []
  })
  const [hostelPerYear, setHostelPerYear] = useState(HOSTEL_DEFAULT)

  // Sync initial colleges when panel opens
  const toggleCollege = (college: CollegeName) => {
    setSelectedColleges((prev) =>
      prev.includes(college)
        ? prev.filter((c) => c !== college)
        : [...prev, college]
    )
  }

  // Calculate costs for each selected college
  const calculations = useMemo(() => {
    return selectedColleges.map((college) => {
      const tuitionPerYear = TUITION_FEES[college]
      const tuitionTotal = tuitionPerYear * YEARS
      const hostelTotal = hostelPerYear * YEARS
      const grandTotal = tuitionTotal + hostelTotal
      return { college, tuitionPerYear, tuitionTotal, hostelTotal, grandTotal }
    })
  }, [selectedColleges, hostelPerYear])

  // Find cheapest for highlighting
  const cheapest = useMemo(() => {
    if (calculations.length < 2) return null
    const min = Math.min(...calculations.map((c) => c.grandTotal))
    return calculations.find((c) => c.grandTotal === min)?.college ?? null
  }, [calculations])

  // Savings vs most expensive
  const savings = useMemo(() => {
    if (calculations.length < 2) return null
    const totals = calculations.map((c) => c.grandTotal)
    return Math.max(...totals) - Math.min(...totals)
  }, [calculations])

  const sliderProgress = ((hostelPerYear - HOSTEL_MIN) / (HOSTEL_MAX - HOSTEL_MIN)) * 100

  const getCollegeColor = (college: string) => {
    return (COLLEGE_COLORS as any)[college]?.chart || "#6366F1"
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-2xl max-h-[85vh] mx-4 rounded-3xl overflow-hidden glass-card border border-app-border/50 shadow-2xl flex flex-col onboarding-enter">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-app-border/50 bg-gradient-to-r from-primary/5 via-transparent to-emerald-neon/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 flex items-center justify-center">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-app-text">4-Year Cost Calculator</h2>
              <p className="text-[10px] text-app-text-muted">Tuition + hostel estimate · Select colleges to compare</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-app-text-muted hover:text-app-text">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* College Selector */}
        <div className="px-6 py-4 border-b border-app-border/30 shrink-0 bg-app-surface/20">
          <label className="text-xs font-semibold text-app-text-muted uppercase tracking-wider mb-3 block flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5" />
            Select Colleges
          </label>
          <div className="flex gap-2 flex-wrap">
            {COLLEGES.map((college) => {
              const isSelected = selectedColleges.includes(college)
              const color = getCollegeColor(college)
              return (
                <button
                  key={college}
                  onClick={() => toggleCollege(college)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                    transition-all duration-200 border
                    ${isSelected
                      ? "shadow-md scale-[1.02]"
                      : "bg-app-surface-hover text-app-text-muted border-app-border/50 hover:border-primary/30 hover:text-app-text"
                    }`}
                  style={isSelected ? {
                    backgroundColor: `${color}15`,
                    color: color,
                    borderColor: `${color}40`,
                    boxShadow: `0 4px 12px ${color}20`,
                  } : undefined}
                >
                  <div
                    className={`w-3 h-3 rounded-full transition-all duration-200 ${isSelected ? "scale-110" : "opacity-50"}`}
                    style={{ backgroundColor: color }}
                  />
                  {college}
                  {isSelected && (
                    <span className="text-[10px] font-bold opacity-70">✓</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Hostel Slider */}
        <div className="px-6 py-4 border-b border-app-border/30 shrink-0 bg-app-surface/10">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-semibold text-app-text-muted uppercase tracking-wider flex items-center gap-2">
              <Home className="w-3.5 h-3.5" />
              Hostel + Misc / Year
            </label>
            <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-lg border border-primary/20">
              {formatINR(hostelPerYear)}
            </span>
          </div>
          <div className="relative">
            <input
              type="range"
              min={HOSTEL_MIN}
              max={HOSTEL_MAX}
              step={HOSTEL_STEP}
              value={hostelPerYear}
              onChange={(e) => setHostelPerYear(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer eligibility-slider"
              style={{
                background: `linear-gradient(to right, #4F46E5 0%, #10B981 ${sliderProgress}%, var(--app-surface-hover) ${sliderProgress}%, var(--app-surface-hover) 100%)`,
              }}
            />
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-app-text-muted">₹0</span>
              <span className="text-[10px] text-app-text-muted">₹1,50,000</span>
            </div>
          </div>
        </div>

        {/* Cost Breakdown */}
        <div className="flex-1 overflow-auto px-6 py-4">
          {selectedColleges.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-app-surface-hover flex items-center justify-center mb-4">
                <IndianRupee className="w-8 h-8 text-app-text-muted" />
              </div>
              <p className="text-sm font-medium text-app-text-muted mb-1">Select colleges to compare costs</p>
              <p className="text-xs text-app-text-muted">
                Choose 1–3 colleges above to see the 4-year breakdown
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Cost Table */}
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-app-border/40">
                    <th className="text-left py-2.5 pr-4 text-[10px] font-semibold text-app-text-muted uppercase tracking-wider w-[200px]">
                      Cost Breakdown
                    </th>
                    {calculations.map((calc) => (
                      <th key={calc.college} className="text-center py-2.5 px-3">
                        <div className="flex items-center justify-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: getCollegeColor(calc.college) }}
                          />
                          <span className="text-xs font-bold text-app-text">{calc.college}</span>
                          {cheapest === calc.college && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-semibold">
                              Lowest
                            </span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Tuition per year */}
                  <tr className="border-b border-app-border/20 hover:bg-primary/5 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-app-surface-hover flex items-center justify-center">
                          <Building2 className="w-3.5 h-3.5 text-app-text-muted" />
                        </div>
                        <span className="text-xs text-app-text-secondary font-medium">Tuition / Year</span>
                      </div>
                    </td>
                    {calculations.map((calc) => (
                      <td key={calc.college} className="text-center py-3 px-3">
                        <span className="text-xs font-medium text-app-text">{formatINR(calc.tuitionPerYear)}</span>
                      </td>
                    ))}
                  </tr>

                  {/* Tuition × 4 */}
                  <tr className="border-b border-app-border/20 bg-app-surface/10 hover:bg-primary/5 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-indigo-500/10 flex items-center justify-center">
                          <IndianRupee className="w-3.5 h-3.5 text-indigo-500" />
                        </div>
                        <span className="text-xs text-app-text-secondary font-medium">Tuition × 4 Years</span>
                      </div>
                    </td>
                    {calculations.map((calc) => (
                      <td key={calc.college} className="text-center py-3 px-3">
                        <span className="text-xs font-semibold text-app-text">{formatINR(calc.tuitionTotal)}</span>
                      </td>
                    ))}
                  </tr>

                  {/* Hostel × 4 */}
                  <tr className="border-b border-app-border/20 hover:bg-primary/5 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-emerald-500/10 flex items-center justify-center">
                          <Home className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        <span className="text-xs text-app-text-secondary font-medium">Hostel + Misc × 4 Years</span>
                      </div>
                    </td>
                    {calculations.map((calc) => (
                      <td key={calc.college} className="text-center py-3 px-3">
                        <span className="text-xs font-medium text-app-text-secondary">{formatINR(calc.hostelTotal)}</span>
                      </td>
                    ))}
                  </tr>

                  {/* Grand Total */}
                  <tr className="bg-gradient-to-r from-primary/5 via-transparent to-emerald-neon/5">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center">
                          <Sparkles className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-sm text-app-text font-bold">4-Year Total</span>
                      </div>
                    </td>
                    {calculations.map((calc) => {
                      const isCheapest = cheapest === calc.college
                      return (
                        <td key={calc.college} className="text-center py-4 px-3">
                          <span
                            className={`text-base font-bold px-3 py-1 rounded-lg transition-all
                              ${isCheapest
                                ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 shadow-sm"
                                : "text-app-text"
                              }`}
                          >
                            {formatINR(calc.grandTotal)}
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                </tbody>
              </table>

              {/* Savings callout */}
              {savings != null && savings > 0 && calculations.length >= 2 && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <TrendingDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      You could save {formatINR(savings)} over 4 years
                    </p>
                    <p className="text-[10px] text-emerald-600/70 dark:text-emerald-400/60">
                      by choosing {cheapest} over the most expensive option
                    </p>
                  </div>
                </div>
              )}

              {/* Comparison badge */}
              {calculations.length >= 2 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <ArrowRightLeft className="w-4 h-4 text-app-text-muted" />
                  <span className="text-[10px] text-app-text-muted font-medium">
                    Comparing {calculations.length} colleges side-by-side
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-app-border/30 shrink-0 flex items-center justify-between bg-app-surface/20">
          <p className="text-[10px] text-app-text-muted">
            Tuition fees from 2025 admission data · Hostel is user-estimated
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="glass border-app-border text-app-text-secondary hover:text-app-text text-xs"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}
