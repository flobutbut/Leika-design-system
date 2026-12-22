<script lang="ts">
  /**
   * Interrupteur. Figma : « Action/Switch » (Small 16 px, Default 24 px) — à vérifier contre
   * le Figma : mesures reprises du mode avancé de pure-watch.
   * Usage : un réglage qui s'applique immédiatement (afficher les pistes écartées). Pour un
   * choix validé plus tard par un bouton, préférer Checkbox.
   */
  import type { Snippet } from 'svelte';

  type Props = {
    checked?: boolean;
    size?: 'small' | 'default';
    disabled?: boolean;
    name?: string;
    class?: string;
    children?: Snippet;
    onchange?: (event: Event) => void;
  };

  let {
    checked = $bindable(false),
    size = 'default',
    disabled = false,
    name,
    class: className = '',
    children,
    onchange,
  }: Props = $props();
</script>

<label class={['leika-switch', size, className, { 'disabled': disabled }]}>
  <input type="checkbox" role="switch" {name} {disabled} bind:checked {onchange} />
  {#if children}<span class="label">{@render children()}</span>{/if}
</label>

<style>
  .leika-switch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-008);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: pointer;
  }
  input {
    --track-w: 40px;
    --track-h: 24px;
    --thumb: 20px;
    position: relative;
    flex: none;
    width: var(--track-w);
    height: var(--track-h);
    margin: 0;
    border-radius: var(--radius-full);
    background: var(--background-control-track);
    appearance: none;
    cursor: inherit;
    transition: background-color var(--motion-duration-fast) var(--motion-ease-out);
  }
  .small input {
    --track-w: 28px;
    --track-h: 16px;
    --thumb: 12px;
  }
  input::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: var(--thumb);
    height: var(--thumb);
    border-radius: 50%;
    background: var(--background-control-thumb);
    box-shadow: 0 1px 2px var(--shadow-neutral-subtle);
    transition: transform var(--motion-duration-fast) var(--motion-ease-out);
  }
  input:checked {
    background: var(--background-action-active);
  }
  input:checked::after {
    background: var(--foreground-inverse-default);
    transform: translateX(calc(var(--track-w) - var(--thumb) - 4px));
  }
  input:focus-visible {
    outline: 1px solid var(--border-state-focus);
    outline-offset: 2px;
  }
  .disabled {
    opacity: 0.5;
    cursor: default;
  }
</style>
