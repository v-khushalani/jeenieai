import { afterEach, describe, expect, it, vi } from 'vitest';
const { generate } = vi.hoisted(() => ({generate: vi.fn()}));
vi.mock('npm:@google/genai@3.9.0', () => ({
  GoogleGenAI: class { models = {generateContentStream: generate}; },
  ApiError: class extends Error { status = 429; },
}));
import { callGemini, GeminiAiError, gatewayErrorResponse } from './ai-gateway';

afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
describe('direct Google streaming adapter', () => {
  it('consumes a single stream and preserves usage, truncation and token limits', async () => {
    vi.stubGlobal('Deno', {env:{get:()=> 'unit-test-key'}});
    generate.mockResolvedValue((async function* () {
      yield {text:'Answer ', responseId:'r1'};
      yield {text:'complete',usageMetadata:{promptTokenCount:4,candidatesTokenCount:3},candidates:[{finishReason:'MAX_TOKENS'}]};
    })());
    const result = await callGemini({messages:[{role:'user',content:'Q'}],maxTokens:1000,temperature:0.1});
    expect(result).toEqual({text:'Answer complete',usage:{prompt_tokens:4,completion_tokens:3},runId:'r1',finishReason:'length'});
    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate.mock.calls[0][0].config).toMatchObject({maxOutputTokens:1000,temperature:0.1});
  });
  it('fails closed without a provider key', async () => {
    vi.stubGlobal('Deno', {env:{get:()=> undefined}});
    await expect(callGemini({messages:[]})).rejects.toThrow('not configured');
    expect(generate).not.toHaveBeenCalled();
  });
  it('does not replay an ambiguous failure or expose provider request details', async () => {
    vi.stubGlobal('Deno', {env:{get:()=> 'unit-test-key'}});
    generate.mockRejectedValue(new Error('private upstream request'));
    await expect(callGemini({messages:[{role:'user',content:'Q'}]})).rejects.toThrow('could not answer');
    expect(generate).toHaveBeenCalledTimes(1);
    expect(gatewayErrorResponse(new GeminiAiError(403,'Needs attention')).body.requires).toBe('admin_action');
  });
});
