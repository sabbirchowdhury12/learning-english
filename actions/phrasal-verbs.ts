'use server'

import { getSupabase } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'
import type { PhrasalVerb } from '@/types/database'

const db = () => getSupabase()

export async function getPhrasalVerbs() {
  const { data } = await db().from('phrasal_verbs').select('*').order('phrasal_verb')
  return (data || []) as PhrasalVerb[]
}

export async function createPhrasalVerb(formData: FormData) {
  const fields = {
    phrasal_verb: formData.get('phrasal_verb') as string,
    meaning: formData.get('meaning') as string,
    bangla_meaning: (formData.get('bangla_meaning') as string) || null,
    example: (formData.get('example') as string) || null,
    notes: (formData.get('notes') as string) || null,
  }
  const { error } = await (db().from('phrasal_verbs') as any).insert(fields)
  if (error) throw new Error(error.message)
  revalidatePath('/phrasal-verbs')
}

export async function updatePhrasalVerb(id: string, formData: FormData) {
  const fields: Record<string, any> = {
    phrasal_verb: formData.get('phrasal_verb') as string,
    meaning: formData.get('meaning') as string,
    bangla_meaning: (formData.get('bangla_meaning') as string) || null,
    example: (formData.get('example') as string) || null,
    notes: (formData.get('notes') as string) || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await (db().from('phrasal_verbs') as any).update(fields).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/phrasal-verbs')
}

export async function deletePhrasalVerb(id: string) {
  const { error } = await (db().from('phrasal_verbs') as any).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/phrasal-verbs')
}

export async function searchPhrasalVerbs(query: string) {
  const { data } = await db()
    .from('phrasal_verbs')
    .select('*')
    .or(`phrasal_verb.ilike.%${query}%,meaning.ilike.%${query}%`)
    .order('phrasal_verb')
    .limit(20)
  return (data || []) as PhrasalVerb[]
}
