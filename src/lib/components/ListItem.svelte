<script lang="ts">
  /**
   * Élément de liste à deux lignes. Figma : « Bench/Calibre » (40 px ; Actif Non / Oui), repris
   * du bench du mode avancé de pure-watch et généralisé.
   * Usage : une ligne sélectionnable avec un titre, un sous-titre et un état à droite (une
   * piste dans une liste compacte, une offre, un contact). `trailing` accueille un Tag.
   */
  import type { Snippet } from 'svelte';

  type Props = {
    title: string;
    subtitle?: string;
    active?: boolean;
    class?: string;
    trailing?: Snippet;
    onclick?: (event: MouseEvent) => void;
  };

  let { title, subtitle, active = false, class: className = '', trailing, onclick }: Props = $props();
</script>

<button type="button" class={['leika-list-item', className, { 'active': active }]} aria-current={active ? 'true' : undefined} {onclick}>
  <span class="dot" aria-hidden="true"></span>
  <span class="text">
    <span class="title">{title}</span>
    {#if subtitle}<span class="subtitle">{subtitle}</span>{/if}
  </span>
  {#if trailing}<span class="trailing">{@render trailing()}</span>{/if}
</button>

<style>
  .leika-list-item {
    display: flex;
    align-items: center;
    gap: var(--space-008);
    width: 100%;
    min-height: 40px;
    margin: 0;
    padding: var(--space-004) var(--space-008);
    border: 0;
    border-radius: var(--radius-004);
    background: none;
    text-align: left;
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: pointer;
  }
  .leika-list-item:hover {
    background: var(--background-state-hover);
  }
  .active,
  .active:hover {
    background: var(--background-state-selected);
  }
  .leika-list-item:focus-visible {
    outline: 1px solid var(--border-state-focus);
  }
  .dot {
    flex: none;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--border-neutral-default);
  }
  .active .dot {
    background: var(--foreground-neutral-default);
  }
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .active .title {
    font-weight: var(--weight-semibold);
  }
  .subtitle {
    color: var(--foreground-neutral-muted);
    font-size: var(--size-010);
    line-height: var(--line-height-012);
  }
  .trailing {
    display: inline-flex;
  }
</style>
