// The curl routes: content negotiation, base URL, colour, and the text screens.
import type { Express, NextFunction, Request, Response } from 'express';
import { getRooms } from '../data.js';
import { type Ctx, makeCtx } from './ansi.js';
import { renderNotFound } from './screens.js';

const TEXT_AGENTS = /^(curl|Wget|HTTPie|xh)\//;

/** True when the client should get plain text instead of the React app. */
export function wantsText(req: Request): boolean {
  if (req.query.format === 'texte') return true;
  if (TEXT_AGENTS.test(req.get('user-agent') ?? '')) return true;
  return req.accepts(['text/plain', 'text/html']) !== 'text/html';
}

/**
 * Base URL printed in commands. In production it is PUBLIC_URL (set when the
 * routes are registered), never the Host header.
 */
export function baseUrl(req: Request): string {
  const configured: unknown = req.app.locals.publicUrl;
  if (typeof configured === 'string') return configured;
  return `${req.protocol}://${req.get('host') ?? 'localhost'}`;
}

/** Colours are on unless the URL carries ?nocolor=1. */
export function colorFrom(req: Request): boolean {
  return req.query.nocolor !== '1';
}

export function ctxFrom(req: Request): Ctx {
  return makeCtx(baseUrl(req), colorFrom(req));
}

export function sendText(res: Response, status: number, body: string): void {
  res.vary('Accept').vary('User-Agent');
  res.status(status).type('text/plain; charset=utf-8').send(body);
}

export interface CurlDeps {
  /** Validated PUBLIC_URL (production), or undefined to use the Host header. */
  publicUrl?: string | undefined;
}

export function registerCurlRoutes(app: Express, deps: CurlDeps = {}): void {
  app.locals.publicUrl = deps.publicUrl;

  // Last: any other page asked by curl gets a text 404 with the commands;
  // browsers reach the SPA fallback.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || !wantsText(req)) {
      next();
      return;
    }
    sendText(res, 404, renderNotFound(ctxFrom(req), 'page', getRooms()));
  });
}
