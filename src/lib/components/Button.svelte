<script lang="ts">
  /**
   * Bouton. Figma : « Button-MD-SM » (Default 32 px, Compact 24 px) et « Button-LG » (48 px).
   *
   * Usage :
   * - primary : l'action principale d'une zone, une seule à la fois ;
   * - secondary : action importante mais pas principale ;
   * - tertiary : actions courantes d'une barre d'outils ;
   * - ghost : actions discrètes dans une liste ou un panneau ;
   * - danger : suppression ou abandon, toujours avec un libellé explicite.
   * `indicator` pose un point après le libellé quand l'action mérite d'être relancée : son texte dit
   * pourquoi, au survol et aux lecteurs d'écran (pas de Figma).
   * `pressed` rend un bouton bascule (aria-pressed). Sans libellé, `aria-label` est obligatoire.
   */
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type Props = HTMLButtonAttributes & {
    variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger';
    size?: 'compact' | 'default' | 'large';
    pressed?: boolean;
    /** Pourquoi le point est là. Vide ou absent : pas de point. */
    indicator?: string;
    icon?: Snippet;
    children?: Snippet;
  };

  let {
    variant = 'primary',
    size = 'default',
    pressed,
    indicator,
    title,
    icon,
    children,
    type = 'button',
    class: className = '',
    ...rest
  }: Props = $props();
</script>

<button
  {...rest}
  {type}
  class={['leika-button', variant, size, className, { 'icon-only': !children }]}
  aria-pressed={pressed}
  title={indicator || title}
>
  {#if icon}<span class="icon">{@render icon()}</span>{/if}
  {#if children}<span class="label">{@render children()}</span>{/if}
  {#if indicator}<span class="indicator" aria-hidden="true"></span>{/if}
</button>

<style>
  .leika-button {
    --button-bg: transparent;
    --button-border: transparent;
    --button-fg: var(--foreground-neutral-default);

    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-000);
    margin: 0;
    border: 1px solid var(--button-border);
    border-radius: var(--radius-004);
    background: var(--button-bg);
    color: var(--button-fg);
    font-family: var(--family-interface);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    font-weight: var(--weight-regular);
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--motion-duration-fast) var(--motion-ease-out),
      border-color var(--motion-duration-fast) var(--motion-ease-out);
  }

  /* Tailles : la bordure de 1 px est toujours là (transparente au besoin) pour que le focus
     ne décale rien. */
  .default {
    height: 32px;
    padding: 0 7px;
  }
  .default .icon :global(svg) {
    width: 18px;
    height: 18px;
  }
  .default .label {
    padding: 0 var(--space-008);
  }
  .compact {
    height: 24px;
    padding: 0 3px;
  }
  .compact .label {
    padding: 0 var(--space-004);
  }
  .large {
    height: 48px;
    padding: 0 var(--space-016);
    font-size: var(--size-013);
    line-height: var(--line-height-018);
  }
  .large .label {
    padding: 0 var(--space-004);
  }
  .icon {
    display: inline-flex;
  }
  /* Le point suit la couleur du texte : lisible sur chaque style et dans chaque famille. Sa marge
     répond à celle du libellé. */
  .indicator {
    flex: none;
    width: 6px;
    height: 6px;
    margin-right: var(--space-004);
    border-radius: var(--radius-full);
    background: currentColor;
  }
  .default .indicator {
    margin-right: var(--space-008);
  }
  .icon-only.default {
    width: 32px;
  }
  .icon-only.compact {
    width: 24px;
  }

  /* Styles. */
  .primary {
    --button-bg: var(--background-action-default);
    --button-border: var(--border-action-default);
    --button-fg: var(--foreground-inverse-default);
  }
  .primary:hover:not(:disabled) {
    --button-bg: var(--background-action-hover);
    --button-border: var(--border-action-hover);
  }
  .secondary {
    --button-border: var(--border-action-default);
    --button-fg: var(--foreground-action-default);
  }
  .secondary:hover:not(:disabled) {
    --button-bg: var(--background-state-hover);
    --button-border: var(--border-action-hover);
    --button-fg: var(--foreground-action-hover);
  }
  .tertiary {
    --button-border: var(--border-neutral-default);
  }
  .tertiary:hover:not(:disabled) {
    --button-bg: var(--background-state-hover);
  }
  .ghost {
    --button-fg: var(--foreground-neutral-muted);
  }
  .ghost:hover:not(:disabled) {
    --button-bg: var(--background-state-hover);
  }
  .danger {
    --button-bg: var(--background-danger-default);
    --button-border: var(--border-danger-default);
    --button-fg: var(--foreground-on-color-default);
  }
  .danger:hover:not(:disabled) {
    --button-bg: var(--background-danger-hover);
    --button-border: var(--border-danger-hover);
  }

  /* Focus clavier : le contour passe à la couleur de focus, comme dans le Figma, et un anneau
     de 2 px s'ajoute autour : sur un bouton plein, le contour seul ne se voyait pas. */
  .leika-button:focus-visible {
    outline: 2px solid var(--border-state-focus);
    outline-offset: 1px;
    --button-border: var(--border-state-focus);
  }
  .danger:focus-visible {
    --button-border: var(--border-danger-focus);
  }

  /* Bascule enfoncée (Toggled). */
  .leika-button[aria-pressed='true'] {
    --button-bg: var(--background-action-active);
    --button-border: var(--border-action-active);
    --button-fg: var(--foreground-inverse-default);
  }
  .danger[aria-pressed='true'] {
    --button-bg: var(--background-status-error);
    --button-border: var(--border-danger-hover);
    --button-fg: var(--foreground-status-error);
  }

  .leika-button:disabled {
    --button-bg: var(--background-state-disabled);
    --button-border: var(--border-state-disabled);
    --button-fg: var(--foreground-neutral-disabled);
    opacity: 0.5;
    cursor: default;
  }
</style>
