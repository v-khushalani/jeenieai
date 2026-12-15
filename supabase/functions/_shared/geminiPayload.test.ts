import { describe, expect, it } from 'vitest';
import { geminiPayload } from './geminiPayload';

describe('direct Gemini native inputs', () => {
  it('keeps system instructions separate and preserves conversational roles', () => {
    const result = geminiPayload([{role:'system',content:'Be accurate'}, {role:'user',content:'Question'}, {role:'assistant',content:'Answer'}]);
    expect(result.systemInstruction).toBe('Be accurate');
    expect(result.contents).toEqual([{role:'user',parts:[{text:'Question'}]}, {role:'model',parts:[{text:'Answer'}]}]);
  });
  it('converts inline images without sending media to another host', () => {
    expect(geminiPayload([{role:'user',content:[{type:'image_url',image_url:{url:'data:image/png;base64,YQ=='}}]}]).contents[0].parts).toEqual([{inlineData:{mimeType:'image/png',data:'YQ=='}}]);
  });
  it('preserves recorded WebM audio in native inline data', () => {
    expect(geminiPayload([{role:'user',content:[{type:'input_audio',input_audio:{format:'webm',data:'YQ=='}}]}]).contents[0].parts).toEqual([{inlineData:{mimeType:'audio/webm',data:'YQ=='}}]);
  });
  it('rejects arbitrary image URLs rather than fetching untrusted destinations', () => {
    expect(() => geminiPayload([{role:'user',content:[{type:'image_url',image_url:{url:'https://example.com/private'}}]}])).toThrow('Unsupported image input');
  });
});
