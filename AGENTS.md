# Leika — consignes pour les agents

Ce repo est un design system : jetons et composants de base Svelte 5. Pas de layout, pas
d'écran, pas de logique métier.

## Règles

- Les valeurs viennent des jetons. Aucune couleur, taille, marge ou ombre en dur dans un
  composant : utiliser les variables de `src/lib/styles/tokens.css`. Seules exceptions
  admises : les dimensions propres d'un contrôle (hauteur de 24, 32, 36 px, taille d'une
  pastille), qui viennent du Figma.
- Icônes : Material Symbols Rounded (Google), extraites par `scripts/build-icons.mjs` ; ne jamais
  dessiner un pictogramme à la main.
- Pour changer un jeton, modifier `tokens/tokens.json`, puis lancer `npm run tokens`. Ne
  jamais éditer `tokens.css` à la main.
- Deux thèmes, clair et sombre. Une nouvelle couleur sémantique porte sa valeur sombre dans
  `$extensions.dark` (le test le vérifie) ; seules la palette et `on-color` restent identiques.
  Sur une couleur franche (danger, avatar de couleur), le texte prend `--foreground-on-color-default`,
  pas `inverse`, qui s'inverse avec le thème.
- Familles de couleurs : `accent` dans `tokens.json`, posées par `data-accent`. Ce qui porte
  l'identité (action, focus, sélection) prend les variables `action` (texte compris : `--foreground-action-default` sur un contour
  d'action), `focus` ou `selected` ; ce qui
  doit rester à l'encre prend `--background-surface-inverse`. Une nouvelle famille s'ajoute aussi
  dans `src/lib/accents.ts`.
- Une même taille a la même hauteur partout : 32 px par défaut et 24 px en compact pour `Button`,
  `TextField` et `Select`, qui se posent côte à côte sur une ligne.
- Les noms des jetons suivent les variables du Figma « Composants ». Un nouveau jeton
  existe d'abord dans le Figma.
- Chaque composant commence par un commentaire d'usage : à quoi il sert, quand préférer un
  autre composant, la correspondance Figma. Un nouveau composant suit ce modèle et apparaît
  dans `src/docs/Showcase.svelte`, dans `src/lib/index.ts` et dans le tableau du README.
- Accessibilité : contrôles natifs dès que possible (`Select` fait exception : sa liste ouverte est
  dessinée par Leika, le clavier et les annonces suivent le motif « combobox » de l'ARIA), libellé relié au champ, erreur reliée
  par `aria-describedby`, navigation au clavier dans les groupes (flèches), focus visible.
  Un texte secondaire prend `--foreground-neutral-muted`, jamais une opacité.
- Deux échelles de texte : dense (`label`, `compact`, `caption`) pour les outils experts,
  confort (`comfort-*`) pour les produits grand public. Un produit en choisit une ; aucune
  taille de police en dur, toujours un style ou un jeton `--size-*`.
- Svelte 5 en runes : `$props`, `$state`, `$derived`, `$bindable`, snippets. Classes
  conditionnelles par `class={[...]}`, pas `class:`.

## Choisir un composant

- Un état qui a un sens (étape, verdict, relance due) : `Tag`. Une description neutre :
  `Chip`.
- Basculer entre des vues : `SegmentedControl`. Sections d'une fiche : `Tabs`.
  Posé sur le canevas (`--background-surface-muted`), il prend `variant="outline"` : son rail plein
  a la même couleur que ce fond et disparaîtrait.
- Un réglage immédiat : `Switch`. Un choix validé ensuite : `Checkbox`.
- Remplir un formulaire : `TextField`. Corriger un texte déjà écrit, là où il se lit : `InlineField`,
  ou `InlineList` pour une liste. Jamais de champ encadré dans une tuile pour corriger son texte.
- Moins d'une quinzaine d'options stables : `Select`. Au-delà : `Menu` avec recherche.
- Le résultat d'une action ou d'une synchronisation : `Feedback`.

## Vérifier

`npm test` et `npm run check` doivent passer avant tout commit.
