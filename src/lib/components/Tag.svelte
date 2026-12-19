<script lang="ts">
  /**
   * Tag d'état. Figma : « Tag » (Sm 24 px, Md 36 px ; Neutral, Accent, Success, Warning,
   * Error). Le rendu Accent est à vérifier contre le Figma.
   * Usage : un état qui a un sens et se lit d'un coup d'œil (étape d'une piste, verdict, balle
   * chez moi ou chez eux). Ne pas compter sur la couleur seule : le libellé porte le sens.
   */
  import type { Snippet } from 'svelte';

  type Props = {
    variant?: 'neutral' | 'accent' | 'success' | 'warning' | 'error';
    size?: 'sm' | 'md';
    class?: string;
    children: Snippet;
  };

  let { variant = 'neutral', size = 'sm', class: className = '', children }: Props = $props();
</script>

<span class="leika-tag {variant} {size} {className}">{@render children()}</span>

<style>
  .leika-tag {
    display: inline-flex;
    align-items: center;
    gap: var(--space-004);
    border-radius: var(--radius-004);
    white-space: nowrap;
  }
  .sm {
    height: 24px;
    padding: 0 var(--space-008);
    font-size: var(--size-010);
    line-height: var(--line-height-012);
  }
  .md {
    height: 36px;
    padding: 0 var(--space-012);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
  }
  .neutral {
    background: var(--background-surface-subtle);
    border: 1px solid var(--border-neutral-subtle);
    color: var(--foreground-neutral-default);
  }
  .accent {
    background: var(--background-surface-muted);
    color: var(--foreground-neutral-default);
  }
  .success {
    background: var(--background-status-success);
    color: var(--foreground-status-success);
  }
  .warning {
    background: var(--background-status-warning);
    color: var(--foreground-status-warning);
  }
  .error {
    background: var(--background-status-error);
    color: var(--foreground-status-error);
  }
</style>
