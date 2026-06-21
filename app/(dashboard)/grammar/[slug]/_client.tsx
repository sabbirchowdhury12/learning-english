'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { GrammarChat, type RuleData } from '@/components/grammar-chat'
import { grammarChat } from '@/actions/ai'
import { updateRule } from '@/actions/grammar'
import type { GrammarRule } from '@/types/database'

interface GrammarDetailClientProps {
  rule: GrammarRule & { grammar_categories: { name: string; slug: string } }
}

export function GrammarDetailClient({ rule }: GrammarDetailClientProps) {
  const router = useRouter()
  const [pendingRule, setPendingRule] = useState<RuleData | null>(null)
  const [saving, setSaving] = useState(false)

  const handleApply = async () => {
    if (!pendingRule) return
    setSaving(true)
    try {
      const formData = new FormData()
      formData.set('title', pendingRule.title)
      formData.set('slug', rule.slug)
      formData.set('category_id', rule.category_id)
      formData.set('description', pendingRule.description)
      formData.set('examples', pendingRule.examples)
      formData.set('common_mistakes', pendingRule.common_mistakes)
      formData.set('notes', pendingRule.notes)

      await updateRule(rule.id, formData)
      toast.success('Rule updated')
      setPendingRule(null)
      router.refresh()
    } catch {
      toast.error('Failed to update rule')
    } finally {
      setSaving(false)
    }
  }

  const currentRule = {
    title: pendingRule?.title || rule.title,
    description: pendingRule?.description || rule.description,
    examples: pendingRule?.examples || rule.examples || '',
    common_mistakes: pendingRule?.common_mistakes || rule.common_mistakes || '',
    notes: pendingRule?.notes || rule.notes || '',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Badge>{rule.grammar_categories?.name}</Badge>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Description</h2>
        </CardHeader>
        <CardContent>
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: currentRule.description }}
          />
        </CardContent>
      </Card>

      {currentRule.examples && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Examples</h2>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: currentRule.examples }}
            />
          </CardContent>
        </Card>
      )}

      {currentRule.common_mistakes && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Common Mistakes</h2>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: currentRule.common_mistakes }}
            />
          </CardContent>
        </Card>
      )}

      {currentRule.notes && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Notes</h2>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: currentRule.notes }}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold">AI Assistant</h2>
          </div>
        </CardHeader>
        <CardContent>
          <GrammarChat
            title="Chat with AI"
            onSend={async (messages, message) => {
              return grammarChat(currentRule, messages.slice(0, -1), message)
            }}
            onRuleUpdate={(ruleData) => setPendingRule(ruleData)}
          />
          {pendingRule && (
            <div className="mt-4 flex justify-end">
              <Button onClick={handleApply} loading={saving}>
                <Sparkles className="w-4 h-4" />
                Apply Changes
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
