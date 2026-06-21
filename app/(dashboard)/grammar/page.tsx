import { getCategories, getAllRules } from '@/actions/grammar'
import { GrammarPageClient } from './_client'

export default async function GrammarPage() {
  let categories: Awaited<ReturnType<typeof getCategories>> = []
  let rules: Awaited<ReturnType<typeof getAllRules>> = []
  let error: string | null = null

  try {
    [categories, rules] = await Promise.all([
      getCategories(),
      getAllRules(),
    ])
  } catch (e: any) {
    error = e?.message || 'Failed to load grammar data'
  }

  return <GrammarPageClient categories={categories} rules={rules} error={error} />
}
