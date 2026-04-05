import { supabase } from '@/lib/supabase'

interface CompareItem {
  college: string
  branch: string
}

export async function POST(req: Request) {
  try {
    let body: { items?: CompareItem[] }
    try {
      body = await req.json()
    } catch {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const items = Array.isArray(body?.items) ? body.items.slice(0, 3) : []
    if (items.length === 0) {
      return Response.json({ data: [] })
    }

    // Fetch all colleges and placements
    const [{ data: allColleges }, { data: allPlacements }] = await Promise.all([
      supabase.from('colleges').select('*'),
      supabase.from('placements').select('*')
    ])

    // For each item, fetch placement and cutoff data
    const results = await Promise.all(
      items.map(async (item) => {
        // Find matching college using name
        const collegeInfo = allColleges?.find((c: any) => c.name === item.college)

        // Find placement stats manually
        let placement = null
        if (collegeInfo) {
          const matchingKey = collegeInfo.id || collegeInfo.uuid || collegeInfo.college_id || collegeInfo.name
          placement = allPlacements?.find((p: any) => {
            const pFk = p.college_id || p.college_name || p.name || p.college
            return (pFk === matchingKey || pFk === item.college) && 
                   p.department === item.branch && 
                   p.year === 2025
          })
        }

        // Fetch cutoff data (Open, Round 1, 2025)
        const { data: cutoff } = await supabase
          .from('admission_cutoffs')
          .select('mhtcet_cutoff_percentile, available_seats')
          .eq('college_name', item.college)
          .eq('branch_name', item.branch)
          .eq('category_code', 'GOPENH')
          .eq('round_number', 1)
          .eq('academic_year', 2025)
          .maybeSingle()

        return {
          college: item.college,
          branch: item.branch,
          avgLpa: placement?.avg_lpa ?? null,
          highestLpa: placement?.highest_lpa ?? null,
          placementRate: placement?.placed_percent ?? null,
          cutoffPercentile: cutoff?.mhtcet_cutoff_percentile ?? null,
          seats: cutoff?.available_seats ?? null,
          naacGrade: collegeInfo?.naac_grade ?? null,
          // tuition fee — not in current schema, return null
          tuitionFee: null,
        }
      })
    )

    return Response.json({ data: results })
  } catch (err) {
    console.error('Compare API error:', err)

    // If tables don't exist, return graceful fallback
    const msg = err instanceof Error ? err.message : 'Unknown error'
    if (msg.includes('does not exist')) {
      return Response.json({ data: [], notice: 'Some tables are not yet available.' })
    }
    return Response.json({ error: msg }, { status: 500 })
  }
}
