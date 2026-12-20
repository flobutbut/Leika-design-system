<script lang="ts" module>
  export type { IconName } from './icons';
</script>

<script lang="ts">
  /**
   * Pictogramme. Les dessins viennent de Material Symbols Rounded (Google, Apache 2.0), extraits par
   * scripts/build-icons.mjs : seules les icônes listées dans ce script sont embarquées.
   * Usage : toujours décoratif (aria-hidden). Un bouton sans libellé porte son aria-label.
   * Tailles courantes : 16 (contrôles compacts), 18 (boutons), 20 (large select), 24.
   */
  import { ICONS, ICON_VIEWBOX, type IconName } from './icons';

  let { name, size = 16 }: { name: IconName; size?: number } = $props();
</script>

<svg class="leika-icon" width={size} height={size} viewBox={ICON_VIEWBOX} aria-hidden="true" data-icon={name}>
  <!-- Contenu généré depuis une bibliothèque versionnée, jamais depuis une donnée utilisateur. -->
  {@html ICONS[name]}
</svg>

<style>
  .leika-icon {
    flex: none;
    display: block;
  }
</style>
