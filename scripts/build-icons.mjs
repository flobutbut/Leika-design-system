// Génère src/lib/icons/icons.ts : les pictogrammes de Leika, tirés de Material Symbols Rounded
// (Google, licence Apache 2.0), graisse 400, contour (variante « outline » quand elle existe).
// Pour ajouter une icône : une ligne dans ICONS (nom Leika → nom Iconify, voir
// https://fonts.google.com/icons?icon.style=Rounded ; suffixe -rounded ou -outline-rounded), puis `npm run icons`.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const ICONS = {
  // Navigation et structure (section « 02 · Icônes » du Figma).
  home: 'home-outline-rounded',
  'book-open': 'menu-book-outline-rounded',
  'file-text': 'description-outline-rounded',
  users: 'group-outline-rounded',
  user: 'person-outline-rounded',
  briefcase: 'work-outline-rounded',
  building: 'apartment-rounded',
  calendar: 'calendar-month-outline-rounded',
  chat: 'chat-outline-rounded',
  // Pleines : l'onglet choisi d'une barre d'onglets.
  'chat-fill': 'chat-rounded',
  'briefcase-fill': 'work-rounded',
  checkbox: 'check-box-outline-rounded',
  'checkbox-fill': 'check-box-rounded',
  mail: 'mail-outline-rounded',
  panel: 'view-sidebar-outline-rounded',
  kanban: 'view-kanban-outline-rounded',
  timeline: 'view-timeline-outline-rounded',
  'grid-view': 'grid-view-outline-rounded',
  'view-list': 'view-list-outline-rounded',
  filter: 'filter-alt-outline-rounded',
  palette: 'palette-outline-rounded',
  sun: 'light-mode-outline-rounded',
  moon: 'dark-mode-outline-rounded',
  'account-balance': 'account-balance-outline-rounded',
  maximize: 'open-in-full-rounded',
  'window-modal': 'dialogs-outline-rounded',
  'window-full': 'web-asset-outline-rounded',
  'window-panel': 'dock-to-right-outline-rounded',
  play: 'play-arrow-outline-rounded',
  layers: 'layers-outline-rounded',
  link: 'link-rounded',
  'external-link': 'open-in-new-rounded',
  eye: 'visibility-outline-rounded',
  lock: 'lock-outline-rounded',
  // Actions.
  plus: 'add-rounded',
  minus: 'remove-rounded',
  close: 'close-rounded',
  search: 'search-rounded',
  check: 'check-rounded',
  edit: 'edit-outline-rounded',
  trash: 'delete-outline-rounded',
  undo: 'undo-rounded',
  redo: 'redo-rounded',
  sync: 'sync-rounded',
  'menu-dot': 'more-horiz-rounded',
  // Directions.
  'chevron-down': 'keyboard-arrow-down-rounded',
  'chevron-right': 'chevron-right-rounded',
  'chevron-left': 'chevron-left-rounded',
  'arrow-right': 'arrow-forward-rounded',
  // Mise en forme d'un texte.
  'heading-1': 'format-h1-rounded',
  'heading-2': 'format-h2-rounded',
  bold: 'format-bold-rounded',
  italic: 'format-italic-rounded',
  'list-bulleted': 'format-list-bulleted-rounded',
  'list-numbered': 'format-list-numbered-rounded',
  quote: 'format-quote-outline-rounded',
  spellcheck: 'spellcheck-rounded',
  // États.
  alert: 'warning-outline-rounded',
  valid: 'check-circle-outline-rounded',
  clock: 'schedule-outline-rounded',
  bell: 'notifications-outline-rounded',
  star: 'star-outline-rounded',
  // Métier : adéquation entre un poste et la personne (deux ensembles qui se recoupent).
  fit: 'join-inner-rounded',
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const require = createRequire(import.meta.url);
  const set = JSON.parse(readFileSync(require.resolve('@iconify-json/material-symbols/icons.json'), 'utf8'));
  const size = set.height ?? set.info?.height ?? 24;
  // Un alias peut retourner ou pivoter l'icône dont il dérive : on applique la transformation.
  const resolve = (name) => {
    if (set.icons[name]) return set.icons[name];
    const alias = set.aliases?.[name];
    if (!alias) return null;
    const base = resolve(alias.parent);
    if (!base) return null;
    const t = [];
    if (alias.hFlip) t.push(`translate(${size} 0) scale(-1 1)`);
    if (alias.vFlip) t.push(`translate(0 ${size}) scale(1 -1)`);
    if (alias.rotate) t.push(`rotate(${alias.rotate * 90} ${size / 2} ${size / 2})`);
    return t.length ? { body: `<g transform="${t.join(' ')}">${base.body}</g>` } : base;
  };
  const entries = Object.entries(ICONS).map(([leika, la]) => {
    const icon = resolve(la);
    if (!icon) throw new Error(`Icône Material Symbols introuvable : ${la} (pour ${leika})`);
    return `  ${JSON.stringify(leika)}: ${JSON.stringify(icon.body)},`;
  });
  const out = [
    '// Généré par scripts/build-icons.mjs depuis Material Symbols Rounded (Google, Apache 2.0). Ne pas éditer.',
    `export const ICON_VIEWBOX = '0 0 ${size} ${size}';`,
    'export const ICONS = {',
    ...entries,
    '} as const;',
    'export type IconName = keyof typeof ICONS;',
    '',
  ].join('\n');
  writeFileSync(new URL('../src/lib/icons/icons.ts', import.meta.url), out);
  console.log(`${entries.length} icônes écrites.`);
}
