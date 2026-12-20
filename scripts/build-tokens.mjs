// Génère src/lib/styles/tokens.css à partir de tokens/tokens.json.
// Une couleur qui change en sombre porte sa valeur dans $extensions.dark ; elle sort en light-dark().
// Les noms suivent les variables Figma : color.background.surface.default → --background-surface-default.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';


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

export function render(tokens) {
  const lines = [];
  const textStyles = [];
  for (const [path, token] of flatten(tokens)) {
    if (path[0] === 'text') {
      textStyles.push([path[1], token]);
      continue;
    }
    const comment = token.$description ? ` /* ${token.$description} */` : '';
    const dark = token.$extensions?.dark;
    const value = dark ? `light-dark(${token.$value}, ${dark})` : token.$value;
    lines.push(`  ${cssName(path)}: ${value};${comment}`);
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
