// Génère src/lib/styles/tokens.css à partir de tokens/tokens.json.
// Une couleur qui change en sombre porte sa valeur dans $extensions.dark ; elle sort en light-dark().
// Les noms suivent les variables Figma : color.background.surface.default → --background-surface-default.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Ce qu'une famille de couleurs remplace : chaque rôle de l'accent, et les couleurs sémantiques qui le portent. */
export const ACCENT_ROLES = {
  default: ['background.action.default', 'border.action.default', 'foreground.action.default'],
  hover: ['background.action.hover', 'border.action.hover'],
  active: ['background.action.active', 'border.action.active', 'foreground.action.hover'],
  focus: ['border.state.focus'],
  selected: ['background.state.selected'],
};

export function flatten(node, path = []) {
  if (node && typeof node === 'object' && '$value' in node) return [[path, node]];
  return Object.entries(node)
    .filter(([key]) => !key.startsWith('$'))
    .flatMap(([key, child]) => flatten(child, [...path, key]));
}

export function cssName(path) {
  const [group, ...rest] = path;
  // color.* perd son préfixe pour coller aux noms Figma (background/…, foreground/…).
  const parts = group === 'color' ? rest : group === 'font' ? rest : [group, ...rest];
  return '--' + parts.join('-');
}

const themed = ({ $value, $extensions }) => ($extensions?.dark ? `light-dark(${$value}, ${$extensions.dark})` : $value);

/** Un bloc par famille. Le noir reprend les valeurs de base : posé sur un élément, il l'isole de la famille de la page. */
function accentBlocks(tokens) {
  const base = (name) => name.split('.').reduce((node, key) => node[key], tokens.color);
  const families = Object.entries(tokens.accent).filter(([name]) => !name.startsWith('$'));
  return [['black', null], ...families].flatMap(([name, family]) => [
    `[data-accent='${name}'] {`,
    ...Object.entries(ACCENT_ROLES).flatMap(([role, names]) =>
      names.map((n) => `  ${cssName(['color', ...n.split('.')])}: ${themed(family ? family[role] : base(n))};`),
    ),
    '}',
  ]);
}

export function render(tokens) {
  const lines = [];
  const textStyles = [];
  for (const [path, token] of flatten(tokens)) {
    if (path[0] === 'accent') continue;
    if (path[0] === 'text') {
      textStyles.push([path[1], token]);
      continue;
    }
    const comment = token.$description ? ` /* ${token.$description} */` : '';
    lines.push(`  ${cssName(path)}: ${themed(token)};${comment}`);
  }
  const classes = textStyles.map(([name, { $value: v, $description }]) =>
    [
      `/* ${$description} */`,
      `.leika-text-${name} {`,
      `  font-family: var(--family-${v.family});`,
      `  font-size: var(--size-${v.size});`,
      `  line-height: var(--line-height-${v.lineHeight});`,
      `  font-weight: var(--weight-${v.weight});`,
      `}`,
    ].join('\n'),
  );
  return [
    '/* Généré par scripts/build-tokens.mjs depuis tokens/tokens.json. Ne pas éditer. */',
    '/* Thème : clair ou sombre selon le système. data-theme="light" ou "dark" sur <html> force',
    '   l\'un des deux. Chaque couleur porte ses deux valeurs (light-dark) ; color-scheme choisit. */',
    ':root {',
    '  color-scheme: light dark;',
    ...lines,
    '}',
    ":root[data-theme='light'] {",
    '  color-scheme: light;',
    '}',
    ":root[data-theme='dark'] {",
    '  color-scheme: dark;',
    '}',
    '',
    '/* Famille de couleurs : data-accent sur <html>, ou sur un élément pour lui seul. Noir par défaut. */',
    ...accentBlocks(tokens),
    '',
    ...classes,
    '',
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = new URL('..', import.meta.url);
  const tokens = JSON.parse(readFileSync(new URL('tokens/tokens.json', root), 'utf8'));
  writeFileSync(new URL('src/lib/styles/tokens.css', root), render(tokens));
  console.log('tokens.css écrit.');
}
