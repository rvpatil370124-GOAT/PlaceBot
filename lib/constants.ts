export const COLLEGE_COLORS = {
  "KK Wagh": {
    border: "border-l-indigo-500",
    bg: "bg-indigo-500/10 dark:bg-indigo-500/10",
    text: "text-indigo-600 dark:text-indigo-400",
    chart: "#4F46E5",
  },
  "KBTCOE": {
    border: "border-l-emerald-500",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    chart: "#059669",
  },
  "MET-BKC": {
    border: "border-l-amber-500",
    bg: "bg-amber-500/10 dark:bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
    chart: "#D97706",
  },
} as const

export const QUICK_QUERIES = [
  "Compare cutoffs across all 3 colleges — 2025",
  "Best CE/IT branch placement packages 2023–2025",
  "OBC Maharashtra cutoffs, Round 1 vs Round 3",
  "Total 4-year tuition fee — KK Wagh vs MET-BKC",
  "Which branch has Very High demand at KK Wagh?",
  "Top recruiters visiting KBTCOE in 2025",
] as const

export const COLLEGES = ["KK Wagh", "KBTCOE", "MET-BKC"] as const

export type CollegeName = (typeof COLLEGES)[number]

export interface ComparisonRow {
  college: CollegeName
  department: string
  placedPct: number
  avgPackage: number
  highestPackage: number
  year: number
}

export interface TrendData {
  year: number
  kkwagh: number
  kbtcoe: number
  metbkc: number
}

export const MOCK_COMPARISON: ComparisonRow[] = [
  { college: "KK Wagh", department: "Computer Engineering", placedPct: 86.7, avgPackage: 8.98, highestPackage: 42, year: 2025 },
  { college: "KBTCOE", department: "Computer Engineering", placedPct: 82, avgPackage: 6.8, highestPackage: 36, year: 2025 },
  { college: "MET-BKC", department: "Computer Engineering", placedPct: 78, avgPackage: 6.2, highestPackage: 28, year: 2025 },
]

export const MOCK_TREND: TrendData[] = [
  { year: 2023, kkwagh: 6.1, kbtcoe: 5.7, metbkc: 5.0 },
  { year: 2024, kkwagh: 7.2, kbtcoe: 6.5, metbkc: 5.8 },
  { year: 2025, kkwagh: 8.98, kbtcoe: 6.8, metbkc: 6.2 },
]

export const FOLLOW_UP_SUGGESTIONS = [
  "Show as chart",
  "Export this comparison",
  "Compare another year",
]

export const DEPARTMENTS = ["All", "CSE", "IT", "Mech", "Civil"] as const
export type Department = (typeof DEPARTMENTS)[number]

export const YEARS = [2025, 2024, 2023] as const
export type Year = (typeof YEARS)[number]

export interface FilterState {
  department: Department
  year: Year
}

export const TICKER_PLACEMENTS = [
  { college: "KK Wagh", count: 12, company: "Winjit", package: 7 },
  { college: "MET-BKC", count: 5, company: "TCS", package: 4.5 },
  { college: "KBTCOE", count: 8, company: "Infosys", package: 5.2 },
  { college: "KK Wagh", count: 3, company: "Microsoft", package: 42 },
  { college: "KBTCOE", count: 10, company: "Cognizant", package: 4.2 },
  { college: "MET-BKC", count: 4, company: "Capgemini", package: 5.5 },
  { college: "KK Wagh", count: 15, company: "Persistent Systems", package: 6.5 },
  { college: "KBTCOE", count: 7, company: "LTIMindtree", package: 5.8 },
] as const

export const SPARKLINE_DATA: Record<CollegeName, number[]> = {
  "KK Wagh": [6.1, 7.2, 8.98],
  "KBTCOE": [5.7, 6.5, 6.8],
  "MET-BKC": [5.0, 5.8, 6.2],
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
