export const AUTO_FILL_IDIOM = (idiom: string) => `
You are an idioms expert. Given an English idiom, provide all the following fields.

Idiom: ${idiom}

Respond with ONLY the data block in this exact format:

[DATA]
meaning: <clear English meaning of the idiom>
bangla_meaning: <Bangla translation of the meaning>
example: <one natural example sentence using the idiom>
notes: <brief usage notes, origin, or context>
[/DATA]

If a field is not applicable, leave it empty but keep the field name.
`

export const GENERATE_RANDOM_IDIOM = () => `
You are an idioms expert. Generate a random English idiom with all details.

Respond with ONLY the data block in this exact format:

[DATA]
idiom: <a random English idiom>
meaning: <clear English meaning>
bangla_meaning: <Bangla translation of the meaning>
example: <one natural example sentence>
notes: <brief usage notes or origin>
[/DATA]
`
