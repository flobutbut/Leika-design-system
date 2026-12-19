<script lang="ts">
  /**
   * Case à cocher. Figma : « Action/Check » (20 px ; Unchecked, Checked, Already, Disabled).
   * « Already » est rendu par `indeterminate` : élément déjà acquis ou sélection partielle.
   * À vérifier contre le Figma.
   * Usage : choix multiples dans une liste, ou une option validée par un bouton.
   */
  import type { Snippet } from 'svelte';
  import Icon from '../icons/Icon.svelte';

  type Props = {
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    name?: string;
    value?: string;
    class?: string;
    children?: Snippet;
    onchange?: (event: Event) => void;
  };

  let {
    checked = $bindable(false),
    indeterminate = $bindable(false),
    disabled = false,
    name,
    value,
    class: className = '',
    children,
    onchange,
  }: Props = $props();
</script>

<label class={['leika-checkbox', className, { 'disabled': disabled }]}>
  <span class={['box', { 'on': checked || indeterminate }]}>
    <input type="checkbox" {name} {value} {disabled} bind:checked bind:indeterminate {onchange} />
    {#if indeterminate}
      <Icon name="minus" size={14} />
    {:else if checked}
      <Icon name="check" size={14} />
    {/if}
  </span>
  {#if children}<span class="label">{@render children()}</span>{/if}
</label>

<style>
  .leika-checkbox {
    display: inline-flex;
    align-items: center;
    gap: var(--space-008);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: pointer;
  }
  .box {
    position: relative;
    display: grid;
    place-items: center;
    flex: none;
    width: 20px;
    height: 20px;
    border: 1px solid var(--border-neutral-default);
    border-radius: var(--radius-004);
    background: var(--background-surface-default);
    color: var(--foreground-inverse-default);
  }
  .box.on {
    border-color: var(--border-action-default);
    background: var(--background-action-default);
  }
  input {
    position: absolute;
    inset: -1px;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .box:has(input:focus-visible) {
    outline: 1px solid var(--border-state-focus);
    outline-offset: 2px;
  }
  .disabled {
    opacity: 0.5;
    cursor: default;
  }
  .disabled .box {
    border-color: var(--border-state-disabled);
    background: var(--background-state-disabled);
    color: var(--foreground-neutral-disabled);
  }
</style>
