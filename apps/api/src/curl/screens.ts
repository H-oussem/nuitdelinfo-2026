// The text screens of "curl-moi ça". Every renderer is a pure function: data
// in, string out (ending with a newline). Museum content comes from data.ts.
import type { Room } from '@app/shared';
import {
  type Ctx,
  type FooterCommand,
  type Style,
  centerVisible,
  footer,
  heading,
  paint,
  visibleWidth,
  wrapVisible,
} from './ansi.js';
import {
  FADING_LINE,
  NATIONAL_SUBJECT_LINE,
  NOT_FOUND,
  STORY_LINES,
  TEMPLE_CAPTION,
  TEMPLE_TITLE,
  VERIFY_EXAMPLE,
} from './strings.js';

const INDENT = '  ';

function finish(lines: string[]): string {
  return `${lines.join('\n')}\n`;
}

/** Centres a painted block in the 80 columns. */
function centered(ctx: Ctx, text: string, style?: Style): string {
  const left = Math.max(0, Math.floor((ctx.width - visibleWidth(text)) / 2));
  return ' '.repeat(left) + (style ? paint(ctx, style, text) : text);
}

/** The museum facade: a Roman temple in Unicode, 41 columns wide. */
export function renderTemple(ctx: Ctx): string[] {
  const posts = '║' + '  ┃  ║'.repeat(6);
  const rows = [
    ' '.repeat(3) + '_'.repeat(35),
    ' '.repeat(2) + '/' + ' '.repeat(35) + '\\',
    ' ' + '/' + centerVisible(TEMPLE_TITLE, 37) + '\\',
    '/' + '_'.repeat(39) + '\\',
    ...[0, 1, 2].map(() => ' '.repeat(2) + posts),
    '▀'.repeat(41),
  ];
  const offset = ' '.repeat(Math.floor((ctx.width - 41) / 2));
  return [
    ...rows.map((r) => offset + paint(ctx, 'gold', r)),
    centered(ctx, TEMPLE_CAPTION, 'muted'),
  ];
}

/** The small "plan du musée": the rooms side by side, one entrance. */
export function renderPlan(ctx: Ctx, rooms: Room[]): string[] {
  if (rooms.length === 0) return [];
  const edge = (s: string): string => paint(ctx, 'frame', s);
  const cell = Math.max(...rooms.map((r) => visibleWidth(r.name))) + 2;
  const perRow = Math.max(1, Math.floor((ctx.width - 6) / (cell + 1)));
  const out: string[] = [];
  for (let i = 0; i < rooms.length; i += perRow) {
    const chunk = rooms.slice(i, i + perRow);
    const bar = '─'.repeat(cell);
    const half = Math.floor(cell / 2);
    const door = `${bar.slice(0, half)}┬${bar.slice(half + 1)}`;
    out.push(INDENT + edge(`┌${chunk.map(() => bar).join('┬')}┐`));
    out.push(
      INDENT +
        edge('│') +
        chunk.map((r) => centerVisible(r.name, cell)).join(edge('│')) +
        edge('│'),
    );
    out.push(INDENT + edge(`└${chunk.map(() => door).join('┴')}┘`));
    if (i + perRow >= rooms.length && chunk.length >= 3) {
      const centers = chunk.map((_, k) => 1 + k * (cell + 1) + half);
      const first = centers[0] ?? 0;
      const last = centers[centers.length - 1] ?? 0;
      const cells = Array.from({ length: last - first + 1 }, () => '─');
      for (const c of centers) cells[c - first] = '┴';
      cells[0] = '└';
      cells[cells.length - 1] = '┘';
      const label = ' Entrée ';
      const at = Math.floor((cells.length - label.length) / 2);
      // The label may sit on the middle connector, never on another one.
      const middle = centers.length % 2 === 1 ? centers[(centers.length - 1) / 2] : undefined;
      const clear = centers.every(
        (c) => c === middle || c - first < at || c - first >= at + label.length,
      );
      const left = cells.slice(0, clear ? at : cells.length).join('');
      const right = clear ? cells.slice(at + label.length).join('') : '';
      out.push(
        INDENT + ' '.repeat(first) + edge(left) + (clear ? label : '') + edge(right),
      );
    }
  }
  return out;
}

/** Quote the commands printed for the interaction (Level 3). */
export function verifyCommand(): FooterCommand {
  return {
    label: 'Vérifier un souvenir (il apparaît ensuite au registre)',
    path: '/verifier',
    flags: `-d "texte=${VERIFY_EXAMPLE}"`,
  };
}

/** `/` : the home screen (Level 1). At most 5 commands. */
export function renderHome(ctx: Ctx, rooms: Room[]): string {
  const subject = wrapVisible(NATIONAL_SUBJECT_LINE, ctx.width - 4);
  const plan = renderPlan(ctx, rooms);
  return finish([
    ...renderTemple(ctx),
    '',
    ...STORY_LINES.map((l) => INDENT + l),
    '',
    ...subject.map((l) => INDENT + l),
    '',
    centered(ctx, FADING_LINE, 'gold'),
    ...(plan.length > 0 ? ['', INDENT + paint(ctx, 'gold', 'PLAN DU MUSÉE'), ...plan] : []),
    '',
    ...footer(ctx, [
      { label: `Le plan du musée : les ${rooms.length} salles`, path: '/salles' },
      { label: 'La visite guidée, étape par étape', path: '/visite' },
      verifyCommand(),
      { label: 'Le registre des souvenirs en attente', path: '/registre' },
      { label: 'Toutes les commandes et astuces', path: '/aide' },
    ]),
  ]);
}

/** A text 404 for an unknown page, room or exhibit. */
export function renderNotFound(
  ctx: Ctx,
  kind: 'page' | 'room' | 'exhibit',
  rooms: Room[],
): string {
  const commands: FooterCommand[] = [{ label: "L'accueil", path: '/' }];
  if (kind === 'room') {
    for (const room of rooms) {
      commands.push({ label: `Entrer dans la salle ${room.name}`, path: `/salle/${room.id}` });
    }
  }
  if (kind === 'exhibit') {
    commands.push({ label: 'Le plan du musée', path: '/salles' });
    commands.push({ label: 'La visite guidée', path: '/visite' });
  }
  commands.push({ label: 'Toutes les commandes', path: '/aide' });
  return finish([
    ...heading(ctx, `404 · ${NOT_FOUND[kind].title}`),
    ...wrapVisible(NOT_FOUND.text, ctx.width - 4).map((l) => INDENT + l),
    '',
    ...footer(ctx, commands),
  ]);
}
