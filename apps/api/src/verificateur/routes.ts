// The Vérificateur routes: the JSON API on /api, and the curl routes
// (POST /verifier, GET /verifier, GET /methode) in plain text, 80 columns.
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import express, { type Express, type Request, type Response } from 'express';
import { z } from 'zod';
import type {
  Analysis,
  DemoExample,
  Mode,
  MethodInfo,
  RegistreEntry,
  Verdict,
} from '@app/shared';
import { defaultWebDist } from '../app.js';
import { wrap } from '../render-text.js';
import { DEMOS, getDemo } from './demos.js';
import { extract, fold } from './extract.js';
import { getMethodInfo } from './method.js';
import { renderMethodText, renderRegistreText, renderVerdictText } from './explain.js';
import { createClaim, MemoryClaimStore, type ClaimStore } from './registre.js';
import { evaluate } from './rules.js';
import { createRateLimiter } from './rate-limit.js';
import { HIGH_LEVEL_SENTENCE, WARNING_SENTENCE } from './wording.js';

export interface VerificateurOptions {
  /** Built frontend (contains index.html); defaults to apps/web/dist. */
  webDist?: string;
  /** Clock, injectable so tests are deterministic. */
  now?: () => Date;
  /** Requests per window; tests may lower it (default 10 per minute). */
  rateLimit?: { limit?: number; windowMs?: number };
  /** Registre; a new in-memory one is created when omitted. */
  store?: ClaimStore;
  /** Admin token for DELETE /api/registre; defaults to ADMIN_TOKEN. */
  adminToken?: string;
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

/**
 * The mode given on curl: undefined when absent, null when it is not one of
 * passe|past|futur|future (accents accepted).
 */
function parseCurlMode(value: string): Mode | null | undefined {
  if (value.trim() === '') return undefined;
  const folded = fold(value.trim().toLowerCase());
  if (folded === 'passe' || folded === 'past') return 'past';
  if (folded === 'futur' || folded === 'future') return 'future';
  return null;
}

function usageLines(width = 80): string[] {
  return [
    ...wrap('Usage :', width),
    ...wrap('  curl --data-urlencode "texte=..." <site>/verifier', width),
    ...wrap('       [--data "mode=passe|past|futur|future"]', width),
    ...wrap(`Le texte fait entre ${MIN_CHARS} et ${MAX_CHARS} caractères.`, width),
  ];
}

function curlHelp(width = 80): string {
  const lines = [
    ...wrap('LE VÉRIFICATEUR · Musée des Mémoires du Futur', width),
    '='.repeat(44),
    '',
    ...wrap(
      'Collez un texte de 20 à 2000 caractères : nous donnons un niveau de ' +
        'preuve, jamais une vérité.',
      width,
    ),
    '',
    ...usageLines(width),
    '',
    ...wrap(
      'Deux modes : passé (niveau de preuve) et futur (plausibilité). Le mode ' +
        'se détecte, ou se choisit avec mode=.',
      width,
    ),
    ...wrap('Exemples : fiable, trompeur, incertain, futur.', width),
    ...wrap('Méthode complète : /methode', width),
    ...wrap(WARNING_SENTENCE, width),
    ...wrap(HIGH_LEVEL_SENTENCE, width),
  ];
  return `${lines.join('\n')}\n`;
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
  const webDist = options.webDist ?? defaultWebDist;
  const hasWeb = existsSync(resolve(webDist, 'index.html'));
  const limiter = createRateLimiter({
    limit: options.rateLimit?.limit ?? 10,
    windowMs: options.rateLimit?.windowMs ?? 60_000,
  });
  // The registre is an extension: in memory until PgClaimStore, so /registre
  // says it is temporary. An empty token means no admin reset at all.
  const store = options.store ?? new MemoryClaimStore();
  const adminToken = options.adminToken ?? process.env.ADMIN_TOKEN ?? '';

  /** Browsers get the app; everything else gets plain text. */
  const sendApp = (req: Request, res: Response): boolean => {
    const accept = req.get('accept') ?? '';
    if (!hasWeb || !accept.includes('text/html')) return false;
    res.sendFile('index.html', { root: webDist });
    return true;
  };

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
    const verdict = evaluate(extract(text), [], mode);
    const analysis = buildAnalysis(verdict, now());
    // Demo examples are never stored; the registre keeps excerpts only.
    if (parsed.data.exemple === undefined) {
      store.add(
        createClaim({
          id: analysis.id,
          at: new Date(analysis.createdAt),
          text,
          verdict,
          channel: 'web',
        }),
      );
    }
    res.json(analysis);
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

  app.get('/api/registre', (_req, res) => {
    const entries: RegistreEntry[] = store.list(50);
    res.json(entries);
  });

  // The admin reset, to clean the registre before the jury. No ADMIN_TOKEN
  // means the route does not exist (404), so /methode never promises it.
  app.delete('/api/registre', (req, res) => {
    if (adminToken === '') {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    if (req.get('authorization') !== `Bearer ${adminToken}`) {
      res.status(401).json({ error: 'Jeton administrateur invalide.' });
      return;
    }
    store.reset();
    res.status(204).end();
  });

  // curl-moi ça: the same verdict as the JSON route, rules only (0 AI call).
  const curlAnalyse = (req: Request, res: Response): void => {
    const send = (status: number, text: string): void => {
      res.status(status).type('text/plain; charset=utf-8').send(text);
    };
    if (!limiter.take(req.ip ?? 'unknown')) {
      send(429, `${wrap('Trop de vérifications : réessayez dans une minute.').join('\n')}\n`);
      return;
    }
    const body: unknown = req.body;
    let text = '';
    let rawMode = '';
    if (typeof body === 'string') {
      text = body;
    } else if (typeof body === 'object' && body !== null) {
      const fields = body as Record<string, unknown>;
      if (typeof fields.texte === 'string') text = fields.texte;
      if (typeof fields.mode === 'string') rawMode = fields.mode;
    }
    const usage = `${usageLines().join('\n')}\n`;
    const mode = parseCurlMode(rawMode);
    if (mode === null) {
      send(400, usage);
      return;
    }
    const trimmed = text.trim();
    if (trimmed.length < MIN_CHARS || trimmed.length > MAX_CHARS) {
      send(400, usage);
      return;
    }
    const verdict = evaluate(extract(trimmed), [], mode);
    store.add(
      createClaim({
        id: randomUUID(),
        at: now(),
        text: trimmed,
        verdict,
        channel: 'curl',
      }),
    );
    send(200, renderVerdictText(verdict));
  };

  app.post(
    '/verifier',
    express.urlencoded({ extended: false, limit: '64kb' }),
    express.text({ type: 'text/plain', limit: '64kb' }),
    curlAnalyse,
  );

  app.get('/verifier', (req, res) => {
    if (sendApp(req, res)) return;
    res.type('text/plain; charset=utf-8').send(curlHelp());
  });

  app.get('/methode', (req, res) => {
    if (sendApp(req, res)) return;
    res.type('text/plain; charset=utf-8').send(renderMethodText(getMethodInfo()));
  });

  app.get('/registre', (req, res) => {
    if (sendApp(req, res)) return;
    res.type('text/plain; charset=utf-8').send(renderRegistreText(store.list(50)));
  });
}
