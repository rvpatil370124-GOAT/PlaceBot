import { supabase } from '@/lib/supabase'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const year = parseInt(searchParams.get('year') || '2025', 10)
    const categoryCode = searchParams.get('categoryCode') || 'GOPENH'

    const { data, error } = await supabase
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
      .eq('academic_year', year)
      .eq('round_number', 1)
      .eq('category_code', categoryCode)
      .order('branch_name', { ascending: true })

    if (error) {
      console.error('Supabase demand error:', error)
      // Graceful handling if table doesn't exist
      if (error.code === '42P01' || error.message?.includes('does not exist')) {
        return Response.json({
          data: [],
          branches: [],
          colleges: [],
          notice: 'Admission cutoffs table is not yet available.',
        })
      }
      throw error
    }

    const rows = data || []

    // Extract unique branches and colleges for the grid axes
    const branches = [...new Set(rows.map((r: any) => r.branch_name))].sort()
    const colleges = [...new Set(rows.map((r: any) => r.college_name))].sort()

    return Response.json({
      data: rows,
      branches,
      colleges,
    })
  } catch (err) {
    console.error('Demand API error:', err)
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: msg }, { status: 500 })
  }
}
