// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error module JS sans types
import { ACCENT_ROLES, flatten, render } from '../scripts/build-tokens.mjs';
import tokens from '../tokens/tokens.json';
import { ACCENTS } from '../src/lib/accents';

const css = readFileSync(new URL('../src/lib/styles/tokens.css', import.meta.url), 'utf8');

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}
/** Un voile #rrggbbaa posé sur un fond opaque. */
function over(veil: string, bg: string) {
  const at = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  const a = at(veil, 7) / 255;
  return '#' + [1, 3, 5].map((i) => Math.round(at(veil, i) * a + at(bg, i) * (1 - a)).toString(16).padStart(2, '0')).join('');
}
const c = tokens.color as any;

describe('jetons', () => {
  it('tokens.css est à jour avec tokens.json (lancer npm run tokens)', () => {
    expect(css).toBe(render(tokens));
  });

  it('chaque style de texte pointe vers des jetons existants', () => {
    const f = tokens.font as Record<string, Record<string, unknown>>;
    for (const [name, style] of Object.entries(tokens.text)) {
      if (name.startsWith('$')) continue;
      const v = (style as { $value: { family: string; size: string; lineHeight: string; weight: string } }).$value;
      expect(f.family![v.family], `${name} : famille`).toBeDefined();
      expect(f.size![v.size], `${name} : taille`).toBeDefined();
      expect(f['line-height']![v.lineHeight], `${name} : interligne`).toBeDefined();
      expect(f.weight![v.weight], `${name} : graisse`).toBeDefined();
    }
  });

  it('chaque jeton a une valeur', () => {
    for (const [path, token] of flatten(tokens)) {
      expect(token.$value, path.join('.')).toBeTruthy();
    }
  });

  type Token = { $value: string; $extensions?: { dark?: string } };
  const modes = {
    clair: (t: Token) => t.$value,
    sombre: (t: Token) => t.$extensions?.dark ?? t.$value,
  };

  it('chaque couleur sémantique a sa valeur sombre (palette et on-color exceptées)', () => {
    for (const [path, token] of flatten(tokens.color)) {
      if (path[0] === 'palette' || path[1] === 'on-color') continue;
      expect((token as Token).$extensions?.dark, path.join('.')).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);
    }
  });

  const families = Object.entries(tokens.accent).filter(([name]) => !name.startsWith('$')) as unknown as [string, Record<string, Token>][];

  it('chaque famille de couleurs est exportée, et porte ses rôles en clair et en sombre', () => {
    expect(ACCENTS.map((a) => a.id)).toEqual(['black', ...families.map(([name]) => name)]);
    for (const [name, family] of families) {
      for (const role of Object.keys(ACCENT_ROLES)) {
        expect(family[role]?.$value, `${name} ${role}`).toMatch(/^#[0-9a-f]{6}$/);
        expect(family[role]?.$extensions?.dark, `${name} ${role} sombre`).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  for (const [mode, v] of Object.entries(modes)) {
    it.each(families)(`${mode} : la famille %s se lit partout où l'accent apparaît`, (_, family) => {
      for (const role of ['default', 'hover', 'active']) {
        expect(contrast(v(c.foreground.inverse.default), v(family[role]!)), `texte / ${role}`).toBeGreaterThanOrEqual(4.5);
      }
      // Bouton secondaire : le texte prend l'accent, posé sur la surface ou le canevas, puis sous le voile de survol.
      for (const bg of ['default', 'muted']) {
        const page = v(c.background.surface[bg]);
        expect(contrast(v(family.default!), page), `secondaire / ${bg}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(v(family.active!), over(v(c.background.state.hover), page)), `secondaire survolé / ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
      for (const text of ['default', 'muted']) {
        expect(contrast(v(c.foreground.neutral[text]), v(family.selected!)), `${text} / sélection`).toBeGreaterThanOrEqual(4.5);
      }
      for (const bg of ['default', 'muted']) {
        for (const role of ['default', 'focus']) {
          expect(contrast(v(family[role]!), v(c.background.surface[bg])), `${role} / ${bg}`).toBeGreaterThanOrEqual(3);
        }
      }
    });

    it(`${mode} : les textes lisent à 4,5:1 au moins sur les fonds où ils apparaissent`, () => {
      const pairs: [string, Token, Token][] = [
        ['texte / surface', c.foreground.neutral.default, c.background.surface.default],
        ['texte / canevas', c.foreground.neutral.default, c.background.surface.muted],
        ['secondaire / surface', c.foreground.neutral.muted, c.background.surface.default],
        ['secondaire / subtle (champs Filled)', c.foreground.neutral.muted, c.background.surface.subtle],
        ['secondaire / canevas (segmenté, chips)', c.foreground.neutral.muted, c.background.surface.muted],
        ['secondaire / ligne sélectionnée', c.foreground.neutral.muted, c.background.state.selected],
        ['danger : texte blanc', c.foreground['on-color'].default, c.background.danger.default],
        ['inverse / action', c.foreground.inverse.default, c.background.action.default],
        ['inverse / inverse', c.foreground.inverse.default, c.background.surface.inverse],
        ['erreur / fond erreur', c.foreground.status.error, c.background.status.error],
        ['réussite / fond réussite', c.foreground.status.success, c.background.status.success],
        ['avertissement / fond', c.foreground.status.warning, c.background.status.warning],
        ['erreur / surface', c.foreground.status.error, c.background.surface.default],
      ];
      for (const [name, fg, bg] of pairs) {
        expect(contrast(v(fg), v(bg)), name).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${mode} : le focus se distingue à 3:1 au moins du fond de page`, () => {
      for (const bg of [c.background.surface.default, c.background.surface.muted]) {
        expect(contrast(v(c.border.state.focus), v(bg))).toBeGreaterThanOrEqual(3);
      }
    });

    it(`${mode} : la pastille d'un interrupteur se voit sur son rail`, () => {
      // En clair, l'ombre détache la pastille blanche ; en sombre l'ombre ne se voit plus, le contraste doit suffire.
      if (mode === 'sombre') {
        expect(contrast(v(c.background.control.thumb), v(c.background.control.track))).toBeGreaterThanOrEqual(3);
      }
      expect(contrast(v(c.foreground.inverse.default), v(c.background.action.active))).toBeGreaterThanOrEqual(3);
    });
  }
});
