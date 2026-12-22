<script lang="ts" module>
  export type SelectOption = { value: string; label: string; disabled?: boolean };
</script>

<script lang="ts">
  /**
   * Liste déroulante. Figma : « Select » (36 px dans le Figma, ramené ici à 32 px pour
   * s'aligner sur Button et TextField ; Compact 24 px ; variantes Default, Filled, Ghost) et « Field/Large select » (size="large", 13 px, 38 px).
   *
   * Usage :
   * - choix unique parmi une liste courte et stable (étape, priorité, type de piste) ;
   * - `label` au-dessus, comme TextField ; `labelPlacement="inline"` pour les inspecteurs ;
   * - l'option choisie remplace le placeholder ;
   * - `variant="ghost"` quand le select vit dans une barre ou un en-tête et ne doit pas peser ;
   * - au-delà d'une quinzaine d'options, préférer un menu avec recherche.
   * La liste ouverte a l'apparence du menu (« Option ») et se pose au-dessus de tout, dialogues compris.
   * Clavier : flèches, Début, Fin, premières lettres ; Entrée, Espace ou Tab choisit, Échap referme sans changer.
   * Un <select> invisible garde la largeur, la valeur envoyée par le formulaire et sa remise à zéro ;
   * `onchange` reçoit son événement (`event.currentTarget.value`).
   */
  import { tick } from 'svelte';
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
  const labelId = $derived(`${selectId}-label`);
  const listId = $derived(`${selectId}-list`);
  const optionId = (index: number) => `${selectId}-option-${index}`;

  /** Écart entre le champ et la liste, et marge gardée au bord de l'écran. */
  const GAP = 4;
  const EDGE = 8;
  const PAGE = 10;
  const TYPING_MS = 500;

  let open = $state(false);
  let active = $state(-1);
  let control: HTMLLabelElement;
  let trigger: HTMLButtonElement;
  let native: HTMLSelectElement;
  let list: HTMLDivElement;
  let wasOpen = false;
  let typed = '';
  let typedAt = 0;

  const selected = $derived(options.findIndex((o) => o.value === value));
  const shown = $derived(options[selected]?.label ?? (value === '' ? placeholder : undefined) ?? '');

  /** La liste s'ouvre sous le champ, ou au-dessus si elle y tient mieux, dans la partie visible de l'écran (téléphone, zoom). */
  function place() {
    list.style.maxHeight = '';
    const field = control.getBoundingClientRect();
    list.style.minWidth = `${field.width}px`;
    const screen = window.visualViewport;
    const top = (screen?.offsetTop ?? 0) + EDGE;
    const left = (screen?.offsetLeft ?? 0) + EDGE;
    const bottom = top + (screen?.height ?? window.innerHeight) - 2 * EDGE;
    const right = left + (screen?.width ?? window.innerWidth) - 2 * EDGE;
    const below = bottom - field.bottom - GAP;
    const above = field.top - GAP - top;
    const up = list.offsetHeight > below && above > below;
    list.style.maxHeight = `${Math.max(up ? above : below, 0)}px`;
    list.style.top = `${up ? field.top - GAP - list.offsetHeight : field.bottom + GAP}px`;
    list.style.left = `${Math.max(left, Math.min(field.left, right - list.offsetWidth))}px`;
  }

  async function show(index = selected) {
    if (disabled || open) return;
    trigger.focus();
    list.showPopover();
    open = true;
    place();
    await activate(options[index] && !options[index].disabled ? index : next(-1, 1));
  }

  function hide() {
    if (open) list.hidePopover();
    open = false;
  }

  async function activate(index: number) {
    active = index;
    await tick();
    if (open) document.getElementById(optionId(index))?.scrollIntoView({ block: 'nearest' });
  }

  function choose(index: number) {
    const option = options[index];
    hide();
    if (!option || option.disabled || option.value === value) return;
    native.value = option.value;
    native.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /** La prochaine option disponible dans un sens ; reste sur place au bout de la liste. */
  function next(from: number, step: 1 | -1) {
    for (let i = from + step; i >= 0 && i < options.length; i += step) if (!options[i]!.disabled) return i;
    return from;
  }

  /** Les premières lettres mènent à l'option ; la même lettre répétée passe à la suivante. */
  function find(key: string) {
    const now = Date.now();
    typed = now - typedAt < TYPING_MS ? typed + key : key;
    typedAt = now;
    const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const search = plain(typed);
    const repeated = [...search].every((letter) => letter === search[0]);
    const start = Math.max(open ? active : selected, 0) + (repeated ? 1 : 0);
    const order = options.map((_, i) => (start + i) % options.length);
    return order.find((i) => !options[i]!.disabled && plain(options[i]!.label).startsWith(repeated ? search[0]! : search));
  }

  function onkeydown(event: KeyboardEvent) {
    const { key } = event;
    if (event.ctrlKey || event.metaKey) return;
    const typing = Date.now() - typedAt < TYPING_MS && typed !== '';
    if (key.length === 1 && (key !== ' ' || typing)) {
      const index = find(key);
      if (!open) show(index);
      else if (index !== undefined) activate(index);
    } else if (!open) {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) return;
      show(key === 'Home' ? next(-1, 1) : key === 'End' ? next(options.length, -1) : selected);
    } else if (key === 'Tab') {
      // Tab garde l'option et passe au champ suivant.
      choose(active);
      return;
    } else if (key === 'Enter' || key === ' ' || (key === 'ArrowUp' && event.altKey)) choose(active);
    else if (key === 'ArrowDown') activate(next(active, 1));
    else if (key === 'ArrowUp') activate(next(active, -1));
    else if (key === 'Home') activate(next(-1, 1));
    else if (key === 'End') activate(next(options.length, -1));
    else if (key === 'PageDown') activate(next(Math.min(active + PAGE, options.length) - 1, 1));
    else if (key === 'PageUp') activate(next(Math.max(active - PAGE, -1) + 1, -1));
    else if (key === 'Escape') {
      // Échap ne referme que la liste, pas le dialogue ou le panneau qui la contient.
      event.stopPropagation();
      hide();
    } else return;
    event.preventDefault();
  }

  // Un appui sur le champ ouvert le referme avant le clic : sans cette mémoire, le clic le rouvrirait.
  const onpointerdown = () => (wasOpen = open);
  function onclick() {
    if (open || wasOpen) hide();
    else show();
    wasOpen = false;
  }

  $effect(() => {
    if (!open) return;
    const follow = (event: Event) => event.target !== list && place();
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  });
</script>

<div class={['leika-select', variant, size, className, { 'invalid': !!error, 'disabled': disabled }]}>
  {#if label && labelPlacement === 'top'}<label class="top-label" id={labelId} for={selectId}>{label}</label>{/if}
  <label class="control" for={selectId} bind:this={control} {onpointerdown}>
    {#if label && labelPlacement === 'inline'}<span class="inline-label" id={labelId}>{label}</span>{/if}
    <span class="field">
      <select bind:this={native} {name} {disabled} aria-hidden="true" tabindex="-1" bind:value {onchange}>
        {#if placeholder}<option value="" disabled>{placeholder}</option>{/if}
        {#each options as option (option.value)}
          <option value={option.value} disabled={option.disabled}>{option.label}</option>
        {/each}
      </select>
      <button
        bind:this={trigger}
        type="button"
        role="combobox"
        id={selectId}
        class={{ 'empty': value === '' }}
        {disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-labelledby={label ? labelId : undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        {onclick}
        {onkeydown}
        onkeyup={(event) => event.key === ' ' && event.preventDefault()}
        onblur={hide}
      >{shown}</button>
    </span>
    <span class="chevron"><Icon name="chevron-down" size={size === 'large' ? 20 : 16} /></span>
  </label>
  <!-- Le focus reste sur le champ : l'option active lui est annoncée par aria-activedescendant. -->
  <div
    bind:this={list}
    class="list"
    popover="auto"
    role="listbox"
    id={listId}
    tabindex="-1"
    aria-labelledby={label ? labelId : undefined}
    onmousedown={(event) => event.preventDefault()}
    ontoggle={(event) => event.newState === 'closed' && (open = false)}
  >
    {#each options as option, index (option.value)}
      <!-- svelte-ignore a11y_click_events_have_key_events (le clavier passe par le champ) -->
      <div
        class={['option', { 'active': index === active, 'selected': index === selected }]}
        role="option"
        id={optionId(index)}
        tabindex="-1"
        aria-selected={index === selected}
        aria-disabled={option.disabled ? 'true' : undefined}
        onpointermove={() => !option.disabled && (active = index)}
        onclick={() => !option.disabled && choose(index)}
      >{option.label}</div>
    {/each}
  </div>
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
  .field {
    position: relative;
    flex: 1 0 0;
    min-width: 0;
    height: 100%;
  }
  /* Invisible, il donne au champ la largeur de sa plus longue option : rien ne bouge quand on choisit. */
  select {
    visibility: hidden;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0 20px 0 0;
    border: 0;
    appearance: none;
    font-size: inherit;
    line-height: inherit;
  }
  button {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0 20px 0 0;
    border: 0;
    background: none;
    outline: none;
    text-align: left;
    font-size: inherit;
    line-height: inherit;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: inherit;
  }
  .large select,
  .large button {
    padding-right: 24px;
  }
  button.empty {
    color: var(--foreground-neutral-muted);
  }
  .list {
    position: fixed;
    inset: auto;
    flex-direction: column;
    gap: var(--space-002);
    max-width: calc(100vw - 2 * var(--space-008));
    margin: 0;
    padding: var(--space-004);
    overflow-y: auto;
    overscroll-behavior: contain;
    border: 1px solid var(--border-neutral-subtle);
    border-radius: var(--radius-006);
    background: var(--background-surface-default);
    color: var(--foreground-neutral-default);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    box-shadow:
      0 1px 2px var(--shadow-neutral-subtle),
      0 4px 16px var(--shadow-neutral-subtle);
  }
  .list:popover-open {
    display: flex;
  }
  .large .list {
    font-size: var(--size-013);
    line-height: var(--line-height-018);
  }
  .option {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    min-height: 32px;
    padding: var(--space-006) var(--space-008);
    border-radius: var(--radius-004);
    cursor: pointer;
  }
  .option.selected {
    background: var(--background-state-selected);
    font-weight: var(--weight-semibold);
  }
  .option.active {
    background: var(--background-state-hover);
  }
  .option[aria-disabled] {
    color: var(--foreground-neutral-disabled);
    cursor: default;
  }
  /* Au doigt, une option se touche sans viser. */
  @media (pointer: coarse) {
    .option {
      min-height: 44px;
    }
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
