<script lang="ts">
  /**
   * Menu. Figma : « menu » (272 px) et « Option » (44 px ; Default, Hover, Active). Rendus à
   * vérifier contre le Figma.
   * Usage : liste d'actions ou de choix posée sur la page (menu contextuel, choix d'étape).
   * Le positionnement (ancre, ouverture, fermeture) reste à la charge du parent ; le menu gère
   * la navigation au clavier entre ses options. Contenu : des MenuOption.
   */
  import type { Snippet } from 'svelte';

  type Props = { label: string; class?: string; children: Snippet };
  let { label, class: className = '', children }: Props = $props();

  function onkeydown(event: KeyboardEvent) {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const items = [
      ...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])'),
    ];
    const index = items.indexOf(document.activeElement as HTMLElement);
    items[(index + step + items.length) % items.length]?.focus();
  }
</script>

<div class="leika-menu {className}" role="menu" aria-label={label} tabindex="-1" {onkeydown}>
  {@render children()}
</div>

<style>
  .leika-menu {
    display: flex;
    flex-direction: column;
    gap: var(--space-002);
    width: 272px;
    padding: var(--space-004);
    border: 1px solid var(--border-neutral-subtle);
    border-radius: var(--radius-006);
    background: var(--background-surface-default);
    box-shadow:
      0 1px 2px var(--shadow-neutral-subtle),
      0 4px 16px var(--shadow-neutral-subtle);
  }
</style>
