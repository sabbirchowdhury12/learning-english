'use client'

import { useEffect, useState, useMemo } from 'react'
import { toast } from 'react-hot-toast'
import { Plus, Search, Heart, Edit, Trash2, Sparkles, Star, Volume2 } from 'lucide-react'
import { getVocabulary, createVocabulary, updateVocabulary, deleteVocabulary, toggleFavorite } from '@/actions/vocabulary'
import {
  vocabGenerateExample,
  vocabExplainMeaning,
  vocabGenerateSynonyms,
  vocabGenerateAntonyms,
  vocabCreatePractice,
  vocabTranslateBangla,
} from '@/actions/ai'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { EmptyState } from '@/components/ui/empty-state'
import { LoadingSpinner } from '@/components/ui/loading'
import { Badge } from '@/components/ui/badge'
import type { Vocabulary } from '@/types/database'

interface VocabFormFields {
  word: string
  meaningEnglish: string
  meaningBangla: string
  banglaPronunciation: string
  britishPronunciation: string
  americanPronunciation: string
  example: string
  synonyms: string
  antonyms: string
  notes: string
}

const emptyForm: VocabFormFields = {
  word: '',
  meaningEnglish: '',
  meaningBangla: '',
  banglaPronunciation: '',
  britishPronunciation: '',
  americanPronunciation: '',
  example: '',
  synonyms: '',
  antonyms: '',
  notes: '',
}

type AIActionType = 'example' | 'meaning' | 'synonyms' | 'antonyms' | 'practice' | 'translate'

const aiActionsList: { key: AIActionType; label: string }[] = [
  { key: 'example', label: 'Generate Example' },
  { key: 'meaning', label: 'Explain Meaning' },
  { key: 'synonyms', label: 'Generate Synonyms' },
  { key: 'antonyms', label: 'Generate Antonyms' },
  { key: 'practice', label: 'Create Practice Sentences' },
  { key: 'translate', label: 'Translate to Bangla' },
]

export default function VocabularyPage() {
  const [vocabulary, setVocabulary] = useState<Vocabulary[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  const [showFormModal, setShowFormModal] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingVocab, setEditingVocab] = useState<Vocabulary | null>(null)
  const [form, setForm] = useState<VocabFormFields>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const [expandedAI, setExpandedAI] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState<string | null>(null)
  const [aiResult, setAiResult] = useState('')
  const [showAIResult, setShowAIResult] = useState(false)
  const [aiResultTitle, setAiResultTitle] = useState('')

  useEffect(() => {
    loadVocabulary()
  }, [])

  async function loadVocabulary() {
    try {
      const data = await getVocabulary()
      setVocabulary(data)
    } catch {
      toast.error('Failed to load vocabulary')
    } finally {
      setLoading(false)
    }
  }

  const filteredVocab = useMemo(() => {
    let items = vocabulary
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter(
        (v) => v.word.toLowerCase().includes(q) || v.meaning_english.toLowerCase().includes(q),
      )
    }
    if (showFavoritesOnly) {
      items = items.filter((v) => v.is_favorite)
    }
    return items
  }, [vocabulary, searchQuery, showFavoritesOnly])

  function openCreateModal() {
    setFormMode('create')
    setEditingVocab(null)
    setForm(emptyForm)
    setShowFormModal(true)
  }

  function openEditModal(vocab: Vocabulary) {
    setFormMode('edit')
    setEditingVocab(vocab)
    setForm({
      word: vocab.word,
      meaningEnglish: vocab.meaning_english,
      meaningBangla: vocab.meaning_bangla || '',
      banglaPronunciation: vocab.bangla_pronunciation || '',
      britishPronunciation: vocab.british_pronunciation || '',
      americanPronunciation: vocab.american_pronunciation || '',
      example: vocab.example || '',
      synonyms: vocab.synonyms || '',
      antonyms: vocab.antonyms || '',
      notes: vocab.notes || '',
    })
    setShowFormModal(true)
  }

  function updateFormField(field: keyof VocabFormFields, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function buildFormData(): FormData {
    const fd = new FormData()
    fd.set('word', form.word)
    fd.set('meaning_english', form.meaningEnglish)
    fd.set('meaning_bangla', form.meaningBangla)
    fd.set('bangla_pronunciation', form.banglaPronunciation)
    fd.set('british_pronunciation', form.britishPronunciation)
    fd.set('american_pronunciation', form.americanPronunciation)
    fd.set('example', form.example)
    fd.set('synonyms', form.synonyms)
    fd.set('antonyms', form.antonyms)
    fd.set('notes', form.notes)
    return fd
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.word.trim() || !form.meaningEnglish.trim()) {
      toast.error('Word and English meaning are required')
      return
    }
    setSubmitting(true)
    try {
      const fd = buildFormData()
      if (formMode === 'create') {
        await createVocabulary(fd)
        toast.success('Vocabulary added successfully')
      } else if (editingVocab) {
        await updateVocabulary(editingVocab.id, fd)
        toast.success('Vocabulary updated successfully')
      }
      setShowFormModal(false)
      await loadVocabulary()
    } catch {
      toast.error(formMode === 'create' ? 'Failed to create vocabulary' : 'Failed to update vocabulary')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string, word: string) {
    if (!window.confirm(`Delete "${word}"?`)) return
    try {
      await deleteVocabulary(id)
      toast.success('Vocabulary deleted')
      await loadVocabulary()
    } catch {
      toast.error('Failed to delete vocabulary')
    }
  }

  async function handleToggleFavorite(vocab: Vocabulary) {
    try {
      await toggleFavorite(vocab.id, vocab.is_favorite)
      setVocabulary((prev) => prev.map((v) => (v.id === vocab.id ? { ...v, is_favorite: !v.is_favorite } : v)))
      toast.success(vocab.is_favorite ? 'Removed from favorites' : 'Added to favorites')
    } catch {
      toast.error('Failed to update favorite')
    }
  }

  async function handleAIAction(vocab: Vocabulary, action: AIActionType) {
    const key = `${vocab.id}:${action}`
    setAiLoading(key)
    try {
      let result = ''
      switch (action) {
        case 'example':
          result = await vocabGenerateExample(vocab.word, vocab.meaning_english)
          setAiResultTitle(`Example for "${vocab.word}"`)
          break
        case 'meaning':
          result = await vocabExplainMeaning(vocab.word)
          setAiResultTitle(`Meaning of "${vocab.word}"`)
          break
        case 'synonyms':
          result = await vocabGenerateSynonyms(vocab.word, vocab.meaning_english)
          setAiResultTitle(`Synonyms for "${vocab.word}"`)
          break
        case 'antonyms':
          result = await vocabGenerateAntonyms(vocab.word, vocab.meaning_english)
          setAiResultTitle(`Antonyms for "${vocab.word}"`)
          break
        case 'practice':
          result = await vocabCreatePractice(vocab.word)
          setAiResultTitle(`Practice Sentences for "${vocab.word}"`)
          break
        case 'translate':
          result = await vocabTranslateBangla(vocab.word, vocab.meaning_english)
          setAiResultTitle(`Bangla Translation of "${vocab.word}"`)
          break
      }
      setAiResult(result)
      setShowAIResult(true)
    } catch {
      toast.error('Failed to get AI response')
    } finally {
      setAiLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vocabulary</h1>
          <p className="text-gray-500 mt-1">Manage your vocabulary words</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Add Word
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search vocabulary..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <Button
          variant={showFavoritesOnly ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
        >
          <Heart className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
          Favorites
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filteredVocab.length === 0 ? (
        <EmptyState
          title="No vocabulary found"
          description={searchQuery || showFavoritesOnly ? 'Try a different search or clear filters' : 'Add your first vocabulary word to get started'}
          action={
            !searchQuery && !showFavoritesOnly ? (
              <Button onClick={openCreateModal}>
                <Plus className="w-4 h-4" />
                Add Word
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredVocab.map((vocab) => {
            const pronunciationItems = [
              ...(vocab.bangla_pronunciation ? [{ label: 'Bangla', value: vocab.bangla_pronunciation }] : []),
              ...(vocab.british_pronunciation ? [{ label: 'UK', value: vocab.british_pronunciation }] : []),
              ...(vocab.american_pronunciation ? [{ label: 'US', value: vocab.american_pronunciation }] : []),
            ]
            return (
              <Card key={vocab.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-semibold text-gray-900">{vocab.word}</h3>
                        <button
                          onClick={() => handleToggleFavorite(vocab)}
                          className="p-1 rounded hover:bg-gray-100 transition-colors"
                        >
                          <Star
                            className={`w-4 h-4 ${vocab.is_favorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                          />
                        </button>
                        {vocab.is_favorite && <Badge variant="warning">Favorite</Badge>}
                      </div>
                      <p className="text-gray-600 mt-1">{vocab.meaning_english}</p>
                      {vocab.meaning_bangla && (
                        <p className="text-sm text-gray-500 mt-0.5">{vocab.meaning_bangla}</p>
                      )}
                      {vocab.example && (
                        <p className="text-sm text-gray-400 mt-1 italic truncate">
                          &ldquo;{vocab.example}&rdquo;
                        </p>
                      )}
                      {pronunciationItems.length > 0 && (
                        <div className="flex items-center gap-3 mt-2">
                          <Volume2 className="w-3.5 h-3.5 text-gray-400" />
                          {pronunciationItems.map((p) => (
                            <span key={p.label} className="text-xs text-gray-500">
                              <span className="font-medium">{p.label}:</span> /{p.value}/
                            </span>
                          ))}
                        </div>
                      )}
                      {vocab.synonyms && (
                        <p className="text-xs text-gray-400 mt-1">
                          <span className="font-medium">Synonyms:</span> {vocab.synonyms}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 ml-4 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedAI(expandedAI === vocab.id ? null : vocab.id)}
                      >
                        <Sparkles className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEditModal(vocab)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(vocab.id, vocab.word)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {expandedAI === vocab.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        <span className="text-sm font-medium text-gray-700">AI Assistant</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {aiActionsList.map((action) => {
                          const isLoading = aiLoading === `${vocab.id}:${action.key}`
                          return (
                            <Button
                              key={action.key}
                              variant="secondary"
                              size="sm"
                              loading={isLoading}
                              onClick={() => handleAIAction(vocab, action.key)}
                            >
                              {action.label}
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={formMode === 'create' ? 'Add Vocabulary' : 'Edit Vocabulary'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Word *"
              value={form.word}
              onChange={(e) => updateFormField('word', e.target.value)}
              required
            />
            <Input
              label="Meaning (English) *"
              value={form.meaningEnglish}
              onChange={(e) => updateFormField('meaningEnglish', e.target.value)}
              required
            />
            <Input
              label="Meaning (Bangla)"
              value={form.meaningBangla}
              onChange={(e) => updateFormField('meaningBangla', e.target.value)}
            />
            <Input
              label="Bangla Pronunciation"
              value={form.banglaPronunciation}
              onChange={(e) => updateFormField('banglaPronunciation', e.target.value)}
            />
            <Input
              label="British Pronunciation"
              value={form.britishPronunciation}
              onChange={(e) => updateFormField('britishPronunciation', e.target.value)}
            />
            <Input
              label="American Pronunciation"
              value={form.americanPronunciation}
              onChange={(e) => updateFormField('americanPronunciation', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Example</label>
            <textarea
              value={form.example}
              onChange={(e) => updateFormField('example', e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Synonyms (comma separated)"
              value={form.synonyms}
              onChange={(e) => updateFormField('synonyms', e.target.value)}
            />
            <Input
              label="Antonyms (comma separated)"
              value={form.antonyms}
              onChange={(e) => updateFormField('antonyms', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => updateFormField('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowFormModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {formMode === 'create' ? 'Add Vocabulary' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showAIResult}
        onClose={() => setShowAIResult(false)}
        title={aiResultTitle}
        size="lg"
      >
        <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
          {aiResult}
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="secondary" onClick={() => setShowAIResult(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </div>
  )
}
