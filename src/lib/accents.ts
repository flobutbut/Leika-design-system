// Familles de couleurs : la couleur d'accent de l'interface. À poser en `data-accent` sur <html>
// (ou sur un élément, pour lui seul). Les valeurs, claires et sombres, sont dans tokens/tokens.json › accent.
export const ACCENTS = [
  { id: 'black', label: 'Noir' },
  { id: 'green', label: 'Vert' },
  { id: 'blue', label: 'Bleu' },
  { id: 'orange', label: 'Orange' },
  { id: 'violet', label: 'Violet' },
  { id: 'red', label: 'Rouge' },
] as const;

export type Accent = (typeof ACCENTS)[number]['id'];

export const isAccent = (value: unknown): value is Accent => ACCENTS.some((a) => a.id === value);
