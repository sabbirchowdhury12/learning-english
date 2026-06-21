'use server'

import { getSupabase } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'
import type { Vocabulary } from '@/types/database'

const db = () => getSupabase()

export async function getVocabulary() {
  const { data } = await db().from('vocabulary').select('*').order('word')
  return (data || []) as Vocabulary[]
}

export async function createVocabulary(formData: FormData) {
  const fields = {
    word: formData.get('word') as string,
    meaning_english: formData.get('meaning_english') as string,
    meaning_bangla: (formData.get('meaning_bangla') as string) || null,
    bangla_pronunciation: (formData.get('bangla_pronunciation') as string) || null,
    british_pronunciation: (formData.get('british_pronunciation') as string) || null,
    american_pronunciation: (formData.get('american_pronunciation') as string) || null,
    example: (formData.get('example') as string) || null,
    synonyms: (formData.get('synonyms') as string) || null,
    antonyms: (formData.get('antonyms') as string) || null,
    notes: (formData.get('notes') as string) || null,
  }
  const { error } = await (db().from('vocabulary') as any).insert(fields)
  if (error) throw new Error(error.message)
  revalidatePath('/vocabulary')
}

export async function updateVocabulary(id: string, formData: FormData) {
  const fields: Record<string, any> = {
    word: formData.get('word') as string,
    meaning_english: formData.get('meaning_english') as string,
    meaning_bangla: (formData.get('meaning_bangla') as string) || null,
    bangla_pronunciation: (formData.get('bangla_pronunciation') as string) || null,
    british_pronunciation: (formData.get('british_pronunciation') as string) || null,
    american_pronunciation: (formData.get('american_pronunciation') as string) || null,
    example: (formData.get('example') as string) || null,
    synonyms: (formData.get('synonyms') as string) || null,
    antonyms: (formData.get('antonyms') as string) || null,
    notes: (formData.get('notes') as string) || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await (db().from('vocabulary') as any).update(fields).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/vocabulary')
}

export async function deleteVocabulary(id: string) {
  const { error } = await (db().from('vocabulary') as any).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/vocabulary')
}

export async function toggleFavorite(id: string, current: boolean) {
  const { error } = await (db().from('vocabulary') as any)
    .update({ is_favorite: !current, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/vocabulary')
}

export async function searchVocabulary(query: string) {
  const { data } = await db()
    .from('vocabulary')
    .select('*')
    .or(`word.ilike.%${query}%,meaning_english.ilike.%${query}%`)
    .order('word')
    .limit(20)
  return (data || []) as Vocabulary[]
}
