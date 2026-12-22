import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import Harness from './Harness.svelte';

let app: ReturnType<typeof mount> | undefined;
afterEach(() => {
  if (app) unmount(app);
  document.body.innerHTML = '';
});

function render() {
  app = mount(Harness, { target: document.body });
  flushSync();
  return document.body;
}

describe('composants', () => {
  it('Button : bascule exposée par aria-pressed, type button par défaut', () => {
    const body = render();
    const toggled = body.querySelector<HTMLButtonElement>('[data-test="toggled"]')!;
    expect(toggled.getAttribute('aria-pressed')).toBe('true');
    expect(toggled.type).toBe('button');
    expect(toggled.classList.contains('tertiary')).toBe(true);
  });

  it('TextField : le libellé est relié au champ, l’erreur est annoncée', () => {
    const body = render();
    const input = body.querySelector<HTMLInputElement>('[data-test="field"] input')!;
    const label = input.closest('label')!;
    expect(label.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const error = body.querySelector(`#${input.getAttribute('aria-describedby')}`)!;
    expect(error.textContent).toBe('Sous le plancher.');
  });

  it('Select : affiche les options et la valeur liée', () => {
    const body = render();
    const select = body.querySelector<HTMLSelectElement>('[data-test="select"] select')!;
    expect(select.options).toHaveLength(3);
    expect(select.value).toBe('b');
  });

  it('SegmentedControl : un seul segment coché, flèches pour changer', () => {
    const body = render();
    const group = body.querySelector<HTMLElement>('[role="radiogroup"]')!;
    const checked = () => [...group.querySelectorAll('[aria-checked="true"]')].map((b) => b.textContent?.trim());
    expect(checked()).toEqual(['Kanban']);
    group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    flushSync();
    expect(checked()).toEqual(['Frise']);
  });

  it('SegmentedControl : rail plein par défaut, contour sur demande', () => {
    const [filled, outline] = render().querySelectorAll('[role="radiogroup"]');
    expect(filled!.classList.contains('outline')).toBe(false);
    expect(outline!.classList.contains('outline')).toBe(true);
  });

  it('Switch : rôle switch et état lié', () => {
    const body = render();
    const input = body.querySelector<HTMLInputElement>('[role="switch"]')!;
    expect(input.checked).toBe(true);
  });

  it('Feedback : une erreur est une alerte', () => {
    const body = render();
    expect(body.querySelector('[role="alert"]')?.textContent).toContain('Échec');
  });

  it('Avatar : initiales et nom accessible', () => {
    const body = render();
    const avatar = body.querySelector('[role="img"]')!;
    expect(avatar.textContent).toBe('CE');
    expect(avatar.getAttribute('aria-label')).toBe('Camille Exemple');
  });

  it('Avatar : le logo remplace les initiales une fois chargé, elles reviennent s\'il échoue', () => {
    const body = render();
    const avatar = body.querySelector('[data-test="logo"] [role="img"]')!;
    const img = avatar.querySelector('img')!;
    expect(avatar.textContent).toBe('AC');
    img.dispatchEvent(new Event('load'));
    flushSync();
    expect(avatar.textContent).toBe('');
    expect(avatar.classList.contains('image')).toBe(true);
    img.dispatchEvent(new Event('error'));
    flushSync();
    expect(avatar.textContent).toBe('AC');
    expect(avatar.querySelector('img')).toBeNull();
  });
});
