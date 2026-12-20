<script lang="ts">
  /**
   * Zone des toasts : coin inférieur droit, au-dessus de tout, sans décaler la page.
   * Contenu : des Toast, le plus récent en bas.
   */
  import type { Snippet } from 'svelte';

  let { label = 'Notifications', children }: { label?: string; children: Snippet } = $props();
</script>

<section class="leika-toaster" aria-label={label}>
  {@render children()}
</section>

<style>
  .leika-toaster {
    position: fixed;
    right: var(--space-016);
    bottom: var(--space-016);
    z-index: 1000;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: var(--space-008);
    pointer-events: none;
  }
  .leika-toaster > :global(*) {
    pointer-events: auto;
  }
</style>
