'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Edit, Trash2, Languages, Sparkles, Volume2, VolumeX, Loader2, Shuffle } from 'lucide-react'
import toast from 'react-hot-toast'
import { getIdioms, createIdiom, updateIdiom, deleteIdiom, searchIdioms } from '@/actions/idioms'
import { idiomAutoFill, idiomGenerateRandom } from '@/actions/ai'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { LoadingSpinner } from '@/components/ui/loading'
import type { Idiom } from '@/types/database'

interface IdiomFormFields {
  idiom: string
  meaning: string
  bangla_meaning: string
  example: string
  notes: string
}

const emptyForm: IdiomFormFields = {
  idiom: '',
  meaning: '',
  bangla_meaning: '',
  example: '',
  notes: '',
}

function parseIdiomData(text: string, prefix: string): Partial<IdiomFormFields> {
  const dataMatch = text.match(/\[DATA\]([\s\S]*?)\[\/DATA\]/)
  if (!dataMatch) return {}
  const block = dataMatch[1]
  const get = (key: string) => {
    const match = block.match(new RegExp(`^${key}:\\s*([\\s\\S]*?)$`, 'm'))
    return match ? match[1].trim() : ''
  }
  return {
    [prefix === 'idiom' ? 'idiom' : 'idiom']: get('idiom') || undefined,
    meaning: get('meaning'),
    bangla_meaning: get('bangla_meaning'),
    example: get('example'),
    notes: get('notes'),
  }
}

export default function IdiomsPage() {
  const [idioms, setIdioms] = useState<Idiom[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingIdiom, setEditingIdiom] = useState<Idiom | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<IdiomFormFields>(emptyForm)
  const [autoFilling, setAutoFilling] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)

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

  const speakIdiom = useCallback((text: string, id: string) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.9
    utterance.onstart = () => setSpeakingId(id)
    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)
    window.speechSynthesis.speak(utterance)
  }, [])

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
    if (!form.idiom.trim() || !form.meaning.trim()) {
      toast.error('Idiom and meaning are required')
      return
    }
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.set('idiom', form.idiom)
      formData.set('meaning', form.meaning)
      formData.set('bangla_meaning', form.bangla_meaning)
      formData.set('example', form.example)
      formData.set('notes', form.notes)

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

  const handleAutoFill = async () => {
    const idiom = form.idiom.trim()
    if (!idiom || idiom.length < 2) return
    setAutoFilling(true)
    try {
      const result = await idiomAutoFill(idiom)
      const data = parseIdiomData(result, 'idiom')
      if (data.meaning) {
        setForm((prev) => ({ ...prev, ...data }))
      }
    } catch {
      toast.error('Auto-fill failed. Try again.')
    } finally {
      setAutoFilling(false)
    }
  }

  const handleGenerateRandom = async () => {
    setGenerating(true)
    try {
      const result = await idiomGenerateRandom()
      const data = parseIdiomData(result, 'random')
      if (data.idiom && data.meaning) {
        setForm((prev) => ({ ...prev, ...data }))
      }
    } catch {
      toast.error('Failed to generate idiom')
    } finally {
      setGenerating(false)
    }
  }

  const openCreate = () => {
    setEditingIdiom(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (idiom: Idiom) => {
    setEditingIdiom(idiom)
    setForm({
      idiom: idiom.idiom,
      meaning: idiom.meaning,
      bangla_meaning: idiom.bangla_meaning || '',
      example: idiom.example || '',
      notes: idiom.notes || '',
    })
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
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900">{idiom.idiom}</h3>
                    <button
                      type="button"
                      onClick={() => speakIdiom(idiom.idiom, `idiom-${idiom.id}`)}
                      className="p-1 rounded hover:bg-gray-100 transition-colors"
                      title="Hear pronunciation"
                    >
                      {speakingId === `idiom-${idiom.id}` ? (
                        <VolumeX className="w-4 h-4 text-blue-500" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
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
          {!editingIdiom && (
            <div className="flex items-center gap-2 pb-2">
              <Button type="button" variant="secondary" size="sm" onClick={handleGenerateRandom} loading={generating}>
                <Shuffle className="w-4 h-4" />
                Random
              </Button>
            </div>
          )}
          <div className="space-y-1">
            <Input
              label="Idiom"
              value={form.idiom}
              onChange={(e) => setForm((prev) => ({ ...prev, idiom: e.target.value }))}
              required
            />
            {!editingIdiom && (
              <button
                type="button"
                onClick={handleAutoFill}
                disabled={autoFilling || form.idiom.trim().length < 2}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 disabled:text-gray-300 disabled:cursor-not-allowed"
              >
                {autoFilling ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                {autoFilling ? 'Filling...' : 'Auto Fill'}
              </button>
            )}
          </div>
          <Input
            label="Meaning"
            value={form.meaning}
            onChange={(e) => setForm((prev) => ({ ...prev, meaning: e.target.value }))}
            required
          />
          <Input
            label="Bangla Meaning"
            value={form.bangla_meaning}
            onChange={(e) => setForm((prev) => ({ ...prev, bangla_meaning: e.target.value }))}
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Example</label>
            <textarea
              value={form.example}
              onChange={(e) => setForm((prev) => ({ ...prev, example: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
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
