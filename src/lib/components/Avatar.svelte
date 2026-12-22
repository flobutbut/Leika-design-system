<script lang="ts">
  /**
   * Avatar à initiales, ou à image. Figma : « Avatar » (Default 24 px, Compact 16 px ; neutral, blue,
   * green, amber, red).
   * Usage : identifier une personne (contact, recruteur) ou une entreprise dans une liste.
   * `name` sert au texte alternatif et aux initiales ; la couleur peut suivre une catégorie.
   * `src` : photo ou logo. Tant qu'elle charge, ou si elle échoue, les initiales restent.
   * `shape="square"` : coins à peine arrondis, pour un logo d'entreprise, qu'un cercle rognerait.
   */
  type Props = {
    name: string;
    color?: 'neutral' | 'blue' | 'green' | 'amber' | 'red';
    size?: 'default' | 'compact';
    shape?: 'round' | 'square';
    src?: string | null;
    class?: string;
  };

  let { name, color = 'neutral', size = 'default', shape = 'round', src = null, class: className = '' }: Props = $props();

  let loaded = $state<string | null>(null);
  let failed = $state<string | null>(null);
  const showImage = $derived(!!src && failed !== src);

  const initials = $derived(
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, size === 'compact' ? 1 : 2)
      .map((part) => part[0]!.toUpperCase())
      .join(''),
  );
</script>

<span
  class={['leika-avatar', color, size, shape, { image: showImage && loaded === src }, className]}
  role="img"
  aria-label={name}
>
  {#if !(showImage && loaded === src)}{initials}{/if}{#if showImage}<img
      {src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      class={{ pending: loaded !== src }}
      onload={() => (loaded = src)}
      onerror={() => (failed = src)}
    />{/if}</span
>

<style>
  .leika-avatar {
    position: relative;
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 24px;
    height: 24px;
    overflow: hidden;
    border-radius: var(--radius-full);
    color: var(--foreground-inverse-default);
    font-size: var(--size-010);
    line-height: var(--line-height-012);
    font-weight: var(--weight-semibold);
    user-select: none;
  }
  .compact {
    width: 16px;
    height: 16px;
    font-size: 8px;
  }
  .square {
    border-radius: var(--radius-004);
  }
  /* À l'encre, pas à l'accent : un avatar neutre le reste quelle que soit la famille de couleurs. */
  .neutral {
    background: var(--background-surface-inverse);
  }
  .blue,
  .green,
  .amber,
  .red {
    color: var(--foreground-on-color-default);
  }
  .blue {
    background: var(--palette-blue-700);
  }
  .green {
    background: var(--palette-green-700);
  }
  .amber {
    background: var(--palette-amber-700);
  }
  .red {
    background: var(--palette-red-700);
  }
  /* Un logo garde ses propres couleurs : fond de surface et filet, pour qu'un logo blanc reste visible. */
  .image {
    background: var(--background-surface-default);
    box-shadow: inset 0 0 0 1px var(--border-neutral-subtle);
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  /* Invisible mais rendue : une image masquée par « hidden » ne se chargerait jamais en lazy. */
  img.pending {
    position: absolute;
    inset: 0;
    opacity: 0;
  }
</style>
