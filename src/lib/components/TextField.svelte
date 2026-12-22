<script lang="ts">
  /**
   * Champ de saisie. Figma : « Field » (Default 32 px, Compact 24 px ; variantes Default et
   * Filled ; mono ou multiligne) et « Search ».
   *
   * Usage :
   * - `label` s'affiche au-dessus du champ ; la valeur saisie remplace le placeholder.
   *   `labelPlacement="inline"` le met dans le champ, à gauche, pour les panneaux
   *   d'inspecteur denses où l'espace manque ;
   * - `variant="filled"` dans les panneaux denses (fond gris, sans contour hors focus) ;
   * - `error` remplace l'aide et passe le contour en rouge ; le message reste lisible
   *   par les lecteurs d'écran (aria-describedby) ;
   * - `multiline` pour les notes : 4 lignes au moins (2 en compact) ; `icon` pour une
   *   recherche (voir SearchField).
   */
  import type { Snippet } from 'svelte';

  type Props = {
    value?: string;
    label?: string;
    labelPlacement?: 'top' | 'inline';
    placeholder?: string;
    variant?: 'default' | 'filled';
    size?: 'default' | 'compact';
    multiline?: boolean;
    rows?: number;
    type?: 'text' | 'email' | 'url' | 'number' | 'search' | 'date' | 'tel' | 'password';
    error?: string;
    disabled?: boolean;
    name?: string;
    id?: string;
    icon?: Snippet;
    class?: string;
    oninput?: (event: Event) => void;
    onchange?: (event: Event) => void;
  };

  let {
    value = $bindable(''),
    label,
    labelPlacement = 'top',
    placeholder,
    variant = 'default',
    size = 'default',
    multiline = false,
    rows,
    type = 'text',
    error,
    disabled = false,
    name,
    id,
    icon,
    class: className = '',
    oninput,
    onchange,
  }: Props = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `leika-field-${uid}`);
  const errorId = $derived(`${inputId}-error`);
  const minRows = $derived(size === 'compact' ? 2 : 4);
</script>

<div class={['leika-field', variant, size, className, { 'multiline': multiline, 'invalid': !!error, 'disabled': disabled }]}>
  {#if label && labelPlacement === 'top'}<label class="top-label" for={inputId}>{label}</label>{/if}
  <label class="control" for={inputId}>
    {#if icon}<span class="icon">{@render icon()}</span>{/if}
    {#if label && labelPlacement === 'inline'}<span class="inline-label">{label}</span>{/if}
    {#if multiline}
      <textarea
        id={inputId}
        {name}
        {placeholder}
        {disabled}
        rows={Math.max(rows ?? minRows, minRows)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        bind:value
        {oninput}
        {onchange}
      ></textarea>
    {:else}
      <input
        id={inputId}
        {type}
        {name}
        {placeholder}
        {disabled}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        bind:value
        {oninput}
        {onchange}
      />
    {/if}
  </label>
  {#if error}<p class="error" id={errorId}>{error}</p>{/if}
</div>

<style>
  .leika-field {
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
  .control {
    display: flex;
    align-items: center;
    gap: var(--space-008);
    padding: 7px 11px;
    border: 1px solid var(--border-neutral-default);
    border-radius: var(--radius-004);
    background: var(--background-surface-default);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: text;
  }
  .compact .control {
    height: 24px;
    gap: var(--space-006);
    padding: 3px 7px;
  }
  .multiline .control {
    align-items: flex-start;
  }
  .filled .control {
    background: var(--background-surface-subtle);
    border-color: transparent;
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
  .filled.disabled .control {
    border-color: transparent;
  }
  .inline-label,
  input,
  textarea {
    flex: 1 0 0;
    min-width: 0;
  }
  .inline-label {
    color: var(--foreground-neutral-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .disabled .inline-label {
    color: inherit;
  }
  .icon {
    display: inline-flex;
    color: var(--foreground-neutral-muted);
  }
  input,
  textarea {
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    outline: none;
    font-size: inherit;
    line-height: inherit;
    resize: vertical;
  }
  /* Même hauteur pour tous les types : un champ date natif est sinon plus haut que les autres. */
  input {
    height: var(--line-height-016);
  }
  input::placeholder,
  textarea::placeholder {
    color: var(--foreground-neutral-muted);
    opacity: 1;
  }
  input::-webkit-search-cancel-button {
    appearance: none;
  }
  .error {
    margin: 0;
    font-size: var(--size-010);
    line-height: var(--line-height-012);
    color: var(--foreground-status-error);
  }
</style>
