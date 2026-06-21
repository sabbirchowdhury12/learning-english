-- English Learning Platform - Supabase Schema

CREATE TABLE IF NOT EXISTS grammar_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS grammar_rules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id UUID NOT NULL REFERENCES grammar_categories(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  examples TEXT,
  common_mistakes TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS vocabulary (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  word TEXT NOT NULL,
  meaning_english TEXT NOT NULL,
  meaning_bangla TEXT,
  bangla_pronunciation TEXT,
  british_pronunciation TEXT,
  american_pronunciation TEXT,
  example TEXT,
  synonyms TEXT,
  antonyms TEXT,
  notes TEXT,
  is_favorite BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS idioms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  idiom TEXT NOT NULL,
  meaning TEXT NOT NULL,
  bangla_meaning TEXT,
  example TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS phrasal_verbs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phrasal_verb TEXT NOT NULL,
  meaning TEXT NOT NULL,
  bangla_meaning TEXT,
  example TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_sentences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sentence TEXT NOT NULL,
  bangla_meaning TEXT,
  explanation TEXT,
  source_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS article_analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL,
  title TEXT,
  summary TEXT NOT NULL,
  vocabulary TEXT,
  idioms TEXT,
  phrasal_verbs TEXT,
  difficult_sentences TEXT,
  grammar_patterns TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Seed grammar categories
INSERT INTO grammar_categories (name, slug, description) VALUES
  ('Parts of Speech', 'parts-of-speech', 'Understanding the basic building blocks of English grammar'),
  ('Tense', 'tense', 'Verb tenses and their usage in different time contexts'),
  ('Verb', 'verb', 'Action words and their various forms'),
  ('Noun', 'noun', 'Naming words for people, places, things, and ideas'),
  ('Pronoun', 'pronoun', 'Words used to replace nouns'),
  ('Adjective', 'adjective', 'Words that describe or modify nouns'),
  ('Adverb', 'adverb', 'Words that modify verbs, adjectives, or other adverbs'),
  ('Article', 'article', 'Definite and indefinite articles (a, an, the)'),
  ('Preposition', 'preposition', 'Words showing relationships between nouns and other words'),
  ('Conjunction', 'conjunction', 'Connecting words that join clauses or sentences'),
  ('Voice', 'voice', 'Active and passive voice constructions'),
  ('Narration', 'narration', 'Direct and indirect speech rules'),
  ('Conditional Sentence', 'conditional-sentence', 'If-clauses and conditional structures'),
  ('Subject Verb Agreement', 'subject-verb-agreement', 'Rules for matching subjects with verbs')
ON CONFLICT (slug) DO NOTHING;
