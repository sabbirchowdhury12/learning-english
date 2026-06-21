export const EXPLAIN_SENTENCE = (sentence: string) => `
Explain the following English sentence in detail:

Sentence: "${sentence}"

Provide:
1. Overall meaning
2. Grammar structure breakdown
3. Key vocabulary explained
4. Any idioms or phrases used
5. Register (formal/informal/neutral)
`

export const BREAKDOWN_SENTENCE = (sentence: string) => `
Break down the following English sentence word by word and phrase by phrase:

Sentence: "${sentence}"

For each word/phrase provide:
- Part of speech
- Meaning in simple English
- Role in the sentence

Also provide:
- Sentence structure diagram
- Clause analysis (main clause, subordinate clauses)
`

export const TRANSLATE_SENTENCE = (sentence: string) => `
Translate the following English sentence to Bangla and provide educational notes:

Sentence: "${sentence}"

Provide:
1. Bangla translation
2. Word-by-word translation
3. Grammar differences between English and Bangla
4. Pronunciation guide for the Bangla translation
`
