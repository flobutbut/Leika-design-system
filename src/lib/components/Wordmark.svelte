<script lang="ts">
  /**
   * Logotype texte. Figma : « Logo » (Lora SemiBold 16/18).
   * Usage : en tête du panneau de navigation, une seule fois par écran.
   */
  type Props = { children?: import('svelte').Snippet; href?: string; class?: string };
  let { children, href, class: className = '' }: Props = $props();
</script>

{#if href}
  <a class="leika-wordmark {className}" {href}>{#if children}{@render children()}{:else}Leika{/if}</a>
{:else}
  <span class="leika-wordmark {className}">{#if children}{@render children()}{:else}Leika{/if}</span>
{/if}

<style>
  .leika-wordmark {
    font-family: var(--family-brand);
    font-size: var(--size-016);
    line-height: var(--line-height-018);
    font-weight: var(--weight-semibold);
    color: var(--foreground-neutral-default);
    text-decoration: none;
  }
</style>
