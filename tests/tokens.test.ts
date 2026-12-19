// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error module JS sans types
import { flatten, render } from '../scripts/build-tokens.mjs';
import tokens from '../tokens/tokens.json';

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
const c = tokens.color;

describe('jetons', () => {
  it('tokens.css est à jour avec tokens.json (lancer npm run tokens)', () => {
    expect(css).toBe(render(tokens));
  });

  it('chaque jeton a une valeur', () => {
    for (const [path, token] of flatten(tokens)) {
      expect(token.$value, path.join('.')).toBeTruthy();
    }
  });

  it('les textes lisent à 4,5:1 au moins sur les fonds où ils apparaissent', () => {
    const pairs: [string, string, string][] = [
      ['texte / surface', c.foreground.neutral.default.$value, c.background.surface.default.$value],
      ['texte / canevas', c.foreground.neutral.default.$value, c.background.surface.muted.$value],
      ['secondaire / surface', c.foreground.neutral.muted.$value, c.background.surface.default.$value],
      ['secondaire / subtle (champs Filled)', c.foreground.neutral.muted.$value, c.background.surface.subtle.$value],
      ['secondaire / canevas (segmenté, chips)', c.foreground.neutral.muted.$value, c.background.surface.muted.$value],
      ['secondaire / ligne sélectionnée', c.foreground.neutral.muted.$value, c.background.state.selected.$value],
      ['danger : texte blanc', c.foreground.inverse.default.$value, c.background.danger.default.$value],
      ['inverse / action', c.foreground.inverse.default.$value, c.background.action.default.$value],
      ['erreur / fond erreur', c.foreground.status.error.$value, c.background.status.error.$value],
      ['réussite / fond réussite', c.foreground.status.success.$value, c.background.status.success.$value],
      ['avertissement / fond', c.foreground.status.warning.$value, c.background.status.warning.$value],
    ];
    for (const [name, fg, bg] of pairs) {
      expect(contrast(fg, bg), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('le focus se distingue à 3:1 au moins du fond de page', () => {
    for (const bg of [c.background.surface.default.$value, c.background.surface.muted.$value]) {
      expect(contrast(c.border.state.focus.$value, bg)).toBeGreaterThanOrEqual(3);
    }
  });
});
