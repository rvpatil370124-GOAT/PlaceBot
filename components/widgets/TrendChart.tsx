"use client"

import { useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  type TooltipProps,
} from "recharts"
import { Button } from "@/components/ui/button"
import { COLLEGE_COLORS, type TrendData, type CollegeName } from "@/lib/constants"

interface TrendChartProps {
  data: TrendData[]
  compactMode?: boolean
  college?: CollegeName
}

const COLLEGES_CONFIG = [
  { key: "kkwagh", name: "KK Wagh", color: COLLEGE_COLORS["KK Wagh"].chart },
  { key: "kbtcoe", name: "KBTCOE", color: COLLEGE_COLORS["KBTCOE"].chart },
  { key: "metbkc", name: "MET-BKC", color: COLLEGE_COLORS["MET-BKC"].chart },
] as const

const COLLEGE_KEY_MAP: Record<CollegeName, string> = {
  "KK Wagh": "kkwagh",
  "KBTCOE": "kbtcoe",
  "MET-BKC": "metbkc",
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload) return null

  return (
    <div className="glass-card border border-app-border rounded-lg p-3 shadow-xl">
      <p className="text-app-text font-medium mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-app-text-secondary">{entry.name}:</span>
          <span className="text-app-text font-medium">₹{entry.value} LPA</span>
        </div>
      ))}
    </div>
  )
}

export function TrendChart({ data, compactMode = false, college }: TrendChartProps) {
  const [visibleLines, setVisibleLines] = useState<Record<string, boolean>>({
    kkwagh: true,
    kbtcoe: true,
    metbkc: true,
  })

  const toggleLine = (key: string) => {
    setVisibleLines((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  // Compact mode for sidebar - single college area chart
  if (compactMode && college) {
    const collegeKey = COLLEGE_KEY_MAP[college]
    const colors = COLLEGE_COLORS[college]
    
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={`gradient-${collegeKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.chart} stopOpacity={0.4} />
              <stop offset="95%" stopColor={colors.chart} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="year" 
            tick={{ fill: "var(--app-text-muted)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tick={{ fill: "var(--app-text-muted)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${v}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey={collegeKey}
            name={college}
            stroke={colors.chart}
            strokeWidth={2}
            fill={`url(#gradient-${collegeKey})`}
            dot={{ fill: colors.chart, strokeWidth: 0, r: 3 }}
            activeDot={{ r: 5, strokeWidth: 0, fill: colors.chart }}
          />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  return (
    <div className="my-4 rounded-2xl glass-card p-4 transition-all duration-300 hover:glow-indigo">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold gradient-text flex items-center gap-2">
          <span className="text-lg">📈</span>
          Average Package Trend (LPA)
        </h3>
      </div>

      {/* Toggle Buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {COLLEGES_CONFIG.map(({ key, name, color }) => (
          <Button
            key={key}
            variant="outline"
            size="sm"
            onClick={() => toggleLine(key)}
            className={`text-xs transition-all duration-200 ${
              visibleLines[key]
                ? "border-app-border text-app-text hover:glow-indigo"
                : "border-app-border/50 text-app-text-muted opacity-50"
            }`}
            style={{
              borderLeftColor: color,
              borderLeftWidth: "3px",
            }}
            aria-label={`${visibleLines[key] ? "Hide" : "Show"} ${name} data`}
            aria-pressed={visibleLines[key]}
          >
            {name}
          </Button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              {COLLEGES_CONFIG.map(({ key, color }) => (
                <linearGradient key={key} id={`line-gradient-${key}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={color} stopOpacity={0.8} />
                  <stop offset="100%" stopColor={color} stopOpacity={1} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--app-border)" strokeOpacity={0.5} />
            <XAxis
              dataKey="year"
              stroke="var(--app-border)"
              tick={{ fill: "var(--app-text-muted)", fontSize: 12 }}
              axisLine={false}
            />
            <YAxis
              stroke="var(--app-border)"
              tick={{ fill: "var(--app-text-muted)", fontSize: 12 }}
              tickFormatter={(value) => `₹${value}`}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            {COLLEGES_CONFIG.map(({ key, name, color }) =>
              visibleLines[key] ? (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={name}
                  stroke={color}
                  strokeWidth={2.5}
                  dot={{ fill: color, strokeWidth: 2, stroke: "var(--app-bg)", r: 4 }}
                  activeDot={{ r: 7, strokeWidth: 2, stroke: "var(--app-bg)", fill: color }}
                  animationDuration={800}
                  animationEasing="ease-out"
                />
              ) : null
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
