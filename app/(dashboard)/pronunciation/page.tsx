'use client'

import { useState, useRef, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { sentenceExplain, generateRandomText } from '@/actions/ai'
import { Mic, MicOff, Volume2, CheckCircle2, XCircle, AlertTriangle, Loader2, Sparkles, Shuffle } from 'lucide-react'

type WordStatus = 'correct' | 'wrong' | 'missing' | 'extra'

interface WordResult {
  word: string
  status: WordStatus
}

interface ComparisonResult {
  words: WordResult[]
  accuracy: number
  correctCount: number
  wrongCount: number
  missingCount: number
  extraCount: number
  totalOriginal: number
  totalSpoken: number
}

function compareWords(original: string, spoken: string): ComparisonResult {
  const clean = (s: string) => s.toLowerCase().replace(/[^\w\s'']/g, '').split(/\s+/).filter(Boolean)
  const originalWords = clean(original)
  const spokenWords = clean(spoken)

  const words: WordResult[] = []
  let correctCount = 0
  let wrongCount = 0
  let missingCount = 0
  let extraCount = 0

  const maxLen = Math.max(originalWords.length, spokenWords.length)
  let origIdx = 0
  let spokenIdx = 0

  while (origIdx < originalWords.length || spokenIdx < spokenWords.length) {
    if (origIdx >= originalWords.length) {
      words.push({ word: spokenWords[spokenIdx], status: 'extra' })
      spokenIdx++
      extraCount++
    } else if (spokenIdx >= spokenWords.length) {
      words.push({ word: originalWords[origIdx], status: 'missing' })
      origIdx++
      missingCount++
    } else if (originalWords[origIdx] === spokenWords[spokenIdx]) {
      words.push({ word: originalWords[origIdx], status: 'correct' })
      origIdx++
      spokenIdx++
      correctCount++
    } else {
      const nextOrigMatch = originalWords.indexOf(spokenWords[spokenIdx], origIdx + 1)
      const nextSpokenMatch = spokenWords.indexOf(originalWords[origIdx], spokenIdx + 1)

      if (nextOrigMatch !== -1 && (nextSpokenMatch === -1 || nextOrigMatch - origIdx <= nextSpokenMatch - spokenIdx)) {
        for (let i = origIdx; i < nextOrigMatch; i++) {
          words.push({ word: originalWords[i], status: 'missing' })
          missingCount++
        }
        origIdx = nextOrigMatch
      } else if (nextSpokenMatch !== -1) {
        for (let i = spokenIdx; i < nextSpokenMatch; i++) {
          words.push({ word: spokenWords[i], status: 'extra' })
          extraCount++
        }
        spokenIdx = nextSpokenMatch
      } else {
        words.push({ word: `${originalWords[origIdx]} → ${spokenWords[spokenIdx]}`, status: 'wrong' })
        origIdx++
        spokenIdx++
        wrongCount++
      }
    }
  }

  const accuracy = maxLen > 0 ? Math.round((correctCount / maxLen) * 100) : 0

  return { words, accuracy, correctCount, wrongCount, missingCount, extraCount, totalOriginal: originalWords.length, totalSpoken: spokenWords.length }
}

export default function PronunciationPage() {
  const [originalText, setOriginalText] = useState('')
  const [spokenText, setSpokenText] = useState('')
  const [interimText, setInterimText] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [comparison, setComparison] = useState<ComparisonResult | null>(null)
  const [aiFeedback, setAiFeedback] = useState<string | null>(null)
  const [isLoadingAI, setIsLoadingAI] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isSupported, setIsSupported] = useState(true)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const startRecording = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setIsSupported(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = ''
      let interimTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }
      if (finalTranscript) {
        setSpokenText((prev) => prev + finalTranscript)
        setInterimText('')
      }
      if (interimTranscript) {
        setInterimText(interimTranscript)
      }
    }

    recognition.onerror = () => {
      setIsRecording(false)
      setInterimText('')
    }

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognition.start()
      }
    }

    recognition.start()
    recognitionRef.current = recognition
    setIsRecording(true)
    setSpokenText('')
    setComparison(null)
    setAiFeedback(null)
  }, [])

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsRecording(false)
    setInterimText('')
  }, [])

  const handleCompare = useCallback(() => {
    if (!originalText.trim() || !spokenText.trim()) return
    const result = compareWords(originalText, spokenText)
    setComparison(result)
  }, [originalText, spokenText])

  const handleGetAIFeedback = useCallback(async () => {
    if (!originalText.trim()) return
    setIsLoadingAI(true)
    setAiFeedback(null)
    try {
      const feedback = await sentenceExplain(originalText)
      setAiFeedback(feedback)
    } catch {
      setAiFeedback('Unable to generate AI feedback. Please try again.')
    } finally {
      setIsLoadingAI(false)
    }
  }, [originalText])

  const handleSpeak = useCallback((text?: string) => {
    const content = text || originalText
    if (!content.trim() || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(content)
    utterance.lang = 'en-US'
    utterance.rate = 0.9
    utterance.pitch = 1
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }, [originalText])

  const handleGenerateRandom = useCallback(async () => {
    setIsGenerating(true)
    try {
      const text = await generateRandomText()
      setOriginalText(text)
      setSpokenText('')
      setComparison(null)
      setAiFeedback(null)
    } catch {
      const fallback = [
        "The quick brown fox jumps over the lazy dog near the bank of the river.",
        "She opened the book and began to read the first chapter with great interest.",
        "Walking through the park in the morning is a wonderful way to start the day.",
        "The restaurant serves delicious Italian food, especially their homemade pasta.",
        "Scientists have discovered a new species of butterfly in the Amazon rainforest.",
        "Please remember to bring your passport and vaccination records to the appointment.",
        "The children played happily in the garden while their parents watched from the porch.",
        "Learning a new language opens up opportunities to connect with people from different cultures.",
        "The museum exhibition features paintings from the sixteenth century Renaissance period.",
        "He carefully adjusted the camera settings before taking a photograph of the sunset.",
      ]
      setOriginalText(fallback[Math.floor(Math.random() * fallback.length)])
    } finally {
      setIsGenerating(false)
    }
  }, [])

  const statusColors: Record<WordStatus, string> = {
    correct: 'bg-green-100 text-green-800 border-green-200',
    wrong: 'bg-red-100 text-red-800 border-red-200',
    missing: 'bg-orange-100 text-orange-800 border-orange-200',
    extra: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  }

  const statusIcons: Record<WordStatus, React.ReactNode> = {
    correct: <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />,
    wrong: <XCircle className="w-3.5 h-3.5 text-red-600" />,
    missing: <AlertTriangle className="w-3.5 h-3.5 text-orange-600" />,
    extra: <AlertTriangle className="w-3.5 h-3.5 text-yellow-600" />,
  }

  const hasContent = originalText.trim().length > 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pronunciation Checker</h1>
        <p className="text-gray-500 mt-1">Type or generate random text, then speak it to compare your pronunciation.</p>
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div>
            <label htmlFor="original-text" className="block text-sm font-medium text-gray-700 mb-1.5">
              Enter text to practice
            </label>
            <textarea
              id="original-text"
              value={originalText}
              onChange={(e) => {
                setOriginalText(e.target.value)
                setComparison(null)
                setAiFeedback(null)
              }}
              placeholder="Type a word, sentence, or paragraph here..."
              rows={4}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <div className="flex justify-end gap-2">
              {originalText.trim() && (
                <Button onClick={() => handleSpeak()} loading={isSpeaking} variant="ghost" size="sm" type="button">
                  <Volume2 className="w-4 h-4" />
                  {isSpeaking ? 'Playing...' : 'Play audio'}
                </Button>
              )}
              <Button onClick={handleGenerateRandom} loading={isGenerating} variant="ghost" size="sm" type="button">
                <Shuffle className="w-4 h-4" />
                Generate random text
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isRecording ? (
              <Button onClick={startRecording} variant={spokenText ? 'secondary' : 'primary'} disabled={!isSupported}>
                <Mic className="w-4 h-4" />
                {spokenText ? 'Re-record' : 'Start Recording'}
              </Button>
            ) : (
              <Button onClick={stopRecording} variant="danger">
                <MicOff className="w-4 h-4" />
                Stop Recording
              </Button>
            )}
            {spokenText && (
              <Button onClick={handleCompare} variant="primary" disabled={!originalText.trim()}>
                <Volume2 className="w-4 h-4" />
                Compare
              </Button>
            )}
            {!isSupported && (
              <p className="text-sm text-red-600">Speech recognition is not supported in your browser. Please use Chrome or Edge.</p>
            )}
          </div>

          {(spokenText || interimText) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                What you said
              </label>
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-gray-800 min-h-[40px]">
                {spokenText}
                {interimText && (
                  <span className="text-gray-400">{interimText}</span>
                )}
                {isRecording && !interimText && (
                  <span className="flex items-center gap-2 text-gray-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Listening...
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {comparison && (
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600">{comparison.accuracy}%</div>
                <div className="text-xs text-gray-500 mt-1">Accuracy</div>
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 text-green-800">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {comparison.correctCount} correct
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100 text-red-800">
                  <XCircle className="w-3.5 h-3.5" />
                  {comparison.wrongCount} wrong
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-orange-800">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {comparison.missingCount} missing
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-100 text-yellow-800">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {comparison.extraCount} extra
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Word-by-word comparison</h3>
              <div className="flex flex-wrap gap-2">
                {comparison.words.map((w, i) => {
                  const cleanWord = w.word.includes('→') ? w.word.split('→')[0].trim() : w.word
                  const needsHelp = w.status === 'wrong' || w.status === 'missing'
                  return (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-sm font-medium ${statusColors[w.status]}`}
                      title={
                        w.status === 'wrong' ? 'Incorrect word' :
                        w.status === 'missing' ? 'Word not spoken' :
                        w.status === 'extra' ? 'Extra word spoken' :
                        'Correct'
                      }
                    >
                      {statusIcons[w.status]}
                      {w.word}
                      {needsHelp && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleSpeak(cleanWord) }}
                          className="ml-0.5 p-0.5 rounded hover:bg-black/10 transition-colors"
                          title="Hear correct pronunciation"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {comparison && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">AI Feedback</h3>
              <Button onClick={handleGetAIFeedback} loading={isLoadingAI} size="sm" variant="secondary">
                <Sparkles className="w-4 h-4" />
                Get Feedback
              </Button>
            </div>
            {isLoadingAI ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                <span className="ml-2 text-sm text-gray-500">Analyzing your pronunciation...</span>
              </div>
            ) : aiFeedback ? (
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                {aiFeedback}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Click Get Feedback for AI-powered pronunciation tips and suggestions.</p>
            )}
          </CardContent>
        </Card>
      )}

      {!hasContent && !comparison && (
        <Card>
          <CardContent>
            <EmptyState
              title="Ready to practice your pronunciation"
              description="Type a word or sentence above, then record yourself speaking it. We'll compare your speech and provide feedback."
              icon={<Volume2 className="w-16 h-16" />}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
