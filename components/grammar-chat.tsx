'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export interface RuleData {
  title: string
  slug: string
  description: string
  examples: string
  common_mistakes: string
  notes: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface GrammarChatProps {
  onSend: (messages: ChatMessage[], message: string) => Promise<string>
  onRuleUpdate?: (rule: RuleData) => void
  title?: string
}

function parseRuleData(text: string): RuleData | null {
  const dataMatch = text.match(/\[DATA\]([\s\S]*?)\[\/DATA\]/)
  if (!dataMatch) return null

  const block = dataMatch[1]
  const get = (key: string) => {
    const match = block.match(new RegExp(`^${key}:\\s*([\\s\\S]*?)$`, 'm'))
    return match ? match[1].trim() : ''
  }

  const title = get('title')
  if (!title) return null

  return {
    title,
    slug: get('slug'),
    description: get('description'),
    examples: get('examples'),
    common_mistakes: get('common_mistakes'),
    notes: get('notes'),
  }
}

function cleanResponse(text: string): string {
  return text.replace(/\[DATA\][\s\S]*?\[\/DATA\]/, '').trim()
}

export function GrammarChat({ onSend, onRuleUpdate, title }: GrammarChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const updatedMessages = [...messages, { role: 'user' as const, content: userMessage }]
      const result = await onSend(updatedMessages, userMessage)

      const rule = parseRuleData(result)
      const clean = cleanResponse(result)

      setMessages((prev) => [...prev, { role: 'assistant', content: clean || result }])

      if (rule && onRuleUpdate) {
        onRuleUpdate(rule)
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {title && (
        <div className="flex items-center gap-2 pb-3 border-b border-gray-200">
          <Sparkles className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">{title}</h3>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-3 py-3 min-h-[200px] max-h-[400px]">
        {messages.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">
            Ask me anything about this grammar rule — refine it, add examples, simplify, or translate.
          </p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: msg.content }} />
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-500">
              <span className="animate-pulse">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="Ask AI to refine, add examples, or simplify..."
          className="flex-1"
        />
        <Button onClick={handleSend} loading={loading} size="md">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
