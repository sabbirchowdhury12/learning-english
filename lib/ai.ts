import OpenAI from 'openai'
import * as grammarPrompts from '@/lib/prompts/grammar'
import * as vocabularyPrompts from '@/lib/prompts/vocabulary'
import * as idiomsPrompts from '@/lib/prompts/idioms'
import * as readingPrompts from '@/lib/prompts/reading'
import * as sentencePrompts from '@/lib/prompts/sentence'
import type { AIServiceConfig } from '@/types'

let openai: OpenAI | null = null

function getAI() {
  if (openai) return openai

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey || apiKey === 'your_openai_api_key_here') {
    throw new Error('OpenAI API key is not configured. Set OPENAI_API_KEY in your .env file.')
  }

  openai = new OpenAI({ apiKey })
  return openai
}

const DEFAULT_CONFIG: AIServiceConfig = {
  model: 'gpt-4o-mini',
  temperature: 0.7,
  max_tokens: 2000,
}

async function callAI(prompt: string, config: AIServiceConfig = {}) {
  const ai = getAI()
  const { model, temperature, max_tokens } = { ...DEFAULT_CONFIG, ...config }
  const response = await ai.chat.completions.create({
    model: model!,
    messages: [{ role: 'user', content: prompt }],
    temperature,
    max_tokens,
  })
  return response.choices[0]?.message?.content || ''
}

export async function improveGrammar(title: string, description: string) {
  return callAI(grammarPrompts.IMPROVE_EXPLANATION(title, description), { max_tokens: 3000 })
}

export async function generateExamples(title: string, description: string) {
  return callAI(grammarPrompts.GENERATE_EXAMPLES(title, description), { max_tokens: 2000 })
}

export async function generatePracticeQuestions(title: string, description: string) {
  return callAI(grammarPrompts.GENERATE_PRACTICE_QUESTIONS(title, description), { max_tokens: 2500 })
}

export async function simplifyContent(title: string, description: string) {
  return callAI(grammarPrompts.SIMPLIFY_CONTENT(title, description), { max_tokens: 1500 })
}

export async function translateGrammarToBangla(title: string, description: string) {
  return callAI(grammarPrompts.TRANSLATE_BANGLA(title, description), { max_tokens: 2000 })
}

export async function chatWithRule(
  title: string,
  description: string,
  examples: string,
  commonMistakes: string,
  notes: string,
  history: string,
  message: string,
) {
  return callAI(
    grammarPrompts.CHAT_WITH_RULE(title, description, examples, commonMistakes, notes, history, message),
    { max_tokens: 4000 },
  )
}

export async function createRuleFromChat(
  categoryName: string,
  history: string,
  message: string,
) {
  return callAI(
    grammarPrompts.CREATE_RULE_FROM_CHAT(categoryName, history, message),
    { max_tokens: 4000 },
  )
}

export async function generateVocabularyExample(word: string, meaning: string) {
  return callAI(vocabularyPrompts.GENERATE_EXAMPLE(word, meaning))
}

export async function explainWordMeaning(word: string) {
  return callAI(vocabularyPrompts.EXPLAIN_MEANING(word), { max_tokens: 1500 })
}

export async function generateSynonyms(word: string, meaning: string) {
  return callAI(vocabularyPrompts.GENERATE_SYNONYMS(word, meaning))
}

export async function generateAntonyms(word: string, meaning: string) {
  return callAI(vocabularyPrompts.GENERATE_ANTONYMS(word, meaning))
}

export async function createPracticeSentences(word: string) {
  return callAI(vocabularyPrompts.CREATE_PRACTICE_SENTENCES(word), { max_tokens: 1500 })
}

export async function translateVocabularyToBangla(word: string, meaning: string) {
  return callAI(vocabularyPrompts.TRANSLATE_BANGLA(word, meaning), { max_tokens: 2000 })
}

export async function autoFillVocab(word: string) {
  return callAI(vocabularyPrompts.AUTO_FILL_VOCAB(word), { max_tokens: 2000 })
}

export async function autoFillIdiom(idiom: string) {
  return callAI(idiomsPrompts.AUTO_FILL_IDIOM(idiom), { max_tokens: 2000 })
}

export async function generateRandomIdiom() {
  return callAI(idiomsPrompts.GENERATE_RANDOM_IDIOM(), { max_tokens: 2000 })
}

export async function analyzeArticle(content: string, url: string) {
  return callAI(readingPrompts.ANALYZE_ARTICLE(content, url), { max_tokens: 4000, temperature: 0.3 })
}

export async function explainSentence(sentence: string) {
  return callAI(sentencePrompts.EXPLAIN_SENTENCE(sentence), { max_tokens: 1500 })
}

export async function breakdownSentence(sentence: string) {
  return callAI(sentencePrompts.BREAKDOWN_SENTENCE(sentence), { max_tokens: 2000 })
}

export async function generatePracticeText() {
  const { GENERATE_PRACTICE_TEXT } = await import('@/lib/prompts/pronunciation')
  return callAI(GENERATE_PRACTICE_TEXT, { temperature: 0.8, max_tokens: 100 })
}

export async function translateSentence(sentence: string) {
  return callAI(sentencePrompts.TRANSLATE_SENTENCE(sentence), { max_tokens: 1500 })
}
