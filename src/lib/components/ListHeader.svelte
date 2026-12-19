<script lang="ts">
  /**
   * En-tête de liste. Figma : « List header » (32 px).
   * Usage : titre d'une colonne de kanban ou d'un groupe de lignes, avec un compteur et une
   * action facultative (ajouter, replier).
   */
  import type { Snippet } from 'svelte';

  type Props = { title: string; count?: number; class?: string; action?: Snippet };
  let { title, count, class: className = '', action }: Props = $props();
</script>

<div class="leika-list-header {className}">
  <span class="title">{title}</span>
  {#if count !== undefined}<span class="count">{count}</span>{/if}
  {#if action}<span class="action">{@render action()}</span>{/if}
</div>

<style>
  .leika-list-header {
    display: flex;
    align-items: center;
    gap: var(--space-008);
    height: 32px;
    padding: 0 var(--space-008);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
  }
  .title {
    font-weight: var(--weight-semibold);
  }
  .count {
    color: var(--foreground-neutral-muted);
  }
  .action {
    margin-left: auto;
    display: inline-flex;
  }
</style>
