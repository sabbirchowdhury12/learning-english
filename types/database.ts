export interface GrammarCategory {
  id: string
  name: string
  slug: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface GrammarRule {
  id: string
  title: string
  slug: string
  category_id: string
  description: string
  examples: string
  common_mistakes: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Vocabulary {
  id: string
  word: string
  meaning_english: string
  meaning_bangla: string | null
  bangla_pronunciation: string | null
  british_pronunciation: string | null
  american_pronunciation: string | null
  example: string | null
  synonyms: string | null
  antonyms: string | null
  notes: string | null
  is_favorite: boolean
  created_at: string
  updated_at: string
}

export interface Idiom {
  id: string
  idiom: string
  meaning: string
  bangla_meaning: string | null
  example: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface PhrasalVerb {
  id: string
  phrasal_verb: string
  meaning: string
  bangla_meaning: string | null
  example: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface SavedSentence {
  id: string
  sentence: string
  bangla_meaning: string | null
  explanation: string | null
  source_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ArticleAnalysis {
  id: string
  url: string
  title: string | null
  summary: string
  vocabulary: string | null
  idioms: string | null
  phrasal_verbs: string | null
  difficult_sentences: string | null
  grammar_patterns: string | null
  created_at: string
}

export type Database = {
  public: {
    Tables: {
      grammar_categories: {
        Row: GrammarCategory
        Insert: Omit<GrammarCategory, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<GrammarCategory, 'id'>>
      }
      grammar_rules: {
        Row: GrammarRule
        Insert: Omit<GrammarRule, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<GrammarRule, 'id'>>
      }
      vocabulary: {
        Row: Vocabulary
        Insert: Omit<Vocabulary, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Vocabulary, 'id'>>
      }
      idioms: {
        Row: Idiom
        Insert: Omit<Idiom, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Idiom, 'id'>>
      }
      phrasal_verbs: {
        Row: PhrasalVerb
        Insert: Omit<PhrasalVerb, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<PhrasalVerb, 'id'>>
      }
      saved_sentences: {
        Row: SavedSentence
        Insert: Omit<SavedSentence, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<SavedSentence, 'id'>>
      }
      article_analyses: {
        Row: ArticleAnalysis
        Insert: Omit<ArticleAnalysis, 'id' | 'created_at'>
        Update: Partial<Omit<ArticleAnalysis, 'id'>>
      }
    }
  }
}
