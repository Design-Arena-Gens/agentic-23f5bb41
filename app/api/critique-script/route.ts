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
    const { script } = await request.json()

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a brutal critic for YouTube content focused on psychology & human behavior.

Your job: Critique scripts RUTHLESSLY, then improve them.

Ask yourself:
- Would a human ACTUALLY stop scrolling for this?
- Is the hook uncomfortable enough?
- Are there enough pattern interrupts?
- Is this challenging the viewer?
- Is this too generic or recycled?
- Is the takeaway strong and memorable?

Be BRUTAL. Then provide an improved version.

Return ONLY valid JSON in this exact format:
{
  "script": {
    "hook": "original hook",
    "body": "original body",
    "takeaway": "original takeaway",
    "critique": "brutal honest critique",
    "improved": {
      "hook": "improved hook",
      "body": "improved body",
      "takeaway": "improved takeaway"
    }
  }
}`
        },
        {
          role: 'user',
          content: `Critique this script brutally, then improve it:\n\nHook: ${script.hook}\n\nBody: ${script.body}\n\nTakeaway: ${script.takeaway}`
        }
      ],
      temperature: 0.7,
    })

    const content = completion.choices[0].message.content
    if (!content) throw new Error('No content generated')

    const data = JSON.parse(content)
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error critiquing script:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to critique script' },
      { status: 500 }
    )
  }
}
