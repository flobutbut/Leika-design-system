# Leika

Design system personnel : jetons et composants de base en Svelte 5. Il sert d'abord à la
plateforme de suivi de recherche d'emploi, et pourra servir à pure-watch ensuite.

Leika ne contient ni layout ni écran : seulement ce qui se répète d'un projet à l'autre.
Chaque projet compose ses propres mises en page avec ces briques.

## Sources

- **Figma « Composants »** : source des jetons (variables) et des composants. Les noms des
  variables CSS reprennent les variables Figma (`background/surface/default` →
  `--background-surface-default`).
- **Mode avancé de pure-watch** : origine de la densité (lignes de 28 px, texte 12 px), du
  switch, des lignes d'arborescence et des éléments de liste.

## Installation dans un projet

Dépendance Git, sans publication npm :

```sh
npm install github:flobutbut/Leika-design-system
```

Puis, une fois à l'entrée de l'application :

```ts
import '@flobutbut/leika/fonts.css';  // Inter et Lora
import '@flobutbut/leika/tokens.css'; // variables CSS
import '@flobutbut/leika/base.css';   // police, couleur et box-sizing hérités
```

### Thème sombre

`tokens.css` porte les deux thèmes : chaque couleur est écrite `light-dark(clair, sombre)`.
Par défaut, la page suit le réglage du système. Pour forcer un thème, poser
`data-theme="light"` ou `data-theme="dark"` sur `<html>` ; sans l'attribut, retour au système.
Les composants n'ont rien à faire : ils lisent les mêmes variables dans les deux thèmes.

### Familles de couleurs

L'accent est noir par défaut. Cinq autres familles existent : vert, bleu, orange, violet et rouge.
Poser `data-accent="green"` (`blue`, `orange`, `violet`, `red`, `black`) sur `<html>`, ou sur un
élément pour lui seul. `ACCENTS` en donne la liste, prête pour un sélecteur.

Une famille ne change que l'accent : boutons, contours et texte des boutons secondaires, interrupteurs et cases, focus,
sélection. Les gris, les états (erreur, réussite, avertissement) et les avatars restent les mêmes.
Chaque famille a ses valeurs claires et sombres, tenues à 4,5:1 par les tests.

```svelte
<script lang="ts">
  import { Button, Tag, TextField } from '@flobutbut/leika';
</script>

<TextField label="Entreprise" value="Atelier Fictif" />
<Tag variant="success">Chez eux</Tag>
<Button>Enregistrer</Button>
```

Le projet consommateur compile les `.svelte` lui-même (Vite + `@sveltejs/vite-plugin-svelte`).

## Jetons

`tokens/tokens.json` est la seule source. `src/lib/styles/tokens.css` en est généré :

```sh
npm run tokens
```

Un test vérifie que le CSS est à jour et que les paires texte / fond tiennent 4,5:1.

| Famille | Exemples | Usage |
| --- | --- | --- |
| Fonds | `--background-surface-default`, `--background-action-default`, `--background-state-hover` | surfaces, actions, voiles d'état |
| Textes | `--foreground-neutral-default`, `--foreground-neutral-muted`, `--foreground-status-error` | texte courant, secondaire, états |
| Contours | `--border-neutral-default`, `--border-state-focus`, `--border-danger-hover` | champs, focus, erreur |
| Typographie | `--family-interface`, `--size-012`, `--line-height-016`, `--weight-semibold` | Inter pour l'interface, Lora pour le logotype |
| Styles de texte (dense) | `.leika-text-label`, `.leika-text-caption`, `.leika-text-compact` | outils experts, interfaces denses |
| Styles de texte (confort) | `.leika-text-comfort-display` … `.leika-text-comfort-caption` | produits grand public, lecture longue |
| Espacements | `--space-004` … `--space-040` | échelle 2, 4, 6, 8, 12, 16, 24, 32, 40 |
| Rayons | `--radius-004`, `--radius-006`, `--radius-008`, `--radius-full` | contrôles, menus, panneaux, pastilles |

### Deux échelles de texte

Leika a deux échelles. Un produit en choisit une et s'y tient.

- **Dense** (12 px de base) : pour les outils experts où l'on veut beaucoup d'information à l'écran, comme le mode avancé de pure-watch.
- **Confort** (13 px de base, interligne 20) : pour les produits grand public, qu'on lit plus qu'on ne manipule.

| Style | Taille / interligne | Usage |
| --- | --- | --- |
| `comfort-display` | 24 / 32, semibold | titre d'un écran d'accueil, une fois par écran |
| `comfort-title` | 20 / 28, semibold | titre de page |
| `comfort-heading` | 16 / 24, semibold | titre de bloc |
| `comfort-lead` | 14 / 20 | la phrase à lire en premier |
| `comfort-body` | 13 / 20 | texte courant |
| `comfort-body-strong` | 13 / 20, semibold | noms, libellés à repérer |
| `comfort-caption` | 12 / 16 | dates, métadonnées, aides |

Les composants gardent leurs tailles quelle que soit l'échelle.

## Composants

| Composant | Figma | Rôle |
| --- | --- | --- |
| `Button` | Button-MD-SM, Button-LG | action ; 5 styles, 3 tailles, bascule ; `indicator` pose un point quand l'action mérite d'être relancée (son texte devient l'infobulle) |
| `TextField` | Field | saisie ; libellé au-dessus (ou en ligne pour les inspecteurs), Filled, multiligne 4 lignes min., erreur |
| `InlineField` | (pas de Figma) | édition sur place : un texte se corrige là où il se lit, sans cadre |
| `InlineList` | (pas de Figma) | édition sur place d'une liste, puce par puce |
| `SearchField` | Search | filtrer une liste |
| `Select` | Select, Field/Large select | choix unique, liste ouverte dans le style du menu ; libellé au-dessus (ou en ligne) ; Default, Filled, Ghost, Large |
| `Switch` | Action/Switch | réglage immédiat |
| `Checkbox` | Action/Check | choix multiple ; état « déjà » via `indeterminate` |
| `SegmentedControl` | Segmented control | changer de vue ; `variant="outline"` quand il est posé sur le canevas ; `iconOnly` sur un segment pour une icône seule (le libellé devient l’infobulle) |
| `Chip` | Chip | étiquette descriptive, filtre retirable |
| `Tag` | Tag | état qui a un sens |
| `Feedback` | Feedback | résultat d'une action ou d'une synchronisation |
| `Toast`, `Toaster` | (pas de Figma) | tâche longue en cours, terminée ou en échec, posée au-dessus de la page sans la décaler |
| `Tabs` | Tab/Content, Tab/Files | sections d'une fiche, fiches ouvertes |
| `ListHeader` | List header | titre de colonne ou de groupe |
| `Divider` | Divider | séparateur |
| `Menu`, `MenuOption` | menu, Option | liste d'actions ou de choix |
| `TreeRow` | Arbre/Ligne | navigation hiérarchique |
| `ListItem` | Bench/Calibre | ligne à deux niveaux avec état |
| `Avatar` | Avatar | personne ou entreprise ; initiales, ou photo et logo (`src`, `shape="square"`) |
| `Wordmark` | Logo | logotype texte |
| `Icon` | Icônes | pictogrammes Material Symbols Rounded |

Chaque composant documente son usage en tête de fichier. La page de démonstration montre
tous les états :

```sh
npm install
npm run dev
```

## Icônes

Les pictogrammes viennent de [Material Symbols Rounded](https://fonts.google.com/icons?icon.style=Rounded)
(Google, licence Apache 2.0), graisse 400, en contour quand la variante existe. Seules les icônes listées dans
`scripts/build-icons.mjs` sont embarquées ; pour en ajouter une, ajouter une ligne puis :

```sh
npm run icons
```

## Écarts avec le Figma

- `--foreground-neutral-muted` passe de `#737370` à `#666663` : il tient 4,5:1 sur tous les
  fonds clairs, y compris les champs Filled, le canevas et les lignes sélectionnées. La
  variable Figma est à aligner.
- Le focus des boutons ajoute un anneau de 2 px à la couleur de focus : sur un bouton plein,
  le contour d'un pixel du Figma ne se voyait pas.

## Vérifier

```sh
npm test       # jetons, contrastes, comportement des composants
npm run check  # types et Svelte
```
