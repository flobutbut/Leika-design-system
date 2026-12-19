<script lang="ts">
  /**
   * Message de retour. Figma : « Feedback » (44 px ; Error, Loading, Success). Détails à
   * vérifier contre le Figma.
   * Usage : le résultat d'une action ou d'une synchronisation (lecture des mails, vérification
   * des offres), en haut de la zone concernée. Une erreur propose une action (`action`) pour
   * réessayer. Annoncé aux lecteurs d'écran : alert pour une erreur, status sinon.
   */
  import type { Snippet } from 'svelte';
  import Icon from '../icons/Icon.svelte';

  type Props = {
    kind?: 'error' | 'loading' | 'success';
    class?: string;
    children: Snippet;
    action?: Snippet;
  };

  let { kind = 'success', class: className = '', children, action }: Props = $props();
</script>

<div class="leika-feedback {kind} {className}" role={kind === 'error' ? 'alert' : 'status'}>
  {#if kind === 'loading'}
    <span class="spinner" aria-hidden="true"></span>
  {:else}
    <Icon name={kind === 'error' ? 'alert' : 'valid'} />
  {/if}
  <span class="message">{@render children()}</span>
  {#if action}<span class="action">{@render action()}</span>{/if}
</div>

<style>
  .leika-feedback {
    display: flex;
    align-items: center;
    gap: var(--space-008);
    min-height: 44px;
    padding: var(--space-006) var(--space-012);
    border-radius: var(--radius-004);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
  }
  .message {
    flex: 1;
    min-width: 0;
  }
  .error {
    background: var(--background-status-error);
    color: var(--foreground-status-error);
  }
  .success {
    background: var(--background-status-success);
    color: var(--foreground-status-success);
  }
  .loading {
    color: var(--foreground-neutral-muted);
  }
  .spinner {
    width: 14px;
    height: 14px;
    border: 1.4px solid var(--border-neutral-subtle);
    border-top-color: var(--foreground-neutral-muted);
    border-radius: 50%;
    animation: spin 800ms linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(1turn);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation-duration: 2400ms;
    }
  }
</style>
