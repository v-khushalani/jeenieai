import { GoogleGenAI, ApiError } from "npm:@google/genai@3.9.0";
import { geminiPayload, type GatewayMessage } from "./geminiPayload.ts";
export type { GatewayMessage } from "./geminiPayload.ts";

// Documented stable direct-Google model, independent of any hosting platform.
export const GEMINI_AI_MODEL = "gemini-3.5-flash";

export class GeminiAiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "GeminiAiError";
  }
}

export interface GatewayResult {
  text: string;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
  finishReason?: string;
  runId?: string;
}

export async function callGemini(options: {
  messages: GatewayMessage[];
  maxTokens?: number;
  temperature?: number;
}): Promise<GatewayResult> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) throw new GeminiAiError(503, "JEEnie AI is not configured.");
  const ai = new GoogleGenAI({ apiKey });
  const payload = geminiPayload(options.messages);
  try {
    // Consume one stream to completion; never automatically replay generation.
    const stream = await ai.models.generateContentStream({
      model: GEMINI_AI_MODEL,
      contents: payload.contents,
      config: {
        ...(payload.systemInstruction ? { systemInstruction: payload.systemInstruction } : {}),
        ...(options.maxTokens ? { maxOutputTokens: options.maxTokens } : {}),
        ...(options.temperature === undefined ? {} : { temperature: options.temperature }),
      },
    });
    let text = "";
    let usage: GatewayResult["usage"];
    let finishReason: string | undefined;
    let runId: string | undefined;
    for await (const chunk of stream) {
      text += chunk.text || "";
      if (chunk.usageMetadata) {
        usage = {
          prompt_tokens: chunk.usageMetadata.promptTokenCount,
          completion_tokens: chunk.usageMetadata.candidatesTokenCount,
        };
      }
      finishReason = chunk.candidates?.[0]?.finishReason || finishReason;
      runId = chunk.responseId || runId;
    }
    if (!text.trim()) throw new GeminiAiError(502, "JEEnie could not generate an answer. Please try again.");
    return { text: text.trim(), usage, runId, finishReason: finishReason === "MAX_TOKENS" ? "length" : finishReason };
  } catch (error) {
    if (error instanceof GeminiAiError) throw error;
    const status = error instanceof ApiError ? error.status : 502;
    // Never expose upstream request details or credentials to students.
    const message = status === 429 ? "JEEnie AI is busy. Please try again shortly."
      : status === 401 || status === 403 ? "JEEnie AI needs administrator attention."
      : "JEEnie could not answer right now. Please try again.";
    throw new GeminiAiError(status, message);
  }
}

export function gatewayErrorResponse(error: unknown) {
  const status = error instanceof GeminiAiError ? error.status : 500;
  const message = error instanceof GeminiAiError ? error.message : "JEEnie could not answer right now. Please try again.";
  return {
    status: status >= 400 && status < 600 ? status : 500,
    body: { error: message, response: message, content: "", suggestions: [],
      retryable: status === 429 || status >= 500,
      ...(status === 401 || status === 403 ? { requires: "admin_action" } : {}),
    },
  };
}
