'use server'

import { getSupabase } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'
import type { GrammarCategory, GrammarRule } from '@/types/database'

const db = () => getSupabase()

export async function getCategories() {
  const { data } = await db().from('grammar_categories').select('*').order('name')
  return (data || []) as GrammarCategory[]
}

export async function createCategory(formData: FormData) {
  const name = formData.get('name') as string
  const slug = formData.get('slug') as string
  const description = formData.get('description') as string

  const { error } = await (db().from('grammar_categories') as any)
    .insert({ name, slug, description: description || null })

  if (error) throw new Error(error.message)
  revalidatePath('/grammar')
}

export async function deleteCategory(id: string) {
  const { error } = await (db().from('grammar_categories') as any).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/grammar')
}

export async function getRulesByCategory(categorySlug: string) {
  const { data } = await db()
    .from('grammar_rules')
    .select('*, grammar_categories!inner(*)')
    .eq('grammar_categories.slug', categorySlug)
    .order('title')
  return data || []
}

export async function getRuleBySlug(slug: string) {
  const { data } = await db()
    .from('grammar_rules')
    .select('*, grammar_categories(*)')
    .eq('slug', slug)
    .single()
  return data as GrammarRule & { grammar_categories: GrammarCategory } | null
}

export async function createRule(formData: FormData) {
  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const category_id = formData.get('category_id') as string
  const description = formData.get('description') as string
  const examples = formData.get('examples') as string
  const common_mistakes = formData.get('common_mistakes') as string
  const notes = formData.get('notes') as string

  const { error } = await (db().from('grammar_rules') as any)
    .insert({ title, slug, category_id, description, examples: examples || null, common_mistakes: common_mistakes || null, notes: notes || null })

  if (error) throw new Error(error.message)
  revalidatePath('/grammar')
}

export async function updateRule(id: string, formData: FormData) {
  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const category_id = formData.get('category_id') as string
  const description = formData.get('description') as string
  const examples = formData.get('examples') as string
  const common_mistakes = formData.get('common_mistakes') as string
  const notes = formData.get('notes') as string

  const { error } = await (db().from('grammar_rules') as any)
    .update({ title, slug, category_id, description, examples: examples || null, common_mistakes: common_mistakes || null, notes: notes || null, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/grammar')
}

export async function deleteRule(id: string) {
  const { error } = await (db().from('grammar_rules') as any).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/grammar')
}

export async function getAllRules() {
  const { data } = await db()
    .from('grammar_rules')
    .select('*, grammar_categories(name, slug)')
    .order('title')
  return data || []
}
