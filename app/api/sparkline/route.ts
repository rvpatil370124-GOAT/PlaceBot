import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

// DTE codes for the 3 colleges
const DTE_MAP: Record<string, string> = {
  "KK Wagh": "EN6164",
  "KBTCOE": "EN6091",
  "MET-BKC": "EN6231",
}

const COLLEGE_FROM_DTE: Record<string, string> = Object.fromEntries(
  Object.entries(DTE_MAP).map(([k, v]) => [v, k])
)

export async function GET() {
  try {
    const dteCodes = Object.values(DTE_MAP)

    const { data, error } = await supabase
      .from("placement_stats")
      .select("dte_code, academic_year, avg_package_lpa")
      .in("dte_code", dteCodes)
      .order("academic_year", { ascending: true })

    if (error) throw error

    // Group by college → array of { year, avgLpa }
    const grouped: Record<string, { year: string; avgLpa: number }[]> = {}

    if (data && data.length > 0) {
      for (const row of data) {
        const college = COLLEGE_FROM_DTE[row.dte_code]
        if (!college) continue
        if (!grouped[college]) grouped[college] = []
        grouped[college].push({
          year: row.academic_year,
          avgLpa: Number(row.avg_package_lpa),
        })
      }

      // Average per year if there are multiple departments
      const result: Record<string, { year: string; avgLpa: number }[]> = {}
      for (const [college, rows] of Object.entries(grouped)) {
        const yearMap: Record<string, number[]> = {}
        for (const r of rows) {
          if (!yearMap[r.year]) yearMap[r.year] = []
          yearMap[r.year].push(r.avgLpa)
        }
        result[college] = Object.entries(yearMap)
          .map(([year, vals]) => ({
            year,
            avgLpa: Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)),
          }))
          .sort((a, b) => a.year.localeCompare(b.year))
      }

      return NextResponse.json({ data: result })
    }

    // Return empty if no data
    return NextResponse.json({ data: {} })
  } catch (err) {
    console.error("Sparkline API error:", err)
    return NextResponse.json({ data: {} })
  }
}
