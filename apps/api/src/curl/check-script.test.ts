// The deployed-check script (scripts/curl-check.mjs): its pure helpers.
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

interface Script {
  shellSplit(line: string): string[];
  juryCommands(readme: string): string[];
  bodyProblems(body: string): string[];
  utf8Data(args: string[], win32?: boolean): { args: string[]; files: string[] };
}

const root = join(import.meta.dirname, '../../../..');
const script = (await import(pathToFileURL(join(root, 'scripts/curl-check.mjs')).href)) as Script;
const readme = readFileSync(join(root, 'README.md'), 'utf-8');
const ESC = String.fromCharCode(27);

describe('shellSplit', () => {
  it('splits like a shell: spaces, double and single quotes', () => {
    expect(script.shellSplit(`curl -s --data-urlencode "texte=l'étude de 2023" 'https://x.y/z'`)).toEqual([
      'curl',
      '-s',
      '--data-urlencode',
      "texte=l'étude de 2023",
      'https://x.y/z',
    ]);
  });
  it('refuses an unclosed quote', () => {
    expect(() => script.shellSplit('curl "oops')).toThrow(/Unclosed/);
  });
});

describe('juryCommands', () => {
  const commands = script.juryCommands(readme);
  it('are the README commands: curl-moi ça, then Data Detective', () => {
    expect(commands.length).toBeGreaterThanOrEqual(11);
    expect(commands.every((c) => c.startsWith('curl '))).toBe(true);
    expect(commands.every((c) => c.includes('https://YOUR-URL'))).toBe(true);
    for (const path of ['/salles', '/visite', '/verifier', '/registre', '/aide', '/api/enquete/regard-webb', '/expo/regard-webb/enquete']) {
      expect(commands.some((c) => c.endsWith(`https://YOUR-URL${path}`)), path).toBe(true);
    }
  });
  it('have no trailing comment and no duplicate', () => {
    expect(commands.some((c) => / # /.test(c))).toBe(false);
    expect(new Set(commands).size).toBe(commands.length);
  });
  it('never post a Data Detective decision', () => {
    const text = '## Data Detective\n- `curl -s -X POST https://YOUR-URL/api/enquete/regard-webb/decision`\n- `curl -s https://YOUR-URL/aide`';
    expect(commands.some((c) => c.includes('/decision'))).toBe(false);
    expect(script.juryCommands(text)).toEqual(['curl -s https://YOUR-URL/aide']);
  });
});

describe('bodyProblems', () => {
  it('accepts a plain screen', () => {
    expect(script.bodyProblems('  Bonjour\n  ═══\n')).toEqual([]);
  });
  it('finds an HTML tag, even a placeholder in angle brackets', () => {
    expect(script.bodyProblems('<div>x</div>\n')).toHaveLength(1);
    expect(script.bodyProblems('curl <site>/verifier\n')).toHaveLength(1);
  });
  it('finds a line of 81 columns, and counts accents once', () => {
    expect(script.bodyProblems(`${'é'.repeat(80)}\n`)).toEqual([]);
    expect(script.bodyProblems(`${'é'.repeat(81)}\n`)).toHaveLength(1);
  });
  it('colour codes do not count as columns', () => {
    expect(script.bodyProblems(`${ESC}[1;33m${'x'.repeat(80)}${ESC}[0m\n`)).toEqual([]);
  });
  it('allows the two exceptions: a long bare URL, the full POST /verifier command', () => {
    const url = `  https://${'a'.repeat(80)}.example.com/expo/x\n`;
    expect(script.bodyProblems(url)).toEqual([]);
    const post = `  ${ESC}[1mcurl -s --data-urlencode "texte=${'mot '.repeat(30)}" https://x.example.com/verifier${ESC}[0m\n`;
    expect(script.bodyProblems(post)).toEqual([]);
    expect(script.bodyProblems(`  curl -s ${'a'.repeat(90)} https://x.example.com/salles\n`)).toHaveLength(1);
  });
});

describe('utf8Data', () => {
  const args = ['-s', '--data-urlencode', 'texte=étude', '-d', 'mode=futur', 'https://x.y/verifier'];
  it('leaves everything alone off Windows, and ASCII data on Windows', () => {
    expect(script.utf8Data(args, false)).toEqual({ args, files: [] });
    expect(script.utf8Data(['-d', 'mode=futur', 'https://x.y'], true).args).toEqual(['-d', 'mode=futur', 'https://x.y']);
  });
  it('reads non-ASCII data from a UTF-8 file on Windows, the same request', () => {
    const { args: out, files } = script.utf8Data(args, true);
    try {
      const value = out[2] ?? '';
      expect(value.startsWith('texte@')).toBe(true);
      expect(readFileSync(value.slice('texte@'.length), 'utf8')).toBe('étude');
      expect(out.slice(3)).toEqual(args.slice(3));
      const plain = script.utf8Data(['-d', 'texte=é', 'u'], true);
      files.push(...plain.files);
      expect(readFileSync((plain.args[1] ?? '').slice(1), 'utf8')).toBe('texte=é');
    } finally {
      for (const dir of files) rmSync(dir, { recursive: true, force: true });
    }
    expect(files.every((d) => !existsSync(d))).toBe(true);
  });
});
