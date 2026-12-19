<script lang="ts">
  /**
   * Option de menu. Figma : « Option » (44 px avec description ; Default, Hover, Active).
   * `active` marque le choix courant (aria-current), `description` ajoute une seconde ligne.
   */
  import type { Snippet } from 'svelte';

  type Props = {
    active?: boolean;
    description?: string;
    disabled?: boolean;
    class?: string;
    children: Snippet;
    leading?: Snippet;
    onclick?: (event: MouseEvent) => void;
  };

  let { active = false, description, disabled = false, class: className = '', children, leading, onclick }: Props =
    $props();
</script>

<button
  type="button"
  role="menuitem"
  class={['leika-option', className, { 'active': active, 'two-lines': !!description }]}
  aria-current={active ? 'true' : undefined}
  {disabled}
  {onclick}
>
  {#if leading}<span class="leading">{@render leading()}</span>{/if}
  <span class="text">
    <span class="label">{@render children()}</span>
    {#if description}<span class="description">{description}</span>{/if}
  </span>
</button>

<style>
  .leika-option {
    display: flex;
    align-items: center;
    gap: var(--space-008);
    width: 100%;
    min-height: 32px;
    margin: 0;
    padding: var(--space-006) var(--space-008);
    border: 0;
    border-radius: var(--radius-004);
    background: none;
    text-align: left;
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: pointer;
  }
  .two-lines {
    min-height: 44px;
  }
  .leika-option:hover:not(:disabled),
  .leika-option:focus-visible {
    outline: none;
    background: var(--background-state-hover);
  }
  .active {
    background: var(--background-state-selected);
  }
  .active .label {
    font-weight: var(--weight-semibold);
  }
  .leika-option:disabled {
    color: var(--foreground-neutral-disabled);
    cursor: default;
  }
  .text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .description {
    color: var(--foreground-neutral-muted);
    font-size: var(--size-010);
    line-height: var(--line-height-012);
  }
  .leading {
    display: inline-flex;
  }
</style>
