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

export async function grammarChat(
  rule: { title: string; description: string; examples: string; common_mistakes: string; notes: string },
  history: { role: 'user' | 'assistant'; content: string }[],
  message: string,
) {
  const historyText = history.map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n')
  return ai.chatWithRule(rule.title, rule.description, rule.examples, rule.common_mistakes, rule.notes, historyText, message)
}

export async function grammarCreateFromChat(
  categoryName: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  message: string,
) {
  const historyText = history.map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n')
  return ai.createRuleFromChat(categoryName, historyText, message)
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

export async function vocabAutoFill(word: string) {
  return ai.autoFillVocab(word)
}

export async function idiomAutoFill(idiom: string) {
  return ai.autoFillIdiom(idiom)
}

export async function idiomGenerateRandom() {
  return ai.generateRandomIdiom()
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

export async function generateRandomText() {
  const fallback = [
    "The quick brown fox jumps over the lazy dog near the bank of the river.",
    "She opened the book and began to read the first chapter with great interest.",
    "Walking through the park in the morning is a wonderful way to start the day.",
    "The restaurant serves delicious Italian food, especially their homemade pasta.",
    "Scientists have discovered a new species of butterfly in the Amazon rainforest.",
    "Please remember to bring your passport and vaccination records to the appointment.",
    "The children played happily in the garden while their parents watched from the porch.",
    "Learning a new language opens up opportunities to connect with people from different cultures.",
    "The museum exhibition features paintings from the sixteenth century Renaissance period.",
    "He carefully adjusted the camera settings before taking a photograph of the sunset.",
  ]
  const { generatePracticeText } = await import('@/lib/ai')
  try {
    return await generatePracticeText()
  } catch {
    return fallback[Math.floor(Math.random() * fallback.length)]
  }
}
