<script lang="ts" module>
  export type Tab = { value: string; label: string; count?: number; closable?: boolean };
</script>

<script lang="ts">
  /**
   * Onglets. Figma : « Tab/Content » (40 px) et « Tab/Files » (40 px, fermable). Rendus à
   * vérifier contre le Figma.
   * Usage :
   * - `variant="content"` : sections d'une même fiche (Journal, Offre, Contacts) ;
   * - `variant="files"` : objets ouverts côte à côte (plusieurs fiches), avec `onclose`.
   * Le contenu associé se place dans un élément role="tabpanel" aria-labelledby={id de l'onglet}.
   */
  type Props = {
    value?: string;
    tabs: Tab[];
    label: string;
    variant?: 'content' | 'files';
    idPrefix?: string;
    class?: string;
    onchange?: (value: string) => void;
    onclose?: (value: string) => void;
  };

  let {
    value = $bindable(''),
    tabs,
    label,
    variant = 'content',
    idPrefix = 'leika-tab',
    class: className = '',
    onchange,
    onclose,
  }: Props = $props();

  function select(next: string) {
    value = next;
    onchange?.(next);
  }

  function onkeydown(event: KeyboardEvent) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex((t) => t.value === value);
    const next = tabs[(index + step + tabs.length) % tabs.length];
    if (!next) return;
    select(next.value);
    document.getElementById(`${idPrefix}-${next.value}`)?.focus();
  }
</script>

<div class="leika-tabs {variant} {className}" role="tablist" aria-label={label} tabindex="-1" {onkeydown}>
  {#each tabs as tab (tab.value)}
    <div class={['tab', { 'selected': tab.value === value }]}>
      <button
        type="button"
        role="tab"
        id="{idPrefix}-{tab.value}"
        aria-selected={tab.value === value}
        tabindex={tab.value === value ? 0 : -1}
        onclick={() => select(tab.value)}
      >
        {tab.label}
        {#if tab.count !== undefined}<span class="count">{tab.count}</span>{/if}
      </button>
      {#if variant === 'files' && tab.closable !== false && onclose}
        <button type="button" class="close" aria-label="Fermer {tab.label}" onclick={() => onclose(tab.value)}>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"
            ><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg
          >
        </button>
      {/if}
    </div>
  {/each}
</div>

<style>
  .leika-tabs {
    display: flex;
    align-items: stretch;
    gap: var(--space-004);
    height: 40px;
  }
  .content {
    gap: var(--space-016);
    border-bottom: 1px solid var(--border-neutral-subtle);
  }
  .tab {
    display: flex;
    align-items: center;
    position: relative;
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: var(--space-006);
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--foreground-neutral-muted);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: pointer;
  }
  .tab:hover button,
  .selected button {
    color: var(--foreground-neutral-default);
  }
  .content .tab {
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
  }
  .content .selected {
    border-bottom-color: var(--background-action-default);
  }
  .content .selected [role='tab'] {
    font-weight: var(--weight-semibold);
  }
  .files .tab {
    gap: var(--space-004);
    padding: 0 var(--space-008) 0 var(--space-012);
    border: 1px solid transparent;
    border-radius: var(--radius-004);
  }
  .files .tab:hover {
    background: var(--background-state-hover);
  }
  .files .selected {
    background: var(--background-surface-default);
    border-color: var(--border-neutral-subtle);
  }
  .count {
    color: var(--foreground-neutral-muted);
    font-size: var(--size-010);
    line-height: var(--line-height-012);
  }
  .close {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: var(--radius-004);
  }
  .close:hover {
    background: var(--background-state-hover);
  }
  button:focus-visible {
    outline: 1px solid var(--border-state-focus);
    outline-offset: 2px;
    border-radius: var(--radius-004);
  }
</style>
