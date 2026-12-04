import type { VercelRequest, VercelResponse } from '@vercel/node';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const generateContent = vi.fn();
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent };
  },
  Type: { OBJECT: 'OBJECT', STRING: 'STRING', ARRAY: 'ARRAY' },
}));

import generate, { resetRateLimiterForTests } from '../../api/ai/generate';
import health from '../../api/ai/health';

function call(handler: (req: VercelRequest, res: VercelResponse) => unknown, method: string, body?: unknown, ip = '1.1.1.1') {
  const result: { status: number; json: Record<string, unknown> } = { status: 0, json: {} };
  const res = {
    setHeader: () => res,
    status: (code: number) => {
      result.status = code;
      return res;
    },
    json: (data: Record<string, unknown>) => {
      result.json = data;
      return res;
    },
  } as unknown as VercelResponse;
  const req = { method, body, headers: { 'x-forwarded-for': ip }, socket: {} } as unknown as VercelRequest;
  return Promise.resolve(handler(req, res)).then(() => result);
}

const valid = { question: 'Explique CRISPR', language: 'fr', detailLevel: 'standard', achievementIds: ['ach-2012-crispr'] };

beforeEach(() => {
  resetRateLimiterForTests();
  generateContent.mockReset();
  vi.stubEnv('CLOUD_AI_ENABLED', 'true');
  vi.stubEnv('GEMINI_API_KEY', 'test-key');
});
afterEach(() => vi.unstubAllEnvs());

describe('Gemini gateway configuration handling', () => {
  it('reports "not configured" without credentials and never leaks the key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    const h = await call(health, 'GET');
    expect(h.json.cloudConfigured).toBe(false);
    expect(JSON.stringify(h.json)).not.toContain('test-key');
    expect((await call(generate, 'POST', valid)).status).toBe(503);
    expect(generateContent).not.toHaveBeenCalled();
  });
  it('reports configured when enabled with a key', async () => {
    expect((await call(health, 'GET')).json.cloudConfigured).toBe(true);
  });
  it('rejects other methods and invalid input', async () => {
    expect((await call(generate, 'GET')).status).toBe(405);
    expect((await call(generate, 'POST', { ...valid, question: 'x'.repeat(501) })).status).toBe(400);
    expect((await call(generate, 'POST', { ...valid, achievementIds: [] })).status).toBe(400);
    expect((await call(generate, 'POST', { ...valid, language: 'xx' })).status).toBe(400);
    expect((await call(generate, 'POST', { ...valid, achievementIds: ['not-in-museum'] })).status).toBe(400);
    expect(generateContent).not.toHaveBeenCalled();
  });
  it('grounds the prompt in server-side museum evidence and filters citations', async () => {
    generateContent.mockResolvedValue({ text: JSON.stringify({ answer: 'Réponse <script>x</script>', citedAchievementIds: ['ach-2012-crispr', 'fake'] }) });
    const r = await call(generate, 'POST', valid);
    expect(r.status).toBe(200);
    expect(r.json.citedAchievementIds).toEqual(['ach-2012-crispr']);
    expect(String(r.json.answer)).not.toContain('<');
    const sent = generateContent.mock.calls[0]![0];
    expect(sent.contents).toContain('CRISPR');
    expect(sent.config.systemInstruction).toContain('ONLY');
  });
  it('turns upstream failures (quota, bad output) into a clean error', async () => {
    generateContent.mockRejectedValue(new Error('429 quota exceeded'));
    expect((await call(generate, 'POST', valid)).status).toBe(502);
    generateContent.mockResolvedValue({ text: 'not json' });
    expect((await call(generate, 'POST', valid)).status).toBe(502);
  });
  it('rate-limits a single client', async () => {
    generateContent.mockResolvedValue({ text: JSON.stringify({ answer: 'ok', citedAchievementIds: [] }) });
    let last = 0;
    for (let i = 0; i < 13; i++) last = (await call(generate, 'POST', valid, '9.9.9.9')).status;
    expect(last).toBe(429);
  });
});
