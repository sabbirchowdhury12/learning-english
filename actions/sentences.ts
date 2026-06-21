'use server'

import { getSupabase } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'
import type { SavedSentence } from '@/types/database'

const db = () => getSupabase()

export async function getSentences() {
  const { data } = await db().from('saved_sentences').select('*').order('created_at', { ascending: false })
  return (data || []) as SavedSentence[]
}

export async function createSentence(formData: FormData) {
  const fields = {
    sentence: formData.get('sentence') as string,
    bangla_meaning: (formData.get('bangla_meaning') as string) || null,
    explanation: (formData.get('explanation') as string) || null,
    source_url: (formData.get('source_url') as string) || null,
    notes: (formData.get('notes') as string) || null,
  }
  const { error } = await (db().from('saved_sentences') as any).insert(fields)
  if (error) throw new Error(error.message)
  revalidatePath('/saved-sentences')
}

export async function updateSentence(id: string, formData: FormData) {
  const fields: Record<string, any> = {
    sentence: formData.get('sentence') as string,
    bangla_meaning: (formData.get('bangla_meaning') as string) || null,
    explanation: (formData.get('explanation') as string) || null,
    source_url: (formData.get('source_url') as string) || null,
    notes: (formData.get('notes') as string) || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await (db().from('saved_sentences') as any).update(fields).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/saved-sentences')
}

export async function deleteSentence(id: string) {
  const { error } = await (db().from('saved_sentences') as any).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/saved-sentences')
}

export async function searchSentences(query: string) {
  const { data } = await db()
    .from('saved_sentences')
    .select('*')
    .or(`sentence.ilike.%${query}%,explanation.ilike.%${query}%`)
    .order('created_at', { ascending: false })
    .limit(20)
  return (data || []) as SavedSentence[]
}
