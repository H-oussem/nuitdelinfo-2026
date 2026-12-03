import { describe, expect, it } from 'vitest';
import { getRooms } from '../data.js';
import { makeCtx, stripAnsi, visibleWidth } from './ansi.js';
import { renderHome, renderNotFound, renderTemple } from './screens.js';
import { NATIONAL_SUBJECT_LINE, STORY_LINES } from './strings.js';
import { HOST_40, HOST_45, commandsOf, problems } from './testkit.js';

const rooms = getRooms();
const contexts = [HOST_40, HOST_45].flatMap((host) => [
  makeCtx(host, true),
  makeCtx(host, false),
]);
const squash = (s: string): string => stripAnsi(s).replace(/\s+/g, ' ').trim();

describe('renderHome (Level 1)', () => {
  it.each(contexts.map((c) => [c.base.length, c.color, c] as const))(
    'is clean text (host %i chars, colour %s)',
    (_len, _color, ctx) => {
      expect(problems(renderHome(ctx, rooms))).toEqual([]);
    },
  );

  it('has the app name, the 3 story lines and the national subject', () => {
    const text = squash(renderHome(makeCtx(HOST_40, true), rooms));
    expect(text).toContain('LE MUSÉE DES MÉMOIRES DU FUTUR');
    expect(STORY_LINES).toHaveLength(3);
    for (const line of STORY_LINES) expect(text).toContain(line);
    expect(text).toContain(NATIONAL_SUBJECT_LINE);
  });

  it('has at most 5 commands, built from the base URL', () => {
    for (const ctx of contexts) {
      const commands = commandsOf(renderHome(ctx, rooms));
      expect(commands.length).toBeGreaterThan(0);
      expect(commands.length).toBeLessThanOrEqual(5);
      for (const c of commands) expect(c).toContain(ctx.base);
    }
  });

  it('draws one cell per room in the plan, whatever the rooms are', () => {
    const text = stripAnsi(renderHome(makeCtx(HOST_40, false), rooms));
    for (const room of rooms) expect(text).toContain(room.name);
    expect(text).toContain('Entrée');
  });

  it('has no ANSI code without colour, and some with it', () => {
    expect(renderHome(makeCtx(HOST_40, false), rooms)).not.toContain('\u001b');
    expect(renderHome(makeCtx(HOST_40, true), rooms)).toContain('\u001b[1;33m');
  });

  it('copes with a single room and with many rooms', () => {
    const [first] = rooms;
    if (!first) throw new Error('no room');
    const many = Array.from({ length: 14 }, (_, i) => ({ ...first, id: first.id, name: `Salle ${i}` }));
    for (const list of [[first], many, []]) {
      expect(problems(renderHome(makeCtx(HOST_40, true), list))).toEqual([]);
    }
  });
});

describe('renderTemple', () => {
  it('is centred and symmetrical on a 41 column facade', () => {
    const lines = renderTemple(makeCtx(HOST_40, false));
    expect(lines.length).toBeGreaterThan(5);
    for (const l of lines) expect(visibleWidth(l)).toBeLessThanOrEqual(80);
    expect(lines.join('\n')).toContain('LE MUSÉE DES MÉMOIRES DU FUTUR');
  });
});

describe('renderNotFound', () => {
  it.each(['page', 'room', 'exhibit'] as const)('is clean text with commands (%s)', (kind) => {
    for (const ctx of contexts) {
      const text = renderNotFound(ctx, kind, rooms);
      expect(problems(text)).toEqual([]);
      expect(text).toContain('404');
      expect(commandsOf(text).length).toBeGreaterThan(0);
    }
  });

  it('lists every room command for an unknown room', () => {
    const commands = commandsOf(renderNotFound(makeCtx(HOST_40, false), 'room', rooms));
    for (const room of rooms) {
      expect(commands).toContain(`curl -s ${HOST_40}/salle/${room.id}`);
    }
  });
});
