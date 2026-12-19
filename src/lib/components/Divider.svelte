<script lang="ts">
  /**
   * Séparateur. Figma : « Divider » (horizontal ou vertical, avec ou sans marge).
   * Usage : séparer des sections d'un panneau. Entre deux groupes de boutons, préférer
   * l'espacement ; le séparateur vertical sert dans les barres d'outils.
   */
  type Props = { orientation?: 'horizontal' | 'vertical'; inset?: boolean; class?: string };
  let { orientation = 'horizontal', inset = false, class: className = '' }: Props = $props();
</script>

<div class={['leika-divider', orientation, className, { 'inset': inset }]} role="separator" aria-orientation={orientation}></div>

<style>
  .leika-divider {
    flex: none;
    background: var(--border-neutral-subtle);
  }
  .horizontal {
    height: 1px;
    width: 100%;
  }
  .horizontal.inset {
    margin: var(--space-008) 0;
  }
  .vertical {
    width: 1px;
    align-self: stretch;
  }
  .vertical.inset {
    margin: 0 var(--space-008);
  }
</style>
