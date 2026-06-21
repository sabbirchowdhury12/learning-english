export const IMPROVE_EXPLANATION = (title: string, description: string) => `
Improve the following grammar explanation. Make it more detailed, clear, and educational.

Title: ${title}
Current Explanation: ${description}

Provide a comprehensive explanation with:
1. Clear definition
2. Key rules
3. Usage guidelines
4. Well-structured formatting
`

export const GENERATE_EXAMPLES = (title: string, description: string) => `
Generate 10 diverse examples for the following grammar topic:

Title: ${title}
Topic: ${description}

Provide:
- 10 varied, real-life example sentences
- Each example should demonstrate different aspects of the rule
- Keep examples practical and commonly used
`

export const GENERATE_PRACTICE_QUESTIONS = (title: string, description: string) => `
Generate 5 practice questions for the following grammar topic:

Title: ${title}
Topic: ${description}

Create:
- 5 engaging practice questions with varying difficulty
- Multiple choice format with 4 options each
- Include the correct answer and brief explanation for each
`

export const SIMPLIFY_CONTENT = (title: string, description: string) => `
Simplify the following grammar content for a beginner English learner:

Title: ${title}
Content: ${description}

Provide:
- Very simple explanation using basic vocabulary
- Short, clear sentences
- 3-4 simple examples
- Avoid technical grammar terms where possible
`

export const TRANSLATE_BANGLA = (title: string, description: string) => `
Translate and explain the following English grammar content in Bangla:

Title: ${title}
Content: ${description}

Provide:
- Title in Bangla
- Main explanation in Bangla
- Key rules in Bangla
- Examples in Bangla
- Keep the educational value intact
`
