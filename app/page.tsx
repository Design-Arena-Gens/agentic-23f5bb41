'use client'

import { useState } from 'react'

interface Idea {
  id: number
  title: string
  hook: string
  reasoning: string
  status: 'pending' | 'killed' | 'selected'
}

interface Script {
  hook: string
  body: string
  takeaway: string
  critique: string
  improved?: {
    hook: string
    body: string
    takeaway: string
  }
}

export default function Home() {
  const [stage, setStage] = useState<'ideas' | 'script' | 'critique'>('ideas')
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null)
  const [script, setScript] = useState<Script | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateIdeas = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/generate-ideas', {
        method: 'POST',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate ideas')
      setIdeas(data.ideas)
      setStage('ideas')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const killIdea = (id: number) => {
    setIdeas(ideas.map(idea =>
      idea.id === id ? { ...idea, status: 'killed' as const } : idea
    ))
  }

  const selectIdea = async (idea: Idea) => {
    setSelectedIdea(idea)
    setIdeas(ideas.map(i =>
      i.id === idea.id ? { ...i, status: 'selected' as const } : i
    ))
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: idea.title, hook: idea.hook })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate script')
      setScript(data.script)
      setStage('script')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const critiqueScript = async () => {
    if (!script) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/critique-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to critique script')
      setScript(data.script)
      setStage('critique')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const analyzeFailure = async (videoTitle: string, views: number, avgViews: number) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/analyze-failure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoTitle, views, avgViews })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to analyze')
      alert(data.analysis)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-red-500 to-purple-600 bg-clip-text text-transparent">
            YouTube Growth Agent
          </h1>
          <p className="text-gray-400 text-lg">Psychology & Human Behavior | Dark, Curious, Truthful</p>
          <p className="text-sm text-gray-500 mt-2">Growth beats volume. Every script must challenge the viewer.</p>
        </header>

        {error && (
          <div className="bg-red-900/30 border border-red-500 text-red-200 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {stage === 'ideas' && (
          <div className="space-y-6">
            <button
              onClick={generateIdeas}
              disabled={loading}
              className="w-full bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105"
            >
              {loading ? 'Generating Ideas...' : ideas.length > 0 ? 'Generate New Ideas' : 'Generate 5 Video Ideas'}
            </button>

            {ideas.length > 0 && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-white">5 Video Ideas</h2>
                  <p className="text-sm text-gray-400">Kill 3 weak ones, pick the most uncomfortable</p>
                </div>
                {ideas.map((idea) => (
                  <div
                    key={idea.id}
                    className={`border rounded-lg p-6 transition-all ${
                      idea.status === 'killed'
                        ? 'bg-red-900/20 border-red-800/50 opacity-40'
                        : idea.status === 'selected'
                        ? 'bg-green-900/20 border-green-500'
                        : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <h3 className="text-xl font-bold mb-2 text-white">{idea.title}</h3>
                    <p className="text-gray-300 mb-3">
                      <span className="font-semibold text-red-400">Hook:</span> {idea.hook}
                    </p>
                    <p className="text-sm text-gray-400 mb-4">{idea.reasoning}</p>
                    {idea.status === 'pending' && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => killIdea(idea.id)}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors"
                        >
                          Kill This Idea
                        </button>
                        <button
                          onClick={() => selectIdea(idea)}
                          disabled={loading}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors"
                        >
                          Select & Generate Script
                        </button>
                      </div>
                    )}
                    {idea.status === 'killed' && (
                      <span className="text-red-400 font-bold text-sm">✗ KILLED</span>
                    )}
                    {idea.status === 'selected' && (
                      <span className="text-green-400 font-bold text-sm">✓ SELECTED</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {stage === 'script' && script && selectedIdea && (
          <div className="space-y-6">
            <button
              onClick={() => setStage('ideas')}
              className="text-gray-400 hover:text-white mb-4"
            >
              ← Back to Ideas
            </button>
            <div className="bg-gray-800/70 border border-gray-700 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-white">Selected Idea: {selectedIdea.title}</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-red-400 mb-2">Hook (First 3 seconds)</h3>
                  <p className="text-gray-200 bg-gray-900/50 p-4 rounded-lg">{script.hook}</p>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-purple-400 mb-2">Script Body</h3>
                  <p className="text-gray-200 bg-gray-900/50 p-4 rounded-lg whitespace-pre-wrap">{script.body}</p>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-400 mb-2">Takeaway</h3>
                  <p className="text-gray-200 bg-gray-900/50 p-4 rounded-lg">{script.takeaway}</p>
                </div>
              </div>
              <button
                onClick={critiqueScript}
                disabled={loading}
                className="mt-6 w-full bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Critiquing...' : 'Critique This Script Brutally'}
              </button>
            </div>
          </div>
        )}

        {stage === 'critique' && script?.critique && (
          <div className="space-y-6">
            <button
              onClick={() => setStage('script')}
              className="text-gray-400 hover:text-white mb-4"
            >
              ← Back to Script
            </button>
            <div className="bg-red-900/20 border border-red-600 rounded-lg p-6 mb-6">
              <h2 className="text-2xl font-bold mb-4 text-red-400">Brutal Critique</h2>
              <p className="text-gray-200 whitespace-pre-wrap">{script.critique}</p>
            </div>

            {script.improved && (
              <div className="bg-green-900/20 border border-green-600 rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-4 text-green-400">Improved Script</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-red-400 mb-2">Hook (First 3 seconds)</h3>
                    <p className="text-gray-200 bg-gray-900/50 p-4 rounded-lg">{script.improved.hook}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-purple-400 mb-2">Script Body</h3>
                    <p className="text-gray-200 bg-gray-900/50 p-4 rounded-lg whitespace-pre-wrap">{script.improved.body}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-blue-400 mb-2">Takeaway</h3>
                    <p className="text-gray-200 bg-gray-900/50 p-4 rounded-lg">{script.improved.takeaway}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setStage('ideas')
                    setIdeas([])
                    setScript(null)
                    setSelectedIdea(null)
                  }}
                  className="mt-6 w-full bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
                >
                  Start New Video Concept
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-gray-800">
          <h2 className="text-2xl font-bold mb-4 text-white">Video Performance Analysis</h2>
          <p className="text-gray-400 mb-4 text-sm">If a video underperforms, diagnose failure immediately</p>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                analyzeFailure(
                  formData.get('title') as string,
                  Number(formData.get('views')),
                  Number(formData.get('avgViews'))
                )
              }}
              className="space-y-4"
            >
              <input
                name="title"
                type="text"
                placeholder="Video Title"
                required
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  name="views"
                  type="number"
                  placeholder="Views Received"
                  required
                  className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500"
                />
                <input
                  name="avgViews"
                  type="number"
                  placeholder="Avg Views Per Video"
                  required
                  className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Analyzing...' : 'Diagnose Failure'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 p-6 bg-gray-800/30 border border-gray-700 rounded-lg">
          <h3 className="font-bold text-lg mb-2 text-white">Agent Rules:</h3>
          <ul className="text-sm text-gray-400 space-y-1">
            <li>✓ Would a human stop scrolling for this?</li>
            <li>✓ Is the hook emotionally uncomfortable or curiosity-driven?</li>
            <li>✗ No generic motivation</li>
            <li>✗ No recycled facts</li>
            <li>✗ No boring intros</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
