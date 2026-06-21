'use server'

import { getSupabase } from '@/lib/supabase'
import type { SearchResult } from '@/types'

const db = () => getSupabase()

export async function globalSearch(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return []
  const results: SearchResult[] = []

  const [grammarRes, vocabRes, idiomRes, pvRes, sentenceRes] = await Promise.all([
    (db().from('grammar_rules') as any).select('id, title, slug, grammar_categories!inner(name)')
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`).limit(5),
    (db().from('vocabulary') as any).select('id, word, meaning_english')
      .or(`word.ilike.%${query}%,meaning_english.ilike.%${query}%`).limit(5),
    (db().from('idioms') as any).select('id, idiom, meaning')
      .or(`idiom.ilike.%${query}%,meaning.ilike.%${query}%`).limit(5),
    (db().from('phrasal_verbs') as any).select('id, phrasal_verb, meaning')
      .or(`phrasal_verb.ilike.%${query}%,meaning.ilike.%${query}%`).limit(5),
    (db().from('saved_sentences') as any).select('id, sentence, explanation')
      .or(`sentence.ilike.%${query}%,explanation.ilike.%${query}%`).limit(5),
  ])

  if (grammarRes.data) {
    for (const r of grammarRes.data) {
      results.push({
        type: 'grammar',
        id: r.id,
        title: r.title,
        subtitle: `Grammar Rule • ${r.grammar_categories?.name || ''}`,
        url: `/grammar/${r.slug}`,
      })
    }
  }
  if (vocabRes.data) {
    for (const r of vocabRes.data) {
      results.push({
        type: 'vocabulary',
        id: r.id,
        title: r.word,
        subtitle: r.meaning_english,
        url: '/vocabulary',
      })
    }
  }
  if (idiomRes.data) {
    for (const r of idiomRes.data) {
      results.push({
        type: 'idiom',
        id: r.id,
        title: r.idiom,
        subtitle: r.meaning,
        url: '/idioms',
      })
    }
  }
  if (pvRes.data) {
    for (const r of pvRes.data) {
      results.push({
        type: 'phrasal_verb',
        id: r.id,
        title: r.phrasal_verb,
        subtitle: r.meaning,
        url: '/phrasal-verbs',
      })
    }
  }
  if (sentenceRes.data) {
    for (const r of sentenceRes.data) {
      results.push({
        type: 'sentence',
        id: r.id,
        title: r.sentence,
        subtitle: r.explanation || '',
        url: '/saved-sentences',
      })
    }
  }
  return results
}
