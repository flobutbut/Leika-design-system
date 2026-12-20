<script lang="ts">
  /**
   * Toast : message éphémère, posé au-dessus de la page, qui ne déplace aucun contenu.
   * Usage : suivre une tâche longue lancée par l'utilisateur (en cours, terminée, en échec) et
   * proposer d'y revenir (`action`). À placer dans un Toaster. Pas de Figma pour l'instant.
   * Annoncé aux lecteurs d'écran : alert pour une erreur, status sinon.
   */
  import type { Snippet } from 'svelte';
  import Icon from '../icons/Icon.svelte';

  type Props = {
    kind?: 'error' | 'loading' | 'success';
    title: string;
    class?: string;
    children?: Snippet;
    action?: Snippet;
    onclose?: () => void;
  };

  let { kind = 'success', title, class: className = '', children, action, onclose }: Props = $props();
</script>

<div class="leika-toast {kind} {className}" role={kind === 'error' ? 'alert' : 'status'}>
  <span class="lead">
    {#if kind === 'loading'}
      <span class="spinner" aria-hidden="true"></span>
    {:else}
      <Icon name={kind === 'error' ? 'alert' : 'valid'} size={16} />
    {/if}
  </span>
  <div class="body">
    <p class="title">{title}</p>
    {#if children}<p class="text">{@render children()}</p>{/if}
    {#if action}<div class="action">{@render action()}</div>{/if}
  </div>
  {#if onclose}
    <button type="button" class="close" aria-label="Fermer" onclick={onclose}><Icon name="close" size={14} /></button>
  {/if}
</div>

<style>
  .leika-toast {
    display: flex;
    align-items: flex-start;
    gap: var(--space-008);
    width: 340px;
    max-width: calc(100vw - 32px);
    padding: var(--space-012);
    border: 1px solid var(--border-neutral-subtle);
    border-radius: var(--radius-006);
    background: var(--background-surface-default);
    color: var(--foreground-neutral-default);
    box-shadow:
      0 1px 2px var(--shadow-neutral-subtle),
      0 8px 24px var(--shadow-neutral-raised);
    font-size: var(--size-012);
    line-height: var(--line-height-016);
    animation: enter 180ms ease-out;
  }
  .lead {
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    flex: none;
  }
  .error .lead {
    color: var(--foreground-status-error);
  }
  .success .lead {
    color: var(--foreground-status-success);
  }
  .body {
    flex: 1;
    min-width: 0;
  }
  .title {
    margin: 0;
    font-weight: var(--weight-semibold);
  }
  .text {
    margin: var(--space-002) 0 0;
    color: var(--foreground-neutral-muted);
  }
  .action {
    display: flex;
    gap: var(--space-008);
    margin-top: var(--space-008);
  }
  .close {
    display: grid;
    place-items: center;
    flex: none;
    width: 20px;
    height: 20px;
    margin: -2px -2px 0 0;
    padding: 0;
    border: 0;
    border-radius: var(--radius-004);
    background: none;
    color: var(--foreground-neutral-muted);
    cursor: pointer;
  }
  .close:hover {
    color: var(--foreground-neutral-default);
    background: var(--background-state-hover);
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
  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .leika-toast {
      animation: none;
    }
    .spinner {
      animation-duration: 2400ms;
    }
  }
</style>
