'use server'

import * as ai from '@/lib/ai'

export async function grammarImproveExplanation(title: string, description: string) {
  return ai.improveGrammar(title, description)
}

export async function grammarGenerateExamples(title: string, description: string) {
  return ai.generateExamples(title, description)
}

export async function grammarGeneratePractice(title: string, description: string) {
  return ai.generatePracticeQuestions(title, description)
}

export async function grammarSimplify(title: string, description: string) {
  return ai.simplifyContent(title, description)
}

export async function grammarTranslateBangla(title: string, description: string) {
  return ai.translateGrammarToBangla(title, description)
}

export async function vocabGenerateExample(word: string, meaning: string) {
  return ai.generateVocabularyExample(word, meaning)
}

export async function vocabExplainMeaning(word: string) {
  return ai.explainWordMeaning(word)
}

export async function vocabGenerateSynonyms(word: string, meaning: string) {
  return ai.generateSynonyms(word, meaning)
}

export async function vocabGenerateAntonyms(word: string, meaning: string) {
  return ai.generateAntonyms(word, meaning)
}

export async function vocabCreatePractice(word: string) {
  return ai.createPracticeSentences(word)
}

export async function vocabTranslateBangla(word: string, meaning: string) {
  return ai.translateVocabularyToBangla(word, meaning)
}

export async function sentenceExplain(sentence: string) {
  return ai.explainSentence(sentence)
}

export async function sentenceBreakdown(sentence: string) {
  return ai.breakdownSentence(sentence)
}

export async function sentenceTranslate(sentence: string) {
  return ai.translateSentence(sentence)
}

export async function articleAnalyze(content: string, url: string) {
  return ai.analyzeArticle(content, url)
}
