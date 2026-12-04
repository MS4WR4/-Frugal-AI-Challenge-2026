import type { VercelRequest, VercelResponse } from '@vercel/node';

/** Tells the client whether cloud generation is configured. Never reveals the key or model. */
export default function handler(req: VercelRequest, res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ ok: false });
    return;
  }
  res.status(200).json({
    ok: true,
    cloudConfigured: process.env.CLOUD_AI_ENABLED === 'true' && Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
}
