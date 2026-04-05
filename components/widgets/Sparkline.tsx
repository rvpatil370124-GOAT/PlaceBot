"use client"

interface SparklineProps {
  data: number[]
  /** Optional year labels for each data point (e.g. ["2023", "2024", "2025"]) */
  years?: string[]
  /** Override line color. If omitted, auto-detects trend: green=up, amber=flat, red=down */
  color?: string
  width?: number
  height?: number
}

/** Determine trend color based on first vs last data point */
function getTrendColor(data: number[]): string {
  if (data.length < 2) return "#6366F1" // indigo fallback
  const first = data[0]
  const last = data[data.length - 1]
  const change = ((last - first) / first) * 100
  if (change > 2) return "#10B981"   // emerald-500 (growing)
  if (change < -2) return "#EF4444"  // red-500 (declining)
  return "#F59E0B"                    // amber-500 (flat)
}

export function Sparkline({ data, years, color, width = 80, height = 24 }: SparklineProps) {
  if (data.length < 2) return null

  const resolvedColor = color ?? getTrendColor(data)

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  // Pad y-axis slightly for visual breathing room
  const padding = 3

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width
    const y = padding + (height - 2 * padding) - ((value - min) / range) * (height - 2 * padding)
    return { x, y, value }
  })

  const pathD = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ")

  const areaD = `${pathD} L ${width} ${height} L 0 ${height} Z`

  // Unique ID for gradient (avoid collision if multiple sparklines)
  const gradientId = `sparkline-grad-${resolvedColor.replace("#", "")}-${data.join("-").replace(/\./g, "")}`

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={resolvedColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor={resolvedColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Area fill */}
      <path d={areaD} fill={`url(#${gradientId})`} />

      {/* Line */}
      <path
        d={pathD}
        fill="none"
        stroke={resolvedColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Data point dots with hover tooltips */}
      {points.map((point, i) => {
        const yearLabel = years?.[i] ?? `Point ${i + 1}`
        const tooltipText = `${yearLabel}: ₹${point.value} LPA`
        return (
          <circle
            key={i}
            cx={point.x}
            cy={point.y}
            r={i === points.length - 1 ? 3.5 : 2.5}
            fill={i === points.length - 1 ? resolvedColor : "transparent"}
            stroke={resolvedColor}
            strokeWidth={i === points.length - 1 ? 0 : 1.5}
            className={`transition-all duration-200 ${
              i < points.length - 1
                ? "hover:fill-current opacity-0 hover:opacity-100"
                : ""
            }`}
            style={i < points.length - 1 ? { fill: resolvedColor } : undefined}
          >
            <title>{tooltipText}</title>
          </circle>
        )
      })}
    </svg>
  )
}
