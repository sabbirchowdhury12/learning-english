'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Edit, Trash2, Sparkles, ExternalLink, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { getSentences, createSentence, updateSentence, deleteSentence, searchSentences } from '@/actions/sentences'
import { sentenceExplain, sentenceBreakdown, sentenceTranslate } from '@/actions/ai'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { LoadingSpinner } from '@/components/ui/loading'
import type { SavedSentence } from '@/types/database'

type FormData = {
  sentence: string
  bangla_meaning: string
  explanation: string
  source_url: string
  notes: string
}

const emptyForm: FormData = {
  sentence: '',
  bangla_meaning: '',
  explanation: '',
  source_url: '',
  notes: '',
}

export default function SavedSentencesPage() {
  const [sentences, setSentences] = useState<SavedSentence[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [aiModalOpen, setAiModalOpen] = useState(false)
  const [aiResult, setAiResult] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiTitle, setAiTitle] = useState('')
  const [expandedAi, setExpandedAi] = useState<string | null>(null)

  const fetchSentences = useCallback(async () => {
    try {
      setLoading(true)
      const data = searchQuery.trim()
        ? await searchSentences(searchQuery)
        : await getSentences()
      setSentences(data)
    } catch {
      toast.error('Failed to load sentences')
    } finally {
      setLoading(false)
    }
  }, [searchQuery])

  useEffect(() => {
    fetchSentences()
  }, [fetchSentences])

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  function openEditModal(item: SavedSentence) {
    setEditingId(item.id)
    setForm({
      sentence: item.sentence,
      bangla_meaning: item.bangla_meaning || '',
      explanation: item.explanation || '',
      source_url: item.source_url || '',
      notes: item.notes || '',
    })
    setModalOpen(true)
  }

  async function handleSave() {
    if (!form.sentence.trim()) {
      toast.error('Sentence is required')
      return
    }
    try {
      setSaving(true)
      const fd = new FormData()
      fd.set('sentence', form.sentence)
      fd.set('bangla_meaning', form.bangla_meaning)
      fd.set('explanation', form.explanation)
      fd.set('source_url', form.source_url)
      fd.set('notes', form.notes)

      if (editingId) {
        await updateSentence(editingId, fd)
        toast.success('Sentence updated')
      } else {
        await createSentence(fd)
        toast.success('Sentence created')
      }
      setModalOpen(false)
      fetchSentences()
    } catch {
      toast.error('Failed to save sentence')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this sentence?')) return
    try {
      await deleteSentence(id)
      toast.success('Sentence deleted')
      fetchSentences()
    } catch {
      toast.error('Failed to delete sentence')
    }
  }

  async function handleAiAction(action: 'explain' | 'breakdown' | 'translate', sentence: string) {
    try {
      setAiLoading(true)
      setAiResult('')
      const titles = {
        explain: 'Sentence Explanation',
        breakdown: 'Sentence Breakdown',
        translate: 'Translation',
      }
      setAiTitle(titles[action])
      setAiModalOpen(true)

      const actions = {
        explain: sentenceExplain,
        breakdown: sentenceBreakdown,
        translate: sentenceTranslate,
      }
      const result = await actions[action](sentence)
      setAiResult(result)
    } catch {
      toast.error('AI request failed')
      setAiModalOpen(false)
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Sentences</h1>
          <p className="text-gray-500 mt-1">Manage your saved English sentences</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Add Sentence
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search sentences..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : sentences.length === 0 ? (
        <EmptyState
          title="No sentences saved yet"
          description="Save sentences you come across while learning English to review them later."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              Add Your First Sentence
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {sentences.map((item) => (
            <Card key={item.id}>
              <CardContent className="py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-base font-semibold text-gray-900">{item.sentence}</p>
                    {item.bangla_meaning && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Bangla:</span> {item.bangla_meaning}
                      </p>
                    )}
                    {item.explanation && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Explanation:</span> {item.explanation}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-sm text-gray-500 italic">{item.notes}</p>
                    )}
                    {item.source_url && (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Source
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpandedAi(expandedAi === item.id ? null : item.id)}
                    >
                      <Sparkles className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEditModal(item)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {expandedAi === item.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Sparkles className="w-4 h-4 text-purple-500" />
                      AI Assistant
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleAiAction('explain', item.sentence)}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Explain Sentence
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleAiAction('breakdown', item.sentence)}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Breakdown Sentence
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleAiAction('translate', item.sentence)}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Translate Sentence
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Sentence' : 'Add Sentence'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Sentence"
            placeholder="Enter the English sentence"
            value={form.sentence}
            onChange={(e) => setForm({ ...form, sentence: e.target.value })}
          />
          <Input
            label="Bangla Meaning"
            placeholder="Enter the Bangla translation"
            value={form.bangla_meaning}
            onChange={(e) => setForm({ ...form, bangla_meaning: e.target.value })}
          />
          <Input
            label="Explanation"
            placeholder="Explanation of the sentence"
            value={form.explanation}
            onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          />
          <Input
            label="Source URL"
            placeholder="https://..."
            value={form.source_url}
            onChange={(e) => setForm({ ...form, source_url: e.target.value })}
          />
          <Input
            label="Notes"
            placeholder="Your personal notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>
              {editingId ? 'Update' : 'Create'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        title={aiTitle}
        size="lg"
      >
        {aiLoading ? (
          <div className="py-8">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
            {aiResult}
          </div>
        )}
      </Modal>
    </div>
  )
}
