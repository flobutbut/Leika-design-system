<script lang="ts">
  /**
   * Chip. Figma : « Chip » (24 px ; Muted, Outline, Outline Strong, Strong). Contours et
   * marges à vérifier contre le Figma.
   * Usage : une étiquette descriptive neutre (domaine, ville, type de contrat). Pour un état
   * qui a un sens (en attente, refusé), utiliser Tag. Avec `onremove`, le chip devient un
   * filtre retirable.
   */
  import type { Snippet } from 'svelte';
  import Icon from '../icons/Icon.svelte';

  type Props = {
    variant?: 'muted' | 'outline' | 'outline-strong' | 'strong';
    class?: string;
    children: Snippet;
    onremove?: () => void;
    removeLabel?: string;
  };

  let { variant = 'muted', class: className = '', children, onremove, removeLabel = 'Retirer' }: Props =
    $props();
</script>

<span class="leika-chip {variant} {className}">
  {@render children()}
  {#if onremove}
    <button type="button" aria-label={removeLabel} onclick={onremove}><Icon name="close" size={12} /></button>
  {/if}
</span>

<style>
  .leika-chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-004);
    height: 24px;
    padding: 0 7px;
    border: 1px solid transparent;
    border-radius: var(--radius-004);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    white-space: nowrap;
  }
  .muted {
    background: var(--background-surface-muted);
  }
  .outline {
    border-color: var(--border-neutral-subtle);
  }
  .outline-strong {
    border-color: var(--border-neutral-strong);
  }
  .strong {
    background: var(--background-surface-inverse);
    color: var(--foreground-inverse-default);
  }
  button {
    display: inline-grid;
    place-items: center;
    width: 16px;
    height: 16px;
    margin: 0 -3px 0 0;
    padding: 0;
    border: 0;
    border-radius: var(--radius-004);
    background: none;
    color: inherit;
    cursor: pointer;
  }
  button:hover {
    background: var(--background-state-hover);
  }
</style>
