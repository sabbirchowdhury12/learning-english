export const GENERATE_EXAMPLE = (word: string, meaning: string) => `
Generate 5 example sentences for the word "${word}" (meaning: ${meaning}).

Provide:
- 5 diverse example sentences
- Each sentence should demonstrate natural usage
- Vary the sentence structures
`

export const EXPLAIN_MEANING = (word: string) => `
Provide a detailed explanation of the word "${word}":

1. Part of speech
2. Detailed definition
3. Etymology (brief)
4. Usage notes
5. Common collocations
6. Register (formal/informal/neutral)
`

export const GENERATE_SYNONYMS = (word: string, meaning: string) => `
Generate 8-10 synonyms for the word "${word}" (meaning: ${meaning}).

For each synonym provide:
- The synonym word
- A brief explanation of nuance difference
- An example sentence
`

export const GENERATE_ANTONYMS = (word: string, meaning: string) => `
Generate 6-8 antonyms for the word "${word}" (meaning: ${meaning}).

For each antonym provide:
- The antonym word
- A brief explanation
- An example sentence
`

export const CREATE_PRACTICE_SENTENCES = (word: string) => `
Create 5 practice sentences using the word "${word}" at different difficulty levels:

- 1 Beginner sentence
- 2 Intermediate sentences
- 2 Advanced sentences

Also provide the Bangla translation for each sentence.
`

export const TRANSLATE_BANGLA = (word: string, meaning: string) => `
Translate and explain the word "${word}" (${meaning}) in Bangla:

1. Word in Bangla script
2. Meaning in Bangla
3. Pronunciation in Bangla
4. 3 example sentences with Bangla translations
5. Usage notes in Bangla
`
