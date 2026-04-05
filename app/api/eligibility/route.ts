import { supabase } from '@/lib/supabase'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const percentile = parseFloat(searchParams.get('percentile') || '0')
    const categoryCode = searchParams.get('categoryCode') || 'GOPENH'
    const showAllRounds = searchParams.get('allRounds') === 'true'

    if (percentile < 0 || percentile > 100) {
      return Response.json({ error: 'Invalid percentile' }, { status: 400 })
    }

    // Build query
    let query = supabase
      .from('admission_cutoffs')
      .select(`
        id,
        college_name,
        branch_name,
        category_code,
        round_number,
        mhtcet_cutoff_percentile,
        academic_year,
        demand_index,
        available_seats
      `)
      .eq('academic_year', 2025)
      .eq('category_code', categoryCode)
      .lte('mhtcet_cutoff_percentile', percentile)
      .order('mhtcet_cutoff_percentile', { ascending: false })

    // If not showing all rounds, only show Round 1
    if (!showAllRounds) {
      query = query.eq('round_number', 1)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase eligibility error:', error)
      // If the table doesn't exist yet, return empty data gracefully
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        return Response.json({
          data: [],
          summary: { branches: 0, colleges: 0 },
          notice: 'Admission cutoffs table is not yet available.',
        })
      }
      throw error
    }

    const rows = data || []

    // Compute summary (unique branches and colleges from Round 1 results)
    const round1Rows = rows.filter((r: any) => r.round_number === 1)
    const uniqueBranches = new Set(round1Rows.map((r: any) => r.branch_name))
    const uniqueColleges = new Set(round1Rows.map((r: any) => r.college_name))

    return Response.json({
      data: rows,
      summary: {
        branches: uniqueBranches.size,
        colleges: uniqueColleges.size,
      },
    })
  } catch (err) {
    console.error('Eligibility API error:', err)
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
