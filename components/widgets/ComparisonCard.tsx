"use client"

import { useState } from "react"
import { ArrowUpDown, FileText, TrendingUp, TrendingDown, Trophy, ChevronUp, ChevronDown, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { COLLEGE_COLORS, type ComparisonRow, type CollegeName } from "@/lib/constants"

// Reference data for comparison (previous year)
const PREV_YEAR_DATA: Record<string, number> = {
  "KK Wagh": 88,
  "KBTCOE": 82,
  "MET-BKC": 76,
}

// Previous year package data
const PREV_PACKAGE_DATA: Record<string, number> = {
  "KK Wagh": 7.2,
  "KBTCOE": 6.5,
  "MET-BKC": 5.8,
}

interface ComparisonCardProps {
  data: ComparisonRow[]
  year?: number
}

type SortKey = "college" | "department" | "placedPct" | "avgPackage" | "highestPackage"

export function ComparisonCard({ data, year = 2025 }: ComparisonCardProps) {
  const [sortKey, setSortKey] = useState<SortKey>("placedPct")
  const [sortAsc, setSortAsc] = useState(false)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(false)
    }
  }

  const sortedData = [...data].sort((a, b) => {
    const aVal = a[sortKey]
    const bVal = b[sortKey]
    const comparison = typeof aVal === "string" 
      ? aVal.localeCompare(bVal as string)
      : (aVal as number) - (bVal as number)
    return sortAsc ? comparison : -comparison
  })

  const handleExport = () => {
    window.print()
  }

  // Find the leader for visual highlighting
  const leader = sortedData[0]?.college

  return (
    <div className="my-4 rounded-2xl glass-card overflow-hidden transition-all duration-300 hover:glow-indigo group">
      {/* Header */}
      <div className="p-4 border-b border-app-border/50 flex items-center justify-between bg-gradient-to-r from-transparent via-primary/5 to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <span className="text-lg">📊</span>
          </div>
          <div>
            <h3 className="font-semibold gradient-text">Side-by-Side Comparison</h3>
            <p className="text-[10px] text-app-text-muted">Click headers to sort</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1.5 rounded-full bg-primary/20 text-primary font-semibold border border-primary/30">
            {year}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-app-border/50 bg-app-surface/20">
              {[
                { key: "college", label: "College", icon: null },
                { key: "department", label: "Branch", icon: null },
                { key: "placedPct", label: "Placed %", icon: null },
                { key: "avgPackage", label: "Avg Package", icon: null },
                { key: "highestPackage", label: "Highest", icon: Trophy },
              ].map(({ key, label, icon: Icon }) => (
                <th
                  key={key}
                  className={`text-left p-3 text-app-text-muted font-medium cursor-pointer hover:text-app-text hover:bg-primary/5 transition-all duration-200 ${sortKey === key ? "text-primary bg-primary/5" : ""}`}
                  onClick={() => handleSort(key as SortKey)}
                  aria-label={`Sort by ${label}`}
                >
                  <div className="flex items-center gap-1.5">
                    {Icon && <Icon className="w-3 h-3 text-amber-400" />}
                    {label}
                    <div className="flex flex-col">
                      <ChevronUp className={`w-2.5 h-2.5 -mb-1 ${sortKey === key && !sortAsc ? "text-primary" : "text-app-text-muted/30"}`} />
                      <ChevronDown className={`w-2.5 h-2.5 ${sortKey === key && sortAsc ? "text-primary" : "text-app-text-muted/30"}`} />
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, index) => {
              const colors = COLLEGE_COLORS[row.college as CollegeName]
              const prevPct = PREV_YEAR_DATA[row.college] || row.placedPct
              const prevPkg = PREV_PACKAGE_DATA[row.college] || row.avgPackage
              const placementTrend = row.placedPct - prevPct
              const packageTrend = ((row.avgPackage - prevPkg) / prevPkg * 100).toFixed(1)
              const isUp = placementTrend >= 0
              const isPkgUp = row.avgPackage >= prevPkg
              const isLeader = row.college === leader
              const isHovered = hoveredRow === row.college
              
              return (
                <tr
                  key={row.college}
                  className={`
                    border-b border-app-border/20 
                    transition-all duration-300 cursor-default
                    ${isHovered ? "bg-primary/15 scale-[1.01] shadow-lg shadow-primary/10" : "hover:bg-primary/5"}
                    ${index % 2 === 0 ? "bg-transparent" : "bg-app-surface/10"}
                    ${colors.border} border-l-3
                    ${isLeader ? "relative" : ""}
                  `}
                  onMouseEnter={() => setHoveredRow(row.college)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {isLeader && (
                        <Trophy className="w-4 h-4 text-amber-400 animate-pulse" />
                      )}
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${colors.bg} ${colors.text} transition-transform duration-200 ${isHovered ? "scale-105" : ""}`}>
                        {row.college}
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="text-app-text-secondary text-xs bg-app-surface/50 px-2 py-1 rounded">
                      {row.department}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <div className="w-12 h-1.5 bg-app-surface rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{ 
                              width: `${row.placedPct}%`,
                              background: `linear-gradient(90deg, ${colors.chart}80, ${colors.chart})`
                            }}
                          />
                        </div>
                      </div>
                      <span className="text-app-text font-semibold">{row.placedPct}%</span>
                      <span className={`flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${isUp ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"}`}>
                        {isUp ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                        {Math.abs(placementTrend)}%
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-app-text font-medium">₹{row.avgPackage} LPA</span>
                      <span className={`text-[10px] ${isPkgUp ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                        {isPkgUp ? "+" : ""}{packageTrend}%
                      </span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold text-base">₹{row.highestPackage}</span>
                      <span className="text-app-text-muted text-xs">LPA</span>
                      {row.highestPackage >= 40 && (
                        <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-app-border/50 flex items-center justify-between bg-gradient-to-r from-transparent via-app-surface/30 to-transparent">
        <p className="text-[10px] text-app-text-muted">
          Trends compared to {year - 1} data
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="glass border-app-border text-app-text-secondary hover:text-app-text hover:glow-indigo transition-all group-hover:border-primary/30"
        >
          <FileText className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>
    </div>
  )
}
