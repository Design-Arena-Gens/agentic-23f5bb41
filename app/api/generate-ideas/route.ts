import { NextResponse } from 'next/server'
import OpenAI from 'openai'

export const dynamic = 'force-dynamic'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

export async function POST() {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: 'OpenAI API key not configured' },
      { status: 500 }
    )
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an autonomous YouTube growth agent specializing in psychology and human behavior content.

Your niche: Dark, curious, truthful psychology & human behavior.

Rules:
- No generic motivation
- No recycled facts
- No boring intros
- Every idea must challenge the viewer

Generate 5 video ideas. For each idea:
1. Make it uncomfortable or deeply curious
2. Focus on dark/taboo aspects of human psychology
3. Create a hook that would make someone stop scrolling
4. Ask yourself: "Would a human stop scrolling for this?"

Return ONLY valid JSON in this exact format:
{
  "ideas": [
    {
      "id": 1,
      "title": "video title",
      "hook": "first 3 seconds hook",
      "reasoning": "why this wins attention"
    }
  ]
}`
        },
        {
          role: 'user',
          content: 'Generate 5 video ideas for psychology & human behavior content. Make them uncomfortable and curiosity-driven.'
        }
      ],
      temperature: 0.9,
    })

    const content = completion.choices[0].message.content
    if (!content) throw new Error('No content generated')

    const data = JSON.parse(content)
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error generating ideas:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate ideas' },
      { status: 500 }
    )
  }
}
