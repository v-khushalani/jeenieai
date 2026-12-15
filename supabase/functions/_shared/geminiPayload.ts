import type { Content, Part } from "npm:@google/genai@3.9.0";

export interface GatewayMessage {
  role: "system" | "user" | "assistant";
  content: unknown;
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' ? value as Record<string, unknown> : {};
}

function partsOf(content: unknown): Part[] {
  if (typeof content === 'string') return [{ text: content }];
  if (!Array.isArray(content)) throw new Error('Unsupported AI message content.');
  return content.map((value): Part => {
    const part = record(value);
    if (part.type === 'text' && typeof part.text === 'string') return { text: part.text };
    if (part.type === 'image_url') {
      const url = record(part.image_url).url;
      const match = typeof url === 'string' ? /^data:(image\/[\w.+-]+);base64,([\s\S]+)$/.exec(url) : null;
      // Existing uploads are inline. Do not fetch arbitrary student-controlled URLs.
      if (!match) throw new Error('Unsupported image input.');
      return { inlineData: { mimeType: match[1], data: match[2] } };
    }
    if (part.type === 'input_audio') {
      const audio = record(part.input_audio);
      if (typeof audio.data !== 'string' || !audio.data) throw new Error('Missing audio input.');
      const format = typeof audio.format === 'string' ? audio.format.toLowerCase() : 'webm';
      const mimeTypes: Record<string, string> = { wav: 'audio/wav', mp3: 'audio/mpeg', mpeg: 'audio/mpeg', mp4: 'audio/mp4', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', flac: 'audio/flac', webm: 'audio/webm' };
      const mimeType = mimeTypes[format];
      if (!mimeType) throw new Error('Unsupported audio format.');
      return { inlineData: { mimeType, data: audio.data } };
    }
    throw new Error('Unsupported AI input type.');
  });
}

export function geminiPayload(messages: GatewayMessage[]): { systemInstruction: string; contents: Content[] } {
  const system: string[] = [];
  const contents: Content[] = [];
  for (const message of messages) {
    const parts = partsOf(message.content);
    if (message.role === 'system') {
      system.push(parts.map(part => part.text || '').join('\n'));
    } else contents.push({ role: message.role === 'assistant' ? 'model' : 'user', parts });
  }
  return { systemInstruction: system.join('\n\n'), contents };
}
