'use server'

import { getSupabase } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'
import type { Idiom } from '@/types/database'

const db = () => getSupabase()

export async function getIdioms() {
  const { data } = await db().from('idioms').select('*').order('idiom')
  return (data || []) as Idiom[]
}

export async function createIdiom(formData: FormData) {
  const fields = {
    idiom: formData.get('idiom') as string,
    meaning: formData.get('meaning') as string,
    bangla_meaning: (formData.get('bangla_meaning') as string) || null,
    example: (formData.get('example') as string) || null,
    notes: (formData.get('notes') as string) || null,
  }
  const { error } = await (db().from('idioms') as any).insert(fields)
  if (error) throw new Error(error.message)
  revalidatePath('/idioms')
}

export async function updateIdiom(id: string, formData: FormData) {
  const fields: Record<string, any> = {
    idiom: formData.get('idiom') as string,
    meaning: formData.get('meaning') as string,
    bangla_meaning: (formData.get('bangla_meaning') as string) || null,
    example: (formData.get('example') as string) || null,
    notes: (formData.get('notes') as string) || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await (db().from('idioms') as any).update(fields).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/idioms')
}

export async function deleteIdiom(id: string) {
  const { error } = await (db().from('idioms') as any).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/idioms')
}

export async function searchIdioms(query: string) {
  const { data } = await db()
    .from('idioms')
    .select('*')
    .or(`idiom.ilike.%${query}%,meaning.ilike.%${query}%`)
    .order('idiom')
    .limit(20)
  return (data || []) as Idiom[]
}
