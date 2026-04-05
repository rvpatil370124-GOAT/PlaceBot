import Groq from 'groq-sdk'
import { supabase } from '@/lib/supabase'

type IncomingMsg = { role?: string; content?: unknown }

function toText(content: unknown): string {
  return typeof content === 'string' ? content : ''
}

export async function POST(req: Request) {
  if (!process.env.GROQ_API_KEY) {
    return new Response(JSON.stringify({ error: 'Missing Groq Key' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    let body: { messages?: unknown; categoryCode?: string }
    try {
      body = await req.json()
    } catch {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const rawMessages = Array.isArray(body?.messages) ? body.messages : []
    const categoryCode = typeof body?.categoryCode === 'string' ? body.categoryCode : ''
    const lastMessage = rawMessages?.at(-1) as IncomingMsg | undefined
    const userQuestion =
      typeof lastMessage?.content === 'string' ? lastMessage.content : ''

    if (!userQuestion.trim()) {
      return Response.json(
        { error: 'Missing or invalid user message (expected content on last message)' },
        { status: 400 }
      )
    }

    const { data: collegesData, error: colError } = await supabase
      .from('colleges')
      .select('*')

    if (colError) {
      console.error('Supabase Colleges Error:', colError)
      throw colError
    }

    const collegeMap = new Map()
    collegesData?.forEach((c: any) => {
      const key = c.id || c.uuid || c.college_id || c.name
      collegeMap.set(key, c)
      if (c.name) collegeMap.set(c.name, c)
    })

    const { data: placementData, error: placementError } = await supabase
      .from('placements')
      .select('*')

    if (placementError) {
      console.error('Supabase Placements Error:', placementError)
      throw placementError
    }

    const context = placementData
      ?.map((d: any) => {
        const fk = d.college_id || d.college_name || d.name || d.college
        const matchingCollege = collegeMap.get(fk)
        const collegeName = matchingCollege?.name || fk || 'Unknown College'
        return `${collegeName} (${d.year}) | Dept: ${d.department} | Avg: ${d.avg_lpa} LPA | High: ${d.highest_lpa} LPA | Placed: ${d.placed_percent}%`
      })
      .join('\n')

    // Build category context for the system prompt
    const categoryContext = categoryCode
      ? `\nUSER'S ADMISSION CATEGORY: ${categoryCode}
When answering cutoff-related questions, default to the ${categoryCode} category unless the user explicitly asks about a different category.
The CAP category codes follow this pattern:
- G/L prefix = General/Ladies seats
- OPEN/OBC/SC/ST = caste reservation
- H/O suffix = Home (Maharashtra) / Other state domicile
- EWS = Economically Weaker Section
- PWD prefix = Persons with Disability`
      : ''

    const systemInstruction = `You are the Nashik Engineering Guide AI — an expert on admissions, cutoffs, placements, and fees for Nashik engineering colleges.
Use the following verified data to answer questions about KK Wagh, KBTCOE, and MET-BKC:

VERIFIED DATA:
${context}
${categoryContext}

RULES:
- Always use a Markdown Table for comparisons.
- If a user asks "Which is best?", focus on Average LPA and Placed Percentage.
- Support questions about CAP cutoffs, admission rounds, tuition fees, branch demand, and recruiters.
- If data is missing for a specific query, say "I don't have that specific data yet."
- Be professional, accurate, and helpful to Nashik students.`

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    })

    const formattedMessages: { role: 'system' | 'user' | 'assistant'; content: string }[] = 
      [{ role: 'system', content: systemInstruction }]

    for (const msg of rawMessages) {
      const role = (msg as IncomingMsg)?.role === 'assistant' ? 'assistant' : 'user'
      const text = toText((msg as IncomingMsg)?.content)
      if (text) {
        formattedMessages.push({ role, content: text })
      }
    }

    const completion = await groq.chat.completions.create({
      messages: formattedMessages,
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 1024,
    })

    const responseText = completion.choices[0]?.message?.content || ''

    return new Response(JSON.stringify({ text: responseText }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('CRITICAL API ERROR DETAILS:', err)
    let errorMessage = 'Unknown error'

    if (err && typeof err === 'object') {
      if (err.message) {
        errorMessage = String(err.message)
      } else {
        try {
          errorMessage = JSON.stringify(err)
        } catch (_) {}
      }
    } else if (typeof err === 'string') {
      errorMessage = err
    }

    // specific handling for Groq status codes if present
    if (err?.status === 429) {
      errorMessage = 'Rate limit exceeded for Groq API. Please try again later.'
    } else if (err?.status >= 500) {
      errorMessage = 'Groq API is currently unavailable.'
    }

    console.error('Sending error message to client:', errorMessage)
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

