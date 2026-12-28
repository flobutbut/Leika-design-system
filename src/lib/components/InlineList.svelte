<script lang="ts">
  /**
   * Liste qui se corrige sur place, puce par puce. Chaque puce est un `InlineField`. Pas de Figma.
   *
   * Usage :
   * - pour une courte liste d'idées ou de points. Pour un seul texte : `InlineField` ;
   * - Entrée ouvre la puce suivante, Retour arrière au début rejoint la précédente, coller
   *   plusieurs lignes en fait autant de puces ;
   * - une puce vide attend toujours en bas, tant que `max` n'est pas atteint ;
   * - `items` est la liste de départ : la remonter (`{#key}`) pour en montrer une autre ;
   * - `name` l'envoie avec le formulaire, une puce par ligne, sans les vides ;
   * - `label` nomme chaque puce pour les lecteurs d'écran, avec son numéro.
   */
  import { tick, untrack } from 'svelte';
  import InlineField from './InlineField.svelte';

  type Props = { items: string[]; label: string; name?: string; placeholder?: string; max?: number };
  let { items, label, name, placeholder = '', max = Infinity }: Props = $props();

  type Row = { id: number; text: string; field?: HTMLTextAreaElement };
  let last = 0;
  const row = (text: string): Row => ({ id: last++, text });
  let rows = $state<Row[]>(untrack(() => items.map(row)));
  const lines = $derived(rows.map((r) => r.text.trim()).filter(Boolean).join('\n'));

  $effect.pre(() => {
    if (rows.length < max && rows.at(-1)?.text !== '') untrack(() => rows.push(row('')));
  });

  async function goTo(id: number, at: number) {
    await tick();
    const field = rows.find((r) => r.id === id)?.field;
    field?.focus();
    field?.setSelectionRange(at, at);
  }

  /** Coupe la puce là où l'on écrit et y place ces morceaux. Faux s'il n'y a plus de place : rien ne se perd. */
  function split(i: number, field: HTMLTextAreaElement, parts: string[]) {
    const before = field.value.slice(0, field.selectionStart);
    const after = field.value.slice(field.selectionEnd);
    // La puce vide du bas laisse sa place.
    const spare = i < rows.length - 1 && rows.at(-1)?.text === '' ? 1 : 0;
    if (rows.length - spare + parts.length - 1 > max) return false;
    if (spare) rows.pop();
    const end = parts.at(-1) ?? '';
    rows[i]!.text = before + (parts[0] ?? '');
    const added = parts.slice(1).map((p, k) => row(k === parts.length - 2 ? p + after : p));
    rows.splice(i + 1, 0, ...added);
    goTo(added.at(-1)!.id, end.length);
    return true;
  }

  function onkeydown(event: KeyboardEvent & { currentTarget: HTMLTextAreaElement }, i: number) {
    const field = event.currentTarget;
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      if (!field.value.trim()) return;
      // En fin de puce, la suivante est peut-être déjà là, vide.
      if (field.selectionStart === field.value.length && rows[i + 1]?.text === '') goTo(rows[i + 1]!.id, 0);
      else split(i, field, ['', '']);
    }
    if (event.key === 'Backspace' && i > 0 && field.selectionStart === 0 && field.selectionEnd === 0) {
      event.preventDefault();
      const previous = rows[i - 1]!;
      const at = previous.text.length;
      previous.text += field.value;
      rows.splice(i, 1);
      goTo(previous.id, at);
    }
  }

  function onpaste(event: ClipboardEvent & { currentTarget: HTMLTextAreaElement }, i: number) {
    const parts = (event.clipboardData?.getData('text/plain') ?? '').split(/\r?\n/).map((p) => p.trim()).filter(Boolean);
    if (parts.length > 1 && split(i, event.currentTarget, parts)) event.preventDefault();
  }
</script>

<ul class="leika-inline-list">
  {#each rows as r, i (r.id)}
    <li class={{ blank: !r.text }}>
      <InlineField
        bind:value={() => r.text, (v) => (r.text = v.replace(/\s*\n\s*/g, ' '))}
        bind:field={r.field}
        label="{label}, {i + 1}"
        placeholder={i === rows.length - 1 ? placeholder : ''}
        onkeydown={(e) => onkeydown(e, i)}
        onpaste={(e) => onpaste(e, i)}
      />
    </li>
  {/each}
</ul>
{#if name}<input type="hidden" {name} value={lines} />{/if}

<style>
  /* En colonne souple, l'écart ne fusionne pas avec les marges négatives des champs : les puces gardent leur place. */
  .leika-inline-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-004);
    margin: 0;
    padding-left: calc(var(--space-016) + var(--space-004));
  }
  .blank::marker {
    color: var(--foreground-neutral-muted);
  }
</style>
