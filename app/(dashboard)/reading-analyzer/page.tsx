'use client'

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { articleAnalyze } from '@/actions/ai'
import { createVocabulary } from '@/actions/vocabulary'
import { createIdiom } from '@/actions/idioms'
import { createPhrasalVerb } from '@/actions/phrasal-verbs'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { LoadingSpinner } from '@/components/ui/loading'
import {
  Globe,
  FileText,
  BookOpen,
  Languages,
  MessageSquare,
  AlertTriangle,
  Save,
  Sparkles,
  Loader2,
} from 'lucide-react'

interface VocabularyItem {
  word: string
  meaning: string
  banglaMeaning: string
}

interface IdiomItem {
  idiom: string
  meaning: string
  banglaMeaning: string
  example: string
}

interface PhrasalVerbItem {
  phrasalVerb: string
  meaning: string
  banglaMeaning: string
  example: string
}

interface DifficultSentenceItem {
  sentence: string
  explanation: string
  banglaTranslation: string
}

interface GrammarPatternItem {
  pattern: string
  example: string
  explanation: string
}

interface AnalysisResult {
  summary: string
  vocabulary: VocabularyItem[]
  idioms: IdiomItem[]
  phrasalVerbs: PhrasalVerbItem[]
  difficultSentences: DifficultSentenceItem[]
  grammarPatterns: GrammarPatternItem[]
}

function extractTextFromHTML(html: string): string {
  const text = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[^;]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.slice(0, 8000)
}

export default function ReadingAnalyzerPage() {
  const [url, setUrl] = useState('')
  const [articleText, setArticleText] = useState('')
  const [mode, setMode] = useState<'url' | 'text'>('url')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [savingKey, setSavingKey] = useState<string | null>(null)

  const handleAnalyze = async () => {
    setLoading(true)
    setError(null)

    try {
      let content = articleText.trim()

      if (mode === 'url') {
        const trimmedUrl = url.trim()
        if (!trimmedUrl) {
          throw new Error('Please enter a URL')
        }

        try {
          const response = await fetch(trimmedUrl)
          if (!response.ok) {
            throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`)
          }
          const html = await response.text()
          content = extractTextFromHTML(html)
          if (!content) {
            throw new Error('Could not extract text from the page')
          }
        } catch {
          setMode('text')
          setLoading(false)
          toast.error('Could not fetch the URL directly. Paste the article text below instead.')
          return
        }
      }

      if (!content) {
        throw new Error('No article content to analyze')
      }

      const response = await articleAnalyze(content, url.trim())
      const parsed: AnalysisResult = JSON.parse(response)
      setResults(parsed)
      toast.success('Article analyzed successfully!')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Analysis failed'
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveVocabulary = async (item: VocabularyItem) => {
    const key = `vocab-${item.word}`
    setSavingKey(key)
    try {
      const fd = new FormData()
      fd.set('word', item.word)
      fd.set('meaning_english', item.meaning)
      fd.set('meaning_bangla', item.banglaMeaning)
      await createVocabulary(fd)
      toast.success(`"${item.word}" saved to vocabulary!`)
    } catch {
      toast.error('Failed to save vocabulary')
    } finally {
      setSavingKey(null)
    }
  }

  const handleSaveIdiom = async (item: IdiomItem) => {
    const key = `idiom-${item.idiom}`
    setSavingKey(key)
    try {
      const fd = new FormData()
      fd.set('idiom', item.idiom)
      fd.set('meaning', item.meaning)
      fd.set('bangla_meaning', item.banglaMeaning)
      fd.set('example', item.example)
      await createIdiom(fd)
      toast.success(`"${item.idiom}" saved to idioms!`)
    } catch {
      toast.error('Failed to save idiom')
    } finally {
      setSavingKey(null)
    }
  }

  const handleSavePhrasalVerb = async (item: PhrasalVerbItem) => {
    const key = `pv-${item.phrasalVerb}`
    setSavingKey(key)
    try {
      const fd = new FormData()
      fd.set('phrasal_verb', item.phrasalVerb)
      fd.set('meaning', item.meaning)
      fd.set('bangla_meaning', item.banglaMeaning)
      fd.set('example', item.example)
      await createPhrasalVerb(fd)
      toast.success(`"${item.phrasalVerb}" saved to phrasal verbs!`)
    } catch {
      toast.error('Failed to save phrasal verb')
    } finally {
      setSavingKey(null)
    }
  }

  const isSaving = (key: string) => savingKey === key

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reading Analyzer</h1>
        <p className="text-gray-500 mt-1">
          Analyze articles to improve your English reading skills
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4">
          {mode === 'url' ? (
            <>
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    placeholder="Enter article URL..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
                <Button onClick={handleAnalyze} loading={loading}>
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                  Fetch & Analyze
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setMode('text')}
                className="text-sm text-blue-600 hover:underline"
              >
                Or paste article text instead
              </button>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Article Text
                </label>
                <textarea
                  placeholder="Paste the article text here..."
                  value={articleText}
                  onChange={(e) => setArticleText(e.target.value)}
                  rows={10}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                />
              </div>
              <div className="flex gap-3">
                <Button onClick={handleAnalyze} loading={loading}>
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Analyze Text
                </Button>
                <Button variant="ghost" onClick={() => setMode('url')}>
                  Use URL instead
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 p-4 rounded-lg">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {loading && <LoadingSpinner />}

      {results && !loading && (
        <div className="space-y-6">
          <section>
            <Card>
              <CardContent>
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Summary</h2>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{results.summary}</p>
              </CardContent>
            </Card>
          </section>

          {results.vocabulary.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-5 h-5 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Important Vocabulary
                </h2>
                <Badge variant="info">{results.vocabulary.length}</Badge>
              </div>
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="text-left px-6 py-3 font-medium text-gray-500">Word</th>
                          <th className="text-left px-6 py-3 font-medium text-gray-500">Meaning</th>
                          <th className="text-left px-6 py-3 font-medium text-gray-500">Bangla</th>
                          <th className="px-6 py-3 w-24" />
                        </tr>
                      </thead>
                      <tbody>
                        {results.vocabulary.map((item) => (
                          <tr key={item.word} className="border-b border-gray-50 last:border-0">
                            <td className="px-6 py-3 font-medium text-gray-900">{item.word}</td>
                            <td className="px-6 py-3 text-gray-600">{item.meaning}</td>
                            <td className="px-6 py-3 text-gray-600">{item.banglaMeaning}</td>
                            <td className="px-6 py-3">
                              <Button
                                size="sm"
                                variant="ghost"
                                loading={isSaving(`vocab-${item.word}`)}
                                onClick={() => handleSaveVocabulary(item)}
                              >
                                <Save className="w-3.5 h-3.5" />
                                Save
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {results.idioms.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Languages className="w-5 h-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-gray-900">Idioms</h2>
                <Badge variant="info">{results.idioms.length}</Badge>
              </div>
              <div className="grid gap-3">
                {results.idioms.map((item) => (
                  <Card key={item.idiom}>
                    <CardContent>
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 flex-1 min-w-0">
                          <p className="font-medium text-gray-900">{item.idiom}</p>
                          <p className="text-sm text-gray-600">{item.meaning}</p>
                          <p className="text-sm text-gray-500">{item.banglaMeaning}</p>
                          {item.example && (
                            <p className="text-sm text-gray-400 italic">
                              &ldquo;{item.example}&rdquo;
                            </p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="shrink-0"
                          loading={isSaving(`idiom-${item.idiom}`)}
                          onClick={() => handleSaveIdiom(item)}
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {results.phrasalVerbs.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-5 h-5 text-orange-600" />
                <h2 className="text-lg font-semibold text-gray-900">Phrasal Verbs</h2>
                <Badge variant="info">{results.phrasalVerbs.length}</Badge>
              </div>
              <div className="grid gap-3">
                {results.phrasalVerbs.map((item) => (
                  <Card key={item.phrasalVerb}>
                    <CardContent>
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 flex-1 min-w-0">
                          <p className="font-medium text-gray-900">{item.phrasalVerb}</p>
                          <p className="text-sm text-gray-600">{item.meaning}</p>
                          <p className="text-sm text-gray-500">{item.banglaMeaning}</p>
                          {item.example && (
                            <p className="text-sm text-gray-400 italic">
                              &ldquo;{item.example}&rdquo;
                            </p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="shrink-0"
                          loading={isSaving(`pv-${item.phrasalVerb}`)}
                          onClick={() => handleSavePhrasalVerb(item)}
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {results.difficultSentences.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h2 className="text-lg font-semibold text-gray-900">Difficult Sentences</h2>
                <Badge variant="warning">{results.difficultSentences.length}</Badge>
              </div>
              <div className="grid gap-3">
                {results.difficultSentences.map((item, i) => (
                  <Card key={i}>
                    <CardContent>
                      <p className="text-sm font-medium text-gray-900 mb-2">{item.sentence}</p>
                      <p className="text-sm text-gray-600">{item.explanation}</p>
                      {item.banglaTranslation && (
                        <p className="text-sm text-gray-400 mt-2">{item.banglaTranslation}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {results.grammarPatterns.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-rose-600" />
                <h2 className="text-lg font-semibold text-gray-900">Grammar Patterns</h2>
                <Badge variant="info">{results.grammarPatterns.length}</Badge>
              </div>
              <div className="grid gap-3">
                {results.grammarPatterns.map((item, i) => (
                  <Card key={i}>
                    <CardContent>
                      <p className="font-medium text-gray-900 mb-1">{item.pattern}</p>
                      <p className="text-sm text-gray-500 italic mb-1">
                        &ldquo;{item.example}&rdquo;
                      </p>
                      <p className="text-sm text-gray-600">{item.explanation}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {!results && !loading && !error && (
        <EmptyState
          icon={<FileText className="w-16 h-16" />}
          title="No analysis yet"
          description="Enter a URL or paste an article to get started"
        />
      )}
    </div>
  )
}
