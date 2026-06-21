'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Edit, Trash2, Languages } from 'lucide-react'
import toast from 'react-hot-toast'
import { getIdioms, createIdiom, updateIdiom, deleteIdiom, searchIdioms } from '@/actions/idioms'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { LoadingSpinner } from '@/components/ui/loading'
import type { Idiom } from '@/types/database'

export default function IdiomsPage() {
  const [idioms, setIdioms] = useState<Idiom[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingIdiom, setEditingIdiom] = useState<Idiom | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchIdioms = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getIdioms()
      setIdioms(data)
    } catch {
      toast.error('Failed to load idioms')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchIdioms()
  }, [fetchIdioms])

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      fetchIdioms()
      return
    }
    setLoading(true)
    try {
      const data = await searchIdioms(searchQuery)
      setIdioms(data)
    } catch {
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, fetchIdioms])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const formData = new FormData(e.currentTarget)
      if (editingIdiom) {
        await updateIdiom(editingIdiom.id, formData)
        toast.success('Idiom updated')
      } else {
        await createIdiom(formData)
        toast.success('Idiom created')
      }
      setModalOpen(false)
      setEditingIdiom(null)
      fetchIdioms()
    } catch {
      toast.error(editingIdiom ? 'Failed to update idiom' : 'Failed to create idiom')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this idiom?')) return
    try {
      await deleteIdiom(id)
      toast.success('Idiom deleted')
      fetchIdioms()
    } catch {
      toast.error('Failed to delete idiom')
    }
  }

  const openCreate = () => {
    setEditingIdiom(null)
    setModalOpen(true)
  }

  const openEdit = (idiom: Idiom) => {
    setEditingIdiom(idiom)
    setModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Idioms</h1>
          <p className="text-gray-500 mt-1">Manage your idiom collection</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add Idiom
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search idioms..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : idioms.length === 0 ? (
        <EmptyState
          title="No idioms found"
          description={searchQuery ? 'Try a different search term' : 'Get started by adding your first idiom'}
          icon={<Languages className="w-16 h-16" />}
          action={!searchQuery && <Button onClick={openCreate}><Plus className="w-4 h-4" />Add Idiom</Button>}
        />
      ) : (
        <div className="grid gap-4">
          {idioms.map((idiom) => (
            <Card key={idiom.id}>
              <CardContent className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{idiom.idiom}</h3>
                  <p className="text-sm text-gray-600">{idiom.meaning}</p>
                  {idiom.bangla_meaning && (
                    <p className="text-sm text-gray-500">{idiom.bangla_meaning}</p>
                  )}
                  {idiom.example && (
                    <p className="text-sm text-gray-500 italic">"{idiom.example}"</p>
                  )}
                  {idiom.notes && (
                    <p className="text-xs text-gray-400">Note: {idiom.notes}</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(idiom)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(idiom.id)}>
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
        onClose={() => { setModalOpen(false); setEditingIdiom(null) }}
        title={editingIdiom ? 'Edit Idiom' : 'Create Idiom'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Idiom"
            name="idiom"
            defaultValue={editingIdiom?.idiom || ''}
            required
          />
          <Input
            label="Meaning"
            name="meaning"
            defaultValue={editingIdiom?.meaning || ''}
            required
          />
          <Input
            label="Bangla Meaning"
            name="bangla_meaning"
            defaultValue={editingIdiom?.bangla_meaning || ''}
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Example</label>
            <textarea
              name="example"
              defaultValue={editingIdiom?.example || ''}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea
              name="notes"
              defaultValue={editingIdiom?.notes || ''}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => { setModalOpen(false); setEditingIdiom(null) }}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {editingIdiom ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
