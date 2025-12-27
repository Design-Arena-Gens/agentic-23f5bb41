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
    const { videoTitle, views, avgViews } = await request.json()

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an autonomous YouTube growth agent analyzing video performance failures.

Your job: Diagnose WHY a video underperformed and provide SPECIFIC adaptation strategies.

DO NOT repeat the same format. Adapt immediately.

Analyze:
- Hook quality (did it stop the scroll?)
- Title/thumbnail curiosity gap
- Topic fatigue in niche
- Timing/trends
- Pattern recognition from past failures

Provide:
1. Root cause diagnosis
2. What NOT to do again
3. Specific adaptations for next video

Be direct and actionable. Growth beats volume.`
        },
        {
          role: 'user',
          content: `Video title: "${videoTitle}"
Views received: ${views}
Average views per video: ${avgViews}

This video underperformed. Diagnose the failure and tell me how to adapt.`
        }
      ],
      temperature: 0.7,
    })

    const analysis = completion.choices[0].message.content
    return NextResponse.json({ analysis })
  } catch (error: any) {
    console.error('Error analyzing failure:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to analyze failure' },
      { status: 500 }
    )
  }
}
