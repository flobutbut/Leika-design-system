<script lang="ts" module>
  export type SelectOption = { value: string; label: string; disabled?: boolean };
</script>

<script lang="ts">
  /**
   * Liste déroulante native. Figma : « Select » (36 px dans le Figma, ramené ici à 32 px pour
   * s'aligner sur Button et TextField ; Compact 24 px ; variantes Default, Filled, Ghost) et « Field/Large select » (size="large", 13 px, 38 px).
   *
   * Usage :
   * - choix unique parmi une liste courte et stable (étape, priorité, type de piste) ;
   * - `label` au-dessus, comme TextField ; `labelPlacement="inline"` pour les inspecteurs ;
   * - l'option choisie remplace le placeholder ;
   * - `variant="ghost"` quand le select vit dans une barre ou un en-tête et ne doit pas peser ;
   * - au-delà d'une quinzaine d'options, préférer un menu avec recherche.
   * La liste reste native : clavier, lecteurs d'écran et mobile sont gérés par le navigateur.
   */
  import Icon from '../icons/Icon.svelte';

  type Props = {
    value?: string;
    options: SelectOption[];
    label?: string;
    labelPlacement?: 'top' | 'inline';
    placeholder?: string;
    variant?: 'default' | 'filled' | 'ghost';
    size?: 'default' | 'compact' | 'large';
    error?: string;
    disabled?: boolean;
    name?: string;
    id?: string;
    class?: string;
    onchange?: (event: Event) => void;
  };

  let {
    value = $bindable(''),
    options,
    label,
    labelPlacement = 'top',
    placeholder,
    variant = 'default',
    size = 'default',
    error,
    disabled = false,
    name,
    id,
    class: className = '',
    onchange,
  }: Props = $props();

  const uid = $props.id();
  const selectId = $derived(id ?? `leika-select-${uid}`);
  const errorId = $derived(`${selectId}-error`);
</script>

<div class={['leika-select', variant, size, className, { 'invalid': !!error, 'disabled': disabled }]}>
  {#if label && labelPlacement === 'top'}<label class="top-label" for={selectId}>{label}</label>{/if}
  <label class="control" for={selectId}>
    {#if label && labelPlacement === 'inline'}<span class="inline-label">{label}</span>{/if}
    <select class={{ 'empty': value === '' }}
      id={selectId}
      {name}
      {disabled}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? errorId : undefined}
      bind:value
      {onchange}
    >
      {#if placeholder}<option value="" disabled>{placeholder}</option>{/if}
      {#each options as option (option.value)}
        <option value={option.value} disabled={option.disabled}>{option.label}</option>
      {/each}
    </select>
    <span class="chevron"><Icon name="chevron-down" size={size === 'large' ? 20 : 16} /></span>
  </label>
  {#if error}<p class="error" id={errorId}>{error}</p>{/if}
</div>

<style>
  .leika-select {
    display: flex;
    flex-direction: column;
    gap: var(--space-004);
    min-width: 0;
  }
  .top-label {
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    font-weight: var(--weight-semibold);
    color: var(--foreground-neutral-default);
  }
  .large .top-label {
    font-size: var(--size-013);
    line-height: var(--line-height-018);
  }
  .control {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-008);
    height: 32px;
    padding: 0 11px;
    border: 1px solid var(--border-neutral-default);
    border-radius: var(--radius-004);
    background: var(--background-surface-default);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: pointer;
  }
  .compact .control {
    height: 24px;
    gap: var(--space-006);
    padding: 0 7px;
  }
  .large .control {
    height: 38px;
    border-radius: var(--radius-006);
    font-size: var(--size-013);
    line-height: var(--line-height-018);
  }
  .filled .control {
    background: var(--background-surface-subtle);
    border-color: transparent;
  }
  .ghost .control {
    background: transparent;
    border-color: transparent;
  }
  .ghost .control:hover {
    background: var(--background-state-hover);
  }
  .ghost .control:active {
    background: var(--background-state-pressed);
  }
  .control:focus-within {
    border-color: var(--border-state-focus);
  }
  .invalid .control {
    border-color: var(--border-danger-hover);
  }
  .disabled {
    opacity: 0.5;
  }
  .disabled .control {
    border-color: var(--border-state-disabled);
    color: var(--foreground-neutral-disabled);
    cursor: default;
  }
  .filled.disabled .control,
  .ghost.disabled .control {
    border-color: transparent;
  }
  .inline-label {
    flex: 1 0 0;
    min-width: 0;
    color: var(--foreground-neutral-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  select {
    flex: 1 0 0;
    min-width: 0;
    height: 100%;
    margin: 0;
    padding: 0 20px 0 0;
    border: 0;
    background: none;
    outline: none;
    appearance: none;
    font-size: inherit;
    line-height: inherit;
    text-overflow: ellipsis;
    cursor: inherit;
  }
  .large select {
    padding-right: 24px;
  }
  select.empty {
    color: var(--foreground-neutral-muted);
  }
  .chevron {
    position: absolute;
    right: 11px;
    display: inline-flex;
    pointer-events: none;
  }
  .compact .chevron {
    right: 7px;
  }
  .error {
    margin: 0;
    font-size: var(--size-010);
    line-height: var(--line-height-012);
    color: var(--foreground-status-error);
  }
  .large .error {
    font-size: var(--size-012);
    line-height: var(--line-height-016);
  }
</style>
