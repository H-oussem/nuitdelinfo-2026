// The Vérificateur routes. The JSON API is mounted on /api; the curl routes
// (POST /verifier, GET /verifier, GET /methode) come next.
import { randomUUID } from 'node:crypto';
import express, { type Express, type Request, type Response } from 'express';
import { z } from 'zod';
import type { Analysis, DemoExample, Mode, MethodInfo, Verdict } from '@app/shared';
import { DEMOS, getDemo } from './demos.js';
import { extract } from './extract.js';
import { getMethodInfo } from './method.js';
import { evaluate } from './rules.js';
import { createRateLimiter } from './rate-limit.js';
import { HIGH_LEVEL_SENTENCE, WARNING_SENTENCE } from './wording.js';

export interface VerificateurOptions {
  /** Clock, injectable so tests are deterministic. */
  now?: () => Date;
  /** Requests per window; tests may lower it (default 10 per minute). */
  rateLimit?: { limit?: number; windowMs?: number };
}

export const MIN_CHARS = 20;
export const MAX_CHARS = 2000;

const requestSchema = z.object({
  texte: z.string().optional(),
  exemple: z.enum(['fiable', 'trompeur', 'incertain', 'futur']).optional(),
  mode: z.enum(['past', 'future']).optional(),
});

export function buildAnalysis(verdict: Verdict, at: Date): Analysis {
  return {
    ...verdict,
    id: randomUUID(),
    createdAt: at.toISOString(),
    // AI assistance is a later task: no key, no call, never in the verdict.
    ai: { state: 'off', claims: [] },
    disclaimer: `${WARNING_SENTENCE} ${HIGH_LEVEL_SENTENCE}`,
  };
}

/** The text to analyse, or null when it is missing or of the wrong length. */
function textToAnalyse(body: z.infer<typeof requestSchema>): string | null {
  const raw = body.texte?.trim() ? body.texte : getDemo(body.exemple ?? '')?.text;
  if (raw === undefined) return null;
  const text = raw.trim();
  return text.length >= MIN_CHARS && text.length <= MAX_CHARS ? text : null;
}

export function registerVerificateurRoutes(
  app: Express,
  options: VerificateurOptions = {},
): void {
  const now = options.now ?? (() => new Date());
  const limiter = createRateLimiter({
    limit: options.rateLimit?.limit ?? 10,
    windowMs: options.rateLimit?.windowMs ?? 60_000,
  });

  const analyse = (req: Request, res: Response): void => {
    const key = req.ip ?? 'unknown';
    if (!limiter.take(key)) {
      res
        .status(429)
        .json({ error: 'Trop de vérifications : réessayez dans une minute.' });
      return;
    }
    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Requête invalide : texte ou exemple.' });
      return;
    }
    const text = textToAnalyse(parsed.data);
    if (text === null) {
      res.status(400).json({
        error: `Le texte doit faire entre ${MIN_CHARS} et ${MAX_CHARS} caractères.`,
      });
      return;
    }
    const mode: Mode | undefined = parsed.data.mode;
    res.json(buildAnalysis(evaluate(extract(text), [], mode), now()));
  };

  app.post('/api/verifier', express.json({ limit: '64kb' }), analyse);

  app.get('/api/verifier/exemples', (_req, res) => {
    const examples: DemoExample[] = DEMOS.map((demo) => ({ ...demo }));
    res.json(examples);
  });

  app.get('/api/methode', (_req, res) => {
    const method: MethodInfo = getMethodInfo();
    res.json(method);
  });
}
