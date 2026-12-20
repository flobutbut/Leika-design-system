// Génère src/lib/icons/icons.ts : les pictogrammes de Leika, tirés de Line Awesome
// (bibliothèque d'Icons8, licence MIT). Pour ajouter une icône : une ligne dans ICONS
// (nom Leika → nom Line Awesome, voir https://icons8.com/line-awesome), puis `npm run icons`.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const ICONS = {
  // Navigation et structure (section « 02 · Icônes » du Figma).
  home: 'home-solid',
  'book-open': 'book-open-solid',
  'file-text': 'file-alt',
  users: 'users-solid',
  user: 'user',
  briefcase: 'briefcase-solid',
  building: 'building',
  calendar: 'calendar-alt',
  chat: 'comment-alt',
  mail: 'envelope',
  panel: 'columns-solid',
  kanban: 'columns-solid',
  timeline: 'stream-solid',
  'grid-view': 'th-large-solid',
  'view-list': 'list-solid',
  filter: 'filter-solid',
  palette: 'palette-solid',
  sun: 'sun',
  moon: 'moon',
  'account-balance': 'university-solid',
  maximize: 'expand-solid',
  'window-modal': 'window-restore',
  'window-full': 'window-maximize',
  'window-panel': 'columns',
  play: 'play-solid',
  layers: 'layer-group-solid',
  link: 'link-solid',
  'external-link': 'external-link-alt-solid',
  eye: 'eye',
  lock: 'lock-solid',
  // Actions.
  plus: 'plus-solid',
  minus: 'minus-solid',
  close: 'times-solid',
  search: 'search-solid',
  check: 'check-solid',
  edit: 'pen-solid',
  trash: 'trash-alt',
  undo: 'undo-solid',
  redo: 'redo-solid',
  sync: 'sync-solid',
  'menu-dot': 'ellipsis-h-solid',
  // Directions.
  'chevron-down': 'angle-down-solid',
  'chevron-right': 'angle-right-solid',
  'chevron-left': 'angle-left-solid',
  'arrow-right': 'arrow-right-solid',
  // États.
  alert: 'exclamation-triangle-solid',
  valid: 'check-circle',
  clock: 'clock',
  bell: 'bell',
  star: 'star',
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const require = createRequire(import.meta.url);
  const set = JSON.parse(readFileSync(require.resolve('line-awesome/lib/icons.json'), 'utf8'));
  const resolve = (name) => set.icons[name] ?? set.icons[set.aliases?.[name]?.parent];
  const entries = Object.entries(ICONS).map(([leika, la]) => {
    const icon = resolve(la);
    if (!icon) throw new Error(`Icône Line Awesome introuvable : ${la} (pour ${leika})`);
    return `  ${JSON.stringify(leika)}: ${JSON.stringify(icon.body)},`;
  });
  const out = [
    '// Généré par scripts/build-icons.mjs depuis Line Awesome (Icons8, MIT). Ne pas éditer.',
    `export const ICON_VIEWBOX = '0 0 ${set.info.height} ${set.info.height}';`,
    'export const ICONS = {',
    ...entries,
    '} as const;',
    'export type IconName = keyof typeof ICONS;',
    '',
  ].join('\n');
  writeFileSync(new URL('../src/lib/icons/icons.ts', import.meta.url), out);
  console.log(`${entries.length} icônes écrites.`);
}
