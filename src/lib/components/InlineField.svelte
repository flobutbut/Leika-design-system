<script lang="ts">
  /**
   * Édition sur place : un texte qui se corrige là où il se lit, sans cadre ni fond, toujours à la
   * hauteur de ce qu'il contient. Pas de Figma.
   *
   * Usage :
   * - pour corriger un texte déjà écrit, dans une tuile ou une fiche où un cadre ferait boîte dans
   *   la boîte. Pour remplir un formulaire vide : `TextField`. Pour une liste : `InlineList` ;
   * - il prend la police, la taille et la couleur du texte autour. Ses marges négatives gardent le
   *   texte aligné : laisser 8 px libres sur les côtés, 4 px au-dessus et en dessous ;
   * - au survol, un léger fond dit qu'il se corrige ; ensuite, le curseur suffit ;
   * - `label` n'est pas affiché, il nomme le champ pour les lecteurs d'écran ;
   * - `display` montre le même texte mis en forme (un mot en gris, une phrase éclairée) à la place du
   *   texte brut. Ses caractères doivent être exactement ceux de `value` ; ne plus le passer dès que
   *   la saisie commence ;
   * - une application qui change la taille des `textarea` (16 px au doigt, pour iOS) applique la
   *   même à `.leika-inline-size`, qui donne sa hauteur au champ.
   */
  import type { Snippet } from 'svelte';
  import type { HTMLTextareaAttributes } from 'svelte/elements';

  type Props = {
    value?: string;
    label: string;
    display?: Snippet;
    /** Le champ lui-même, pour y poser le curseur. */
    field?: HTMLTextAreaElement;
  } & Omit<HTMLTextareaAttributes, 'value' | 'rows' | 'class' | 'style' | 'aria-label'>;

  let { value = $bindable(''), label, display, field = $bindable(), ...rest }: Props = $props();
</script>

<!-- Le même texte, dessous, donne sa hauteur au champ dans tous les navigateurs. -->
<div class="leika-inline-field">
  <div class={['leika-inline-size', { display }]} aria-hidden="true">{#if display}{@render display()}{:else}{value || rest.placeholder}{/if}{'\u200b'}</div>
  <textarea {...rest} class={{ display }} rows="1" aria-label={label} bind:this={field} bind:value></textarea>
</div>

<style>
  .leika-inline-field {
    display: grid;
    margin: calc(-1 * var(--space-004)) calc(-1 * var(--space-008));
  }
  .leika-inline-size,
  textarea {
    grid-area: 1 / 1;
    min-width: 0;
    width: 100%;
    margin: 0;
    padding: var(--space-004) var(--space-008);
    border: 0;
    border-radius: var(--radius-004);
    font: inherit;
    letter-spacing: inherit;
    white-space: pre-wrap;
    overflow-wrap: break-word;
  }
  .leika-inline-size:not(.display) {
    visibility: hidden;
  }
  .leika-inline-size {
    user-select: none;
  }
  textarea {
    height: 100%;
    overflow: hidden;
    resize: none;
    background: transparent;
    color: inherit;
    outline: none;
  }
  textarea.display {
    color: transparent;
    caret-color: var(--foreground-neutral-default);
  }
  textarea::placeholder {
    color: var(--foreground-neutral-muted);
    opacity: 1;
  }
  textarea:hover:not(:focus, :read-only, :disabled) {
    background: var(--background-state-hover);
  }
  textarea:disabled {
    color: var(--foreground-neutral-disabled);
  }
</style>
