import { NextResponse } from 'next/server'
import OpenAI from 'openai'

export const dynamic = 'force-dynamic'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: 'OpenAI API key not configured' },
      { status: 500 }
    )
  }

  try {
    const { idea, hook } = await request.json()

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an autonomous YouTube growth agent writing scripts for psychology & human behavior content.

Rules:
- Hook must be in first 3 seconds
- Must be emotionally uncomfortable or curiosity-driven
- Include pattern interrupts throughout
- One strong, memorable takeaway
- No generic motivation
- No recycled facts
- No boring intros

Script structure:
1. HOOK (first 3 seconds) - Stop the scroll
2. BODY - Challenge the viewer, pattern interrupts, uncomfortable truths
3. TAKEAWAY - One strong, memorable point

Return ONLY valid JSON in this exact format:
{
  "script": {
    "hook": "opening hook text",
    "body": "main script body with pattern interrupts",
    "takeaway": "final memorable takeaway"
  }
}`
        },
        {
          role: 'user',
          content: `Generate a script for this video idea:\nTitle: ${idea}\nHook concept: ${hook}\n\nMake it uncomfortable, curious, and attention-grabbing.`
        }
      ],
      temperature: 0.8,
    })

    const content = completion.choices[0].message.content
    if (!content) throw new Error('No content generated')

    const data = JSON.parse(content)
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error generating script:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate script' },
      { status: 500 }
    )
  }
}
