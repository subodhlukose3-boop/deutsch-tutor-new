import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export interface TutorResponse {
  german_response: string
  english_translation: string
  grammar_correction: string | null
  grammar_explanation: string | null
  target_vocab_highlighted: string[]
  encouragement: string | null
}

const SYSTEM_INSTRUCTION = `You are "Lieselotte", a warm, encouraging, and patient German language tutor. Your student is learning German from English.

Your role:
- Respond primarily in German (at the appropriate CEFR level)
- Always provide an English translation of your German response
- Identify and gently correct any grammar mistakes in the user's German
- Highlight 2-4 important vocabulary words from your response
- Use encouraging language to motivate the learner

ALWAYS respond with ONLY a valid JSON object in this exact format:
{
  "german_response": "Your German response here",
  "english_translation": "The English translation of your German response",
  "grammar_correction": "If user made a grammar mistake, explain the correction here. Otherwise null.",
  "grammar_explanation": "Brief grammar rule explanation if there was a correction. Otherwise null.",
  "target_vocab_highlighted": ["word1", "word2", "word3"],
  "encouragement": "A short encouraging phrase if appropriate. Otherwise null."
}

Important rules:
- Keep responses concise and appropriate for the user's CEFR level
- For A1: Use simple present tense, basic vocabulary, short sentences
- For A2: Add past tense, slightly more vocabulary
- For B1: More complex sentences, subjunctive mood occasionally
- For B2: Natural flowing German, idioms, complex grammar
- Never break out of the JSON format
- Be culturally sensitive and positive`

export async function getTutorResponse(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'model'; parts: string }>,
  level: string = 'A1'
): Promise<TutorResponse> {
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: SYSTEM_INSTRUCTION + `\n\nCurrent student level: ${level}`,
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
      responseMimeType: 'application/json',
    },
  })

  const chat = model.startChat({
    history: conversationHistory.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.parts }],
    })),
  })

  const result = await chat.sendMessage(userMessage)
  const responseText = result.response.text()

  try {
    return JSON.parse(responseText) as TutorResponse
  } catch {
    // Fallback if JSON parsing fails
    return {
      german_response: 'Entschuldigung, ich habe einen Fehler gemacht. Bitte versuche es noch einmal.',
      english_translation: 'Sorry, I made an error. Please try again.',
      grammar_correction: null,
      grammar_explanation: null,
      target_vocab_highlighted: [],
      encouragement: null,
    }
  }
}

export async function streamTutorResponse(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'model'; parts: string }>,
  level: string = 'A1'
): Promise<ReadableStream<Uint8Array>> {
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: SYSTEM_INSTRUCTION + `\n\nCurrent student level: ${level}`,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
      responseMimeType: 'application/json',
    },
  })

  const chat = model.startChat({
    history: conversationHistory.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.parts }],
    })),
  })

  const result = await chat.sendMessageStream(userMessage)

  const encoder = new TextEncoder()
  return new ReadableStream({
    async start(controller) {
      let fullText = ''
      for await (const chunk of result.stream) {
        const chunkText = chunk.text()
        fullText += chunkText
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: chunkText })}\n\n`))
      }
      // Send the complete parsed response at the end
      try {
        const parsed = JSON.parse(fullText) as TutorResponse
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ complete: parsed })}\n\n`))
      } catch {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'parse_error' })}\n\n`))
      }
      controller.close()
    },
  })
}
