export const ANALYZE_ARTICLE = (content: string, url: string) => `
Analyze the following article content and provide an educational breakdown for an English learner.

URL: ${url}
Content:
${content.slice(0, 8000)}

IMPORTANT: Return ONLY raw JSON. Do NOT wrap in markdown code blocks or add any text before/after.

Extract advanced and uncommon English words (IELTS/advanced level) for the vocabulary section — these should be words a learner is unlikely to know.

Provide a JSON response with exactly these keys:
{
  "summary": "A 3-4 sentence summary of the article",
  "vocabulary": [
    {"word": "word", "meaning": "simple english meaning", "banglaMeaning": "bangla meaning"}
  ],
  "idioms": [
    {"idiom": "idiom text", "meaning": "english meaning", "banglaMeaning": "bangla meaning", "example": "example from text"}
  ],
  "phrasalVerbs": [
    {"phrasalVerb": "verb", "meaning": "english meaning", "banglaMeaning": "bangla meaning", "example": "example from text"}
  ],
  "difficultSentences": [
    {"sentence": "complex sentence", "explanation": "breakdown and explanation", "banglaTranslation": "bangla translation"}
  ],
  "grammarPatterns": [
    {"pattern": "grammar structure name", "example": "example from text", "explanation": "how it works"}
  ]
}

Extract at least 5 vocabulary items, 3 idioms, 3 phrasal verbs, 3 difficult sentences, and 3 grammar patterns if present in the text.
`
