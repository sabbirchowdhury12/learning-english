import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getRuleBySlug } from '@/actions/grammar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GrammarDetailClient } from './_client'
import type { GrammarRule } from '@/types/database'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function GrammarRulePage({ params }: Props) {
  const { slug } = await params

  let error: string | null = null
  let rule: (GrammarRule & { grammar_categories: { name: string; slug: string } }) | null = null

  try {
    rule = await getRuleBySlug(slug) as any
  } catch (e: any) {
    error = e?.message || 'Failed to load rule'
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Link href="/grammar">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <Card>
          <CardContent>
            <div className="py-8 text-center">
              <p className="text-amber-600 font-medium">Configuration Required</p>
              <p className="text-sm text-gray-500 mt-2">{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!rule) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold text-gray-700">Rule not found</h2>
        <p className="text-gray-500 mt-1">The grammar rule you are looking for does not exist.</p>
        <Link href="/grammar" className="inline-block mt-4">
          <Button variant="secondary">
            <ArrowLeft className="w-4 h-4" />
            Back to Grammar
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/grammar">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{rule.title}</h1>
      </div>

      <GrammarDetailClient rule={rule} />
    </div>
  )
}
