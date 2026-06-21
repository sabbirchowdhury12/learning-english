'use client'

import { useState } from 'react'
import { Plus, Trash2, Edit, ExternalLink, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { TipTapEditor } from '@/components/editor'
import { GrammarChat, type RuleData } from '@/components/grammar-chat'
import { slugify } from '@/lib/utils'
import { createCategory, deleteCategory, createRule, updateRule, deleteRule } from '@/actions/grammar'
import { grammarCreateFromChat } from '@/actions/ai'
import type { GrammarCategory, GrammarRule } from '@/types/database'

interface GrammarPageClientProps {
  categories: GrammarCategory[]
  rules: (GrammarRule & { grammar_categories: { name: string; slug: string } })[]
  error: string | null
}

export function GrammarPageClient({ categories, rules, error }: GrammarPageClientProps) {
  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Grammar Rules</h1>
          <p className="text-gray-500 mt-1">Manage grammar categories and rules</p>
        </div>
        <Card>
          <CardContent>
            <div className="py-8 text-center">
              <p className="text-amber-600 font-medium">Configuration Required</p>
              <p className="text-sm text-gray-500 mt-2">{error}</p>
              <p className="text-sm text-gray-400 mt-1">Update your .env file with Supabase credentials and restart the server.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Grammar Rules</h1>
        <p className="text-gray-500 mt-1">Manage grammar categories and rules</p>
      </div>

      <section>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Categories</h2>
            </div>
          </CardHeader>
          <CardContent>
            <CategoryForm />
            {categories.length === 0 ? (
              <EmptyState
                title="No categories yet"
                description="Create your first grammar category to get started."
              />
            ) : (
              <div className="mt-4 space-y-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200">
                    <div>
                      <p className="font-medium text-gray-900">{cat.name}</p>
                      {cat.description && (
                        <p className="text-sm text-gray-500">{cat.description}</p>
                      )}
                    </div>
                    <form
                      action={async () => {
                        try {
                          await deleteCategory(cat.id)
                          toast.success('Category deleted')
                        } catch {
                          toast.error('Failed to delete category')
                        }
                      }}
                    >
                      <Button type="submit" variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Rules</h2>
              <div className="flex items-center gap-2">
                <AICreateRuleModal categories={categories} />
                <RuleFormModal categories={categories} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {rules.length === 0 ? (
              <EmptyState
                title="No rules yet"
                description="Add a grammar rule to get started."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Title</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Category</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rules.map((rule) => (
                      <tr key={rule.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <Link
                            href={`/grammar/${rule.slug}`}
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                          >
                            {rule.title}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                        <td className="py-3 px-4">
                          <Badge>{rule.grammar_categories?.name}</Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <RuleFormModal
                              categories={categories}
                              rule={rule}
                              mode="edit"
                            />
                            <form
                              action={async () => {
                                try {
                                  await deleteRule(rule.id)
                                  toast.success('Rule deleted')
                                } catch {
                                  toast.error('Failed to delete rule')
                                }
                              }}
                            >
                              <Button type="submit" variant="ghost" size="sm">
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </form>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function CategoryForm() {
  return (
    <form
      action={async (formData: FormData) => {
        try {
          await createCategory(formData)
          toast.success('Category created')
        } catch {
          toast.error('Failed to create category')
        }
      }}
      className="flex items-end gap-3"
    >
      <div className="flex-1">
        <Input
          name="name"
          label="Category Name"
          placeholder="e.g., Parts of Speech"
          required
          onChange={(e) => {
            const slugInput = document.querySelector<HTMLInputElement>('input[name="slug"]')
            if (slugInput && !slugInput.dataset.manual) {
              slugInput.value = slugify(e.target.value)
            }
          }}
        />
      </div>
      <div className="flex-1">
        <Input name="slug" label="Slug" placeholder="parts-of-speech" required />
      </div>
      <div className="flex-1">
        <Input name="description" label="Description" placeholder="Optional description" />
      </div>
      <Button type="submit" size="md">
        <Plus className="w-4 h-4" />
        Add
      </Button>
    </form>
  )
}

interface RuleFormModalProps {
  categories: GrammarCategory[]
  rule?: GrammarRule & { grammar_categories?: { name: string; slug: string } }
  mode?: 'create' | 'edit'
}

function AICreateRuleModal({ categories }: { categories: GrammarCategory[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [categoryId, setCategoryId] = useState('')
  const [pendingRule, setPendingRule] = useState<RuleData | null>(null)
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const categoryName = categories.find((c) => c.id === categoryId)?.name || ''

  const handleSave = async () => {
    if (!pendingRule || !categoryId) return
    setSaving(true)
    try {
      const formData = new FormData()
      formData.set('title', pendingRule.title)
      formData.set('slug', pendingRule.title ? slugify(pendingRule.title) : '')
      formData.set('category_id', categoryId)
      formData.set('description', pendingRule.description)
      formData.set('examples', pendingRule.examples)
      formData.set('common_mistakes', pendingRule.common_mistakes)
      formData.set('notes', pendingRule.notes)

      await createRule(formData)
      toast.success('Rule created')
      setOpen(false)
      setPendingRule(null)
      setCategoryId('')
      setShowPreview(false)
      router.refresh()
    } catch {
      toast.error('Failed to create rule')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setPendingRule(null)
    setShowPreview(false)
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="secondary" size="sm">
        <Sparkles className="w-4 h-4" />
        AI Create
      </Button>

      <Modal open={open} onClose={() => { setOpen(false); handleReset() }} title="Create Rule with AI" size="xl">
        {!showPreview ? (
          <div className="space-y-4">
            <Select
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
              required
            />
            {categoryId && (
              <GrammarChat
                title="Describe the rule you want"
                onSend={async (messages, message) => {
                  return grammarCreateFromChat(categoryName, messages.slice(0, -1), message)
                }}
                onRuleUpdate={(ruleData) => {
                  setPendingRule(ruleData)
                  setShowPreview(true)
                }}
              />
            )}
            {!categoryId && (
              <p className="text-sm text-gray-400 text-center py-8">Select a category first, then ask AI to create a rule.</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>AI generated the following rule. You can save it or chat further.</span>
            </div>

            {pendingRule && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <Input value={pendingRule.title} readOnly />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <div className="prose prose-sm max-w-none p-3 border border-gray-200 rounded-lg bg-gray-50"
                    dangerouslySetInnerHTML={{ __html: pendingRule.description }} />
                </div>
                {pendingRule.examples && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Examples</label>
                    <div className="prose prose-sm max-w-none p-3 border border-gray-200 rounded-lg bg-gray-50"
                      dangerouslySetInnerHTML={{ __html: pendingRule.examples }} />
                  </div>
                )}
                {pendingRule.common_mistakes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Common Mistakes</label>
                    <div className="prose prose-sm max-w-none p-3 border border-gray-200 rounded-lg bg-gray-50"
                      dangerouslySetInnerHTML={{ __html: pendingRule.common_mistakes }} />
                  </div>
                )}
                {pendingRule.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <div className="prose prose-sm max-w-none p-3 border border-gray-200 rounded-lg bg-gray-50"
                      dangerouslySetInnerHTML={{ __html: pendingRule.notes }} />
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={handleReset}>
                Chat More
              </Button>
              <div className="flex gap-3">
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave} loading={saving}>
                  Save Rule
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

function RuleFormModal({ categories, rule, mode = 'create' }: RuleFormModalProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(rule?.title || '')
  const [slug, setSlug] = useState(rule?.slug || '')
  const [categoryId, setCategoryId] = useState(rule?.category_id || '')
  const [description, setDescription] = useState(rule?.description || '')
  const [examples, setExamples] = useState(rule?.examples || '')
  const [commonMistakes, setCommonMistakes] = useState(rule?.common_mistakes || '')
  const [notes, setNotes] = useState(rule?.notes || '')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const formData = new FormData()
      formData.set('title', title)
      formData.set('slug', slug)
      formData.set('category_id', categoryId)
      formData.set('description', description)
      formData.set('examples', examples)
      formData.set('common_mistakes', commonMistakes)
      formData.set('notes', notes)

      if (mode === 'edit' && rule) {
        await updateRule(rule.id, formData)
        toast.success('Rule updated')
      } else {
        await createRule(formData)
        toast.success('Rule created')
      }
      setOpen(false)
    } catch {
      toast.error(`Failed to ${mode} rule`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {mode === 'create' ? (
        <Button onClick={() => setOpen(true)} size="sm">
          <Plus className="w-4 h-4" />
          Add Rule
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)} variant="ghost" size="sm">
          <Edit className="w-4 h-4" />
        </Button>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={mode === 'create' ? 'Create Rule' : 'Edit Rule'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (mode === 'create') {
                  setSlug(slugify(e.target.value))
                }
              }}
              required
            />
            <Input
              label="Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />
          </div>

          <Select
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <TipTapEditor content={description} onChange={setDescription} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Examples</label>
            <TipTapEditor content={examples} onChange={setExamples} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Common Mistakes</label>
            <TipTapEditor content={commonMistakes} onChange={setCommonMistakes} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <TipTapEditor content={notes} onChange={setNotes} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {mode === 'create' ? 'Create' : 'Update'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
