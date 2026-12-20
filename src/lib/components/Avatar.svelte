<script lang="ts">
  /**
   * Avatar à initiales. Figma : « Avatar » (Default 24 px, Compact 16 px ; neutral, blue,
   * green, amber, red).
   * Usage : identifier une personne (contact, recruteur) ou une entreprise dans une liste.
   * `name` sert au texte alternatif et aux initiales ; la couleur peut suivre une catégorie.
   */
  type Props = {
    name: string;
    color?: 'neutral' | 'blue' | 'green' | 'amber' | 'red';
    size?: 'default' | 'compact';
    class?: string;
  };

  let { name, color = 'neutral', size = 'default', class: className = '' }: Props = $props();

  const initials = $derived(
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, size === 'compact' ? 1 : 2)
      .map((part) => part[0]!.toUpperCase())
      .join(''),
  );
</script>

<span class="leika-avatar {color} {size} {className}" role="img" aria-label={name}>{initials}</span>

<style>
  .leika-avatar {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 24px;
    height: 24px;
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
  .neutral {
    background: var(--background-action-default);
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
</style>
