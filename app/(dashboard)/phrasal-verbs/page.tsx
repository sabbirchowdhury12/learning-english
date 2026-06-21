'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Edit, Trash2, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { getPhrasalVerbs, createPhrasalVerb, updatePhrasalVerb, deletePhrasalVerb, searchPhrasalVerbs } from '@/actions/phrasal-verbs'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { LoadingSpinner } from '@/components/ui/loading'
import type { PhrasalVerb } from '@/types/database'

export default function PhrasalVerbsPage() {
  const [phrasalVerbs, setPhrasalVerbs] = useState<PhrasalVerb[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingVerb, setEditingVerb] = useState<PhrasalVerb | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchPhrasalVerbs = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getPhrasalVerbs()
      setPhrasalVerbs(data)
    } catch {
      toast.error('Failed to load phrasal verbs')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPhrasalVerbs()
  }, [fetchPhrasalVerbs])

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      fetchPhrasalVerbs()
      return
    }
    setLoading(true)
    try {
      const data = await searchPhrasalVerbs(searchQuery)
      setPhrasalVerbs(data)
    } catch {
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, fetchPhrasalVerbs])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const formData = new FormData(e.currentTarget)
      if (editingVerb) {
        await updatePhrasalVerb(editingVerb.id, formData)
        toast.success('Phrasal verb updated')
      } else {
        await createPhrasalVerb(formData)
        toast.success('Phrasal verb created')
      }
      setModalOpen(false)
      setEditingVerb(null)
      fetchPhrasalVerbs()
    } catch {
      toast.error(editingVerb ? 'Failed to update phrasal verb' : 'Failed to create phrasal verb')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this phrasal verb?')) return
    try {
      await deletePhrasalVerb(id)
      toast.success('Phrasal verb deleted')
      fetchPhrasalVerbs()
    } catch {
      toast.error('Failed to delete phrasal verb')
    }
  }

  const openCreate = () => {
    setEditingVerb(null)
    setModalOpen(true)
  }

  const openEdit = (verb: PhrasalVerb) => {
    setEditingVerb(verb)
    setModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Phrasal Verbs</h1>
          <p className="text-gray-500 mt-1">Manage your phrasal verb collection</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add Phrasal Verb
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search phrasal verbs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : phrasalVerbs.length === 0 ? (
        <EmptyState
          title="No phrasal verbs found"
          description={searchQuery ? 'Try a different search term' : 'Get started by adding your first phrasal verb'}
          icon={<MessageSquare className="w-16 h-16" />}
          action={!searchQuery && <Button onClick={openCreate}><Plus className="w-4 h-4" />Add Phrasal Verb</Button>}
        />
      ) : (
        <div className="grid gap-4">
          {phrasalVerbs.map((verb) => (
            <Card key={verb.id}>
              <CardContent className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{verb.phrasal_verb}</h3>
                  <p className="text-sm text-gray-600">{verb.meaning}</p>
                  {verb.bangla_meaning && (
                    <p className="text-sm text-gray-500">{verb.bangla_meaning}</p>
                  )}
                  {verb.example && (
                    <p className="text-sm text-gray-500 italic">"{verb.example}"</p>
                  )}
                  {verb.notes && (
                    <p className="text-xs text-gray-400">Note: {verb.notes}</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(verb)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(verb.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingVerb(null) }}
        title={editingVerb ? 'Edit Phrasal Verb' : 'Create Phrasal Verb'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Phrasal Verb"
            name="phrasal_verb"
            defaultValue={editingVerb?.phrasal_verb || ''}
            required
          />
          <Input
            label="Meaning"
            name="meaning"
            defaultValue={editingVerb?.meaning || ''}
            required
          />
          <Input
            label="Bangla Meaning"
            name="bangla_meaning"
            defaultValue={editingVerb?.bangla_meaning || ''}
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Example</label>
            <textarea
              name="example"
              defaultValue={editingVerb?.example || ''}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea
              name="notes"
              defaultValue={editingVerb?.notes || ''}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => { setModalOpen(false); setEditingVerb(null) }}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {editingVerb ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
