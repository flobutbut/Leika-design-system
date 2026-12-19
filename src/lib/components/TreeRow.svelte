<script lang="ts">
  /**
   * Ligne d'arborescence. Figma : « Arbre/Ligne » (28 px ; Default, Selected), repris du mode
   * avancé de pure-watch.
   * Usage : navigation hiérarchique dans un panneau latéral (vues, groupes de pistes).
   * `depth` décale de 16 px par niveau ; `expanded` affiche le chevron d'ouverture ;
   * `detail` s'aligne à droite en gris (compteur, date).
   */
  import type { Snippet } from 'svelte';
  import Icon from '../icons/Icon.svelte';

  type Props = {
    selected?: boolean;
    depth?: number;
    expanded?: boolean;
    detail?: string;
    class?: string;
    icon?: Snippet;
    children: Snippet;
    onclick?: (event: MouseEvent) => void;
    ontoggle?: () => void;
  };

  let {
    selected = false,
    depth = 0,
    expanded,
    detail,
    class: className = '',
    icon,
    children,
    onclick,
    ontoggle,
  }: Props = $props();
</script>

<div class={['leika-tree-row', className, { 'selected': selected }]} style:--depth={depth}>
  {#if expanded !== undefined}
    <button type="button" class={['disclosure', { 'closed': !expanded }]} aria-expanded={expanded} aria-label={expanded ? 'Replier' : 'Déplier'} onclick={ontoggle}>
      <Icon name="chevron-down" size={14} />
    </button>
  {:else}
    <span class="disclosure" aria-hidden="true"></span>
  {/if}
  <button type="button" class="main" aria-current={selected ? 'true' : undefined} {onclick}>
    {#if icon}<span class="icon">{@render icon()}</span>{/if}
    <span class="name">{@render children()}</span>
    {#if detail}<span class="detail">{detail}</span>{/if}
  </button>
</div>

<style>
  .leika-tree-row {
    display: flex;
    align-items: center;
    height: 28px;
    padding-left: calc(var(--depth) * 16px);
    border-radius: var(--radius-004);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
  }
  .leika-tree-row:hover {
    background: var(--background-state-hover);
  }
  .selected,
  .selected:hover {
    background: var(--background-state-selected);
  }
  .selected .name {
    font-weight: var(--weight-semibold);
  }
  button {
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .disclosure {
    display: grid;
    place-items: center;
    flex: none;
    width: 20px;
    height: 28px;
    color: var(--foreground-neutral-muted);
  }
  .disclosure.closed :global(svg) {
    transform: rotate(-90deg);
  }
  .main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--space-008);
    height: 100%;
    padding-right: var(--space-008);
    text-align: left;
  }
  .main:focus-visible {
    outline: 1px solid var(--border-state-focus);
    border-radius: var(--radius-004);
  }
  .icon {
    display: inline-flex;
    color: var(--foreground-neutral-muted);
  }
  .name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .detail {
    margin-left: auto;
    padding-left: var(--space-008);
    color: var(--foreground-neutral-muted);
    font-size: var(--size-010);
    line-height: var(--line-height-012);
    white-space: nowrap;
  }
</style>
