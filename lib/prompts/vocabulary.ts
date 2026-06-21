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

export const AUTO_FILL_VOCAB = (word: string) => `
You are a vocabulary assistant. Given an English word, provide all the following fields.

Word: ${word}

CRITICAL FIELD INSTRUCTIONS:
- bangla_pronunciation: Write how the English word is pronounced in Bangla script (বাংলা লিপিতে ইংরেজি শব্দের উচ্চারণ). Example: for "Discrimination" write "ডিসক্রিমিনেশন", for "Beautiful" write "বিউটিফুল". This is NOT the Bangla translation of the meaning.
- meaning_bangla: The Bangla translation/meaning of the word (শব্দটির বাংলা অর্থ).
- All other fields should be in English.

Respond with ONLY the data block in this exact format:

[DATA]
meaning_english: <clear English definition>
meaning_bangla: <Bangla meaning of the word>
bangla_pronunciation: <English word pronounced in Bangla script like ডিসক্রিমিনেশন>
british_pronunciation: <British IPA or phonetic spelling>
american_pronunciation: <American IPA or phonetic spelling>
example: <one natural example sentence using the word>
synonyms: <3-5 synonyms, comma separated>
antonyms: <3-5 antonyms, comma separated>
notes: <brief usage notes, register, or common collocations>
[/DATA]

If a field is not applicable, leave it empty but keep the field name.
`

export const TRANSLATE_BANGLA = (word: string, meaning: string) => `
Translate and explain the word "${word}" (${meaning}) in Bangla:

1. Word in Bangla script
2. Meaning in Bangla
3. Pronunciation in Bangla
4. 3 example sentences with Bangla translations
5. Usage notes in Bangla
`
