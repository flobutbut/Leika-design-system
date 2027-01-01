<script lang="ts" module>
  export type Segment = { value: string; label: string; icon?: import('svelte').Snippet; /** Icône seule : le libellé devient l'infobulle et le nom accessible. */ iconOnly?: boolean };
</script>

<script lang="ts">
  /**
   * Contrôle segmenté. Figma : « Segmented control » (36 px) et « .Segmented control/item »
   * (28 px, Off / On). Rendu de l'état On à vérifier contre le Figma.
   * Usage : basculer entre des vues d'une même donnée (Kanban, Frise, Liste). Deux à cinq
   * segments, libellés courts. Se comporte comme un groupe radio au clavier.
   * Variante : `filled` (par défaut) sur une surface (tuile, menu, fenêtre) ; `outline` sur le
   * canevas, qui a la même couleur que le rail plein : le contour redessine alors le contrôle.
   * `outline` n'existe pas encore dans le Figma.
   * Le segment choisi porte un contour appuyé (plus de 3:1) : les fonds seuls se distinguent à peine.
   */
  type Props = {
    value?: string;
    segments: Segment[];
    label: string;
    variant?: 'filled' | 'outline';
    class?: string;
    onchange?: (value: string) => void;
  };

  let { value = $bindable(''), segments, label, variant = 'filled', class: className = '', onchange }: Props = $props();

  function select(next: string) {
    value = next;
    onchange?.(next);
  }

  function onkeydown(event: KeyboardEvent) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = segments.findIndex((s) => s.value === value);
    const next = segments[(index + step + segments.length) % segments.length];
    if (!next) return;
    select(next.value);
    (event.currentTarget as HTMLElement)
      .querySelector<HTMLElement>(`[data-value="${CSS.escape(next.value)}"]`)
      ?.focus();
  }
</script>

<div class={['leika-segmented', variant, className]} role="radiogroup" aria-label={label} tabindex="-1" {onkeydown}>
  {#each segments as segment (segment.value)}
    <button class={{ 'on': segment.value === value, 'icon-only': segment.iconOnly && !!segment.icon }}
      type="button"
      role="radio"
      aria-checked={segment.value === value}
      tabindex={segment.value === value ? 0 : -1}
      data-value={segment.value}
      aria-label={segment.iconOnly && segment.icon ? segment.label : undefined}
      title={segment.iconOnly && segment.icon ? segment.label : undefined}
      onclick={() => select(segment.value)}
    >
      {#if segment.icon}{@render segment.icon()}{/if}
      {#if !(segment.iconOnly && segment.icon)}{segment.label}{/if}
    </button>
  {/each}
</div>

<style>
  .leika-segmented {
    display: inline-flex;
    gap: var(--space-002);
    height: 36px;
    padding: var(--space-004);
    border-radius: var(--radius-006);
    background: var(--background-surface-muted);
  }
  /* Même habillage qu'un champ posé à côté : fond de surface et contour. */
  .outline {
    padding: calc(var(--space-004) - 1px);
    border: 1px solid var(--border-neutral-default);
    background: var(--background-surface-default);
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: var(--space-006);
    height: 28px;
    margin: 0;
    padding: 0 var(--space-012);
    border: 1px solid transparent;
    border-radius: var(--radius-004);
    background: none;
    color: var(--foreground-neutral-muted);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    cursor: pointer;
  }
  button.icon-only {
    padding: 0 var(--space-006);
  }
  button:hover:not(.on) {
    background: var(--background-state-hover);
  }
  button.on {
    border-color: var(--border-neutral-strong);
    background: var(--background-surface-default);
    color: var(--foreground-neutral-default);
    box-shadow: 0 1px 2px var(--shadow-neutral-subtle);
  }
  .outline button.on {
    background: var(--background-state-selected);
    box-shadow: none;
  }
  button:focus-visible {
    outline: none;
    border-color: var(--border-state-focus);
  }
</style>
