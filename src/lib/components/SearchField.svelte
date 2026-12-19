<script lang="ts">
  /**
   * Recherche. Figma : « Search » (Default et Filled, Default et Compact).
   * Usage : filtrer une liste ou un tableau déjà affiché. Pour lancer une recherche distante,
   * déclencher la requête au `onchange` (validation) plutôt qu'à chaque frappe.
   */
  import Icon from '../icons/Icon.svelte';
  import TextField from './TextField.svelte';

  type Props = {
    value?: string;
    placeholder?: string;
    variant?: 'default' | 'filled';
    size?: 'default' | 'compact';
    disabled?: boolean;
    label?: string;
    class?: string;
    oninput?: (event: Event) => void;
    onchange?: (event: Event) => void;
  };

  let { value = $bindable(''), placeholder = 'Rechercher', ...rest }: Props = $props();
</script>

<TextField type="search" bind:value {placeholder} {...rest}>
  {#snippet icon()}<Icon name="search" />{/snippet}
</TextField>
