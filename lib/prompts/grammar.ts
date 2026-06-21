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

export const CHAT_WITH_RULE = (
  title: string,
  description: string,
  examples: string,
  commonMistakes: string,
  notes: string,
  history: string,
  message: string,
) => `
You are a grammar teaching assistant helping a learner work with a grammar rule.

Current Rule:
- Title: ${title}
- Description: ${description}
- Examples: ${examples || 'Not provided'}
- Common Mistakes: ${commonMistakes || 'Not provided'}
- Notes: ${notes || 'Not provided'}

Conversation History:
${history}

User: ${message}

Respond helpfully and conversationally. If the user asks to modify the rule (refine, add examples, simplify, add notes, etc.), provide the updated content clearly.

If your response changes any part of the rule data, end with a block in this exact format:
[DATA]
title: <title>
description: <description>
examples: <examples>
common_mistakes: <common_mistakes>
notes: <notes>
[/DATA]

Only include the [DATA] block if the rule content actually changes. Keep the same values for fields that don't change.
`

export const CREATE_RULE_FROM_CHAT = (
  categoryName: string,
  history: string,
  message: string,
) => `
You are a grammar teaching assistant. You help create comprehensive grammar rules.

Step 1: Understand what the user wants.
Step 2: Generate a complete grammar rule.

Category: ${categoryName}

Conversation History:
${history}

User: ${message}

First respond conversationally about the rule you will create. Then end with a data block in this exact format:
[DATA]
title: <title>
slug: <slug>
description: <HTML description with explanation, rules, and usage guidelines>
examples: <HTML examples with 5-10 example sentences in bullet points>
common_mistakes: <HTML common mistakes section with 3-5 common errors>
notes: <HTML notes section with additional tips and exceptions>
[/DATA]

Make the description, examples, common_mistakes, and notes rich HTML content suitable for display.
`
