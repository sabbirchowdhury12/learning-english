'use client'

import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import {
  grammarImproveExplanation,
  grammarGenerateExamples,
  grammarGeneratePractice,
  grammarSimplify,
  grammarTranslateBangla,
} from '@/actions/ai'
import type { GrammarRule } from '@/types/database'

interface GrammarDetailClientProps {
  rule: GrammarRule & { grammar_categories: { name: string; slug: string } }
}

const aiActions = [
  { key: 'improve', label: 'Improve Explanation', action: grammarImproveExplanation },
  { key: 'examples', label: 'Generate Examples', action: grammarGenerateExamples },
  { key: 'practice', label: 'Generate Practice Questions', action: grammarGeneratePractice },
  { key: 'simplify', label: 'Simplify Content', action: grammarSimplify },
  { key: 'translate', label: 'Translate to Bangla', action: grammarTranslateBangla },
] as const

export function GrammarDetailClient({ rule }: GrammarDetailClientProps) {
  const [loadingKey, setLoadingKey] = useState<string | null>(null)
  const [aiResponse, setAiResponse] = useState<string | null>(null)
  const [modalTitle, setModalTitle] = useState('')

  const handleAiAction = async (key: string, label: string, action: (title: string, description: string) => Promise<string>) => {
    setLoadingKey(key)
    setAiResponse(null)
    try {
      const result = await action(rule.title, rule.description)
      setAiResponse(result)
      setModalTitle(label)
    } catch {
      toast.error('AI request failed')
    } finally {
      setLoadingKey(null)
    }
  }

  return (
    <>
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
              dangerouslySetInnerHTML={{ __html: rule.description }}
            />
          </CardContent>
        </Card>

        {rule.examples && (
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Examples</h2>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: rule.examples }}
              />
            </CardContent>
          </Card>
        )}

        {rule.common_mistakes && (
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Common Mistakes</h2>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: rule.common_mistakes }}
              />
            </CardContent>
          </Card>
        )}

        {rule.notes && (
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Notes</h2>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: rule.notes }}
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
            <div className="flex flex-wrap gap-2">
              {aiActions.map(({ key, label, action }) => (
                <Button
                  key={key}
                  variant="secondary"
                  size="sm"
                  loading={loadingKey === key}
                  onClick={() => handleAiAction(key, label, action)}
                >
                  <Sparkles className="w-4 h-4" />
                  {label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Modal
        open={!!aiResponse}
        onClose={() => { setAiResponse(null); setModalTitle('') }}
        title={modalTitle}
        size="lg"
      >
        <div
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: aiResponse || '' }}
        />
      </Modal>
    </>
  )
}
