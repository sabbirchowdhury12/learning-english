export interface SearchResult {
  type: 'grammar' | 'vocabulary' | 'idiom' | 'phrasal_verb' | 'sentence'
  id: string
  title: string
  subtitle: string
  url: string
}

export interface AIServiceConfig {
  model?: string
  temperature?: number
  max_tokens?: number
}

export type GrammarCategorySlug =
  | 'parts-of-speech'
  | 'tense'
  | 'verb'
  | 'noun'
  | 'pronoun'
  | 'adjective'
  | 'adverb'
  | 'article'
  | 'preposition'
  | 'conjunction'
  | 'voice'
  | 'narration'
  | 'conditional-sentence'
  | 'subject-verb-agreement'
