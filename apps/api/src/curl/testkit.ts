// Helpers shared by the curl tests: line checks and a small curl parser.
import stringWidth from 'string-width';
import { stripAnsi } from './ansi.js';

/** The example host of the spec (39 characters, the spec says 40), and a 45-character one. */
export const HOST_SPEC = 'https://p01--musee--9xkq2m4h7v.code.run';
export const HOST_45 = `https://${'m'.repeat(37)}`;

const HTML_TAG = /<\/?[a-z!][^>]*>/i;
const BARE_URL = /^https?:\/\/\S+$/;
const POST_COMMAND = /^curl .*\/verifier$/;

/** Everything wrong with a text screen; empty when it is fine. */
export function problems(text: string): string[] {
  const found: string[] = [];
  if (!text.endsWith('\n')) found.push('does not end with a newline');
  if (text.normalize('NFC') !== text) found.push('not NFC');
  if (HTML_TAG.test(text)) found.push('contains an HTML tag');
  for (const raw of text.split('\n')) {
    const line = stripAnsi(raw);
    if (line.includes('\t')) found.push(`tab: ${line}`);
    if (line !== line.trimEnd()) found.push(`trailing space: ${JSON.stringify(line)}`);
    if (stringWidth(line) !== [...line].length) found.push(`wide character: ${line}`);
    const trimmed = line.trim();
    const bareUrl = BARE_URL.test(trimmed) && trimmed.length > 76;
    const postCommand = POST_COMMAND.test(trimmed);
    if (stringWidth(line) > 80 && !bareUrl && !postCommand) {
      found.push(`over 80 columns (${stringWidth(line)}): ${line}`);
    }
  }
  return found;
}

/** The `curl …` lines of a screen, without the │ prefix of /visite. */
export function commandsOf(text: string): string[] {
  return stripAnsi(text)
    .split('\n')
    .map((l) => l.replace(/^[\s│]+/, ''))
    .filter((l) => l.startsWith('curl '));
}

export interface ParsedCurl {
  method: 'GET' | 'POST';
  url: string;
  /** Form fields as the shell would send them (already URL-encoded). */
  body: string | null;
}

/** Splits a command like a POSIX shell would: quotes, no expansion. */
export function shellSplit(line: string): string[] {
  const words: string[] = [];
  let word = '';
  let inWord = false;
  let quote: string | null = null;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      else word += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      inWord = true;
    } else if (ch === ' ') {
      if (inWord) words.push(word);
      word = '';
      inWord = false;
    } else {
      word += ch;
      inWord = true;
    }
  }
  if (inWord) words.push(word);
  return words;
}

/** Parses `curl -s [-d x] [--data-urlencode x] URL` (what the screens print). */
export function parseCurl(line: string): ParsedCurl {
  const words = shellSplit(line);
  if (words[0] !== 'curl') throw new Error(`not a curl command: ${line}`);
  const fields: string[] = [];
  let url = '';
  for (let i = 1; i < words.length; i++) {
    const w = words[i] ?? '';
    if (w === '-s') continue;
    if (w === '-d') fields.push(words[++i] ?? '');
    else if (w === '--data-urlencode') {
      const [name = '', ...value] = (words[++i] ?? '').split('=');
      fields.push(`${name}=${encodeURIComponent(value.join('='))}`);
    } else if (w.startsWith('-')) throw new Error(`unknown curl option ${w} in: ${line}`);
    else url = w;
  }
  return {
    method: fields.length > 0 ? 'POST' : 'GET',
    url,
    body: fields.length > 0 ? fields.join('&') : null,
  };
}
