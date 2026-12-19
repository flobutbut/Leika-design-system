<script lang="ts" module>
  /**
   * Pictogrammes provisoires, en trait (viewBox 16, épaisseur 1,4, currentColor).
   * À remplacer par l'export SVG de la section « 02 · Icônes » du Figma : seuls les noms
   * sont stables, le dessin changera.
   */
  export type IconName =
    | 'chevron-down'
    | 'chevron-right'
    | 'chevron-left'
    | 'plus'
    | 'close'
    | 'search'
    | 'check'
    | 'minus'
    | 'alert'
    | 'valid';
</script>

<script lang="ts">
  let { name, size = 16 }: { name: IconName; size?: number } = $props();
</script>

<svg
  class="leika-icon"
  width={size}
  height={size}
  viewBox="0 0 16 16"
  fill="none"
  aria-hidden="true"
  data-icon={name}
>
  {#if name === 'chevron-down'}
    <path d="m4.5 6.2 3.5 3.6 3.5-3.6" />
  {:else if name === 'chevron-right'}
    <path d="m6.2 4.5 3.6 3.5-3.6 3.5" />
  {:else if name === 'chevron-left'}
    <path d="M9.8 4.5 6.2 8l3.6 3.5" />
  {:else if name === 'plus'}
    <path d="M8 3v10M3 8h10" />
  {:else if name === 'close'}
    <path d="m4 4 8 8M12 4l-8 8" />
  {:else if name === 'search'}
    <circle cx="7" cy="7" r="4.2" /><path d="m10.2 10.2 3.3 3.3" />
  {:else if name === 'check'}
    <path d="m3.8 8.3 2.7 2.7 5.7-6" />
  {:else if name === 'minus'}
    <path d="M4 8h8" />
  {:else if name === 'alert'}
    <path d="M8 2.4 14 13H2zM8 6.5v3M8 11.2v.01" />
  {:else if name === 'valid'}
    <circle cx="8" cy="8" r="5.6" /><path d="m5.4 8.2 1.8 1.8 3.4-3.6" />
  {/if}
</svg>

<style>
  .leika-icon {
    flex: none;
    display: block;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
