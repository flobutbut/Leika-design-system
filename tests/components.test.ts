import { flushSync, mount, tick, unmount } from 'svelte';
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

  it('Button : le point est expliqué par le titre, sans changer le libellé', () => {
    const body = render();
    const indicated = body.querySelector<HTMLButtonElement>('[data-test="indicated"]')!;
    expect(indicated.title).toBe('Tes critères ont changé.');
    expect(indicated.textContent?.trim()).toBe('Relancer');
    expect(indicated.querySelector('.indicator')?.getAttribute('aria-hidden')).toBe('true');
    expect(body.querySelector('[data-test="toggled"] .indicator')).toBeNull();
    expect(body.querySelector('[data-test="toggled"]')!.hasAttribute('title')).toBe(false);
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

  it('InlineField : nommé par son libellé, le texte du dessous suit la saisie ou sa mise en forme', () => {
    const [plain, rich] = [...render().querySelectorAll<HTMLElement>('[data-test="inline"] .leika-inline-field')] as [HTMLElement, HTMLElement];
    const field = plain.querySelector('textarea')!;
    const size = (root: HTMLElement) => root.querySelector('.leika-inline-size')!;
    expect(field.getAttribute('aria-label')).toBe('Note');
    field.value = 'Plus long';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    expect(size(plain).textContent).toBe('Plus long\u200b');
    expect(size(rich).querySelector('b')?.textContent).toBe('En');
    expect(rich.querySelector('textarea')!.value).toBe('En forme');
  });

  describe('InlineList', () => {
    const setup = () => {
      const form = render().querySelector<HTMLFormElement>('[data-test="inline-list"]')!;
      const fields = () => [...form.querySelectorAll('textarea')];
      return {
        fields,
        texts: () => fields().map((f) => f.value),
        sent: () => new FormData(form).get('sujets'),
        press: async (i: number, key: string, at: number) => {
          const field = fields()[i]!;
          field.focus();
          field.setSelectionRange(at, at);
          field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
          await tick();
          await tick();
        },
        paste: async (i: number, text: string) => {
          const event = Object.assign(new Event('paste', { bubbles: true, cancelable: true }), { clipboardData: { getData: () => text } });
          const field = fields()[i]!;
          field.setSelectionRange(field.value.length, field.value.length);
          field.dispatchEvent(event);
          await tick();
          await tick();
          return event.defaultPrevented;
        },
      };
    };

    it('garde une puce vide en bas, qui n’est pas envoyée', () => {
      const { texts, sent, fields } = setup();
      expect(texts()).toEqual(['Un', 'Deux', '']);
      expect(fields()[2]!.placeholder).toBe('Ajouter');
      expect(fields()[1]!.getAttribute('aria-label')).toBe('Sujet, 2');
      expect(sent()).toBe('Un\nDeux');
    });

    it('Entrée coupe la puce ou passe à la suivante, Retour arrière au début les réunit', async () => {
      const { texts, fields, press } = setup();
      await press(1, 'Enter', 4);
      expect(document.activeElement).toBe(fields()[2]);
      await press(1, 'Enter', 2);
      expect(texts()).toEqual(['Un', 'De', 'ux', '']);
      expect(document.activeElement).toBe(fields()[2]);
      await press(2, 'Backspace', 0);
      expect(texts()).toEqual(['Un', 'Deux', '']);
      expect(fields()[1]!.selectionStart).toBe(2);
    });

    it('coller plusieurs lignes en fait des puces, sauf au-delà du maximum', async () => {
      const { texts, sent, paste } = setup();
      expect(await paste(1, ' a\nb\nc\nd')).toBe(false);
      expect(texts()).toEqual(['Un', 'Deux', '']);
      expect(await paste(2, 'Trois\nQuatre')).toBe(true);
      expect(sent()).toBe('Un\nDeux\nTrois\nQuatre');
      expect(texts()).toHaveLength(4);
    });
  });

  describe('Select', () => {
    const setup = () => {
      const root = render().querySelector<HTMLElement>('[data-test="select"]')!;
      const list = root.querySelector<HTMLElement>('[role="listbox"]')!;
      // jsdom ne connaît ni les popovers ni la mise en page.
      Object.assign(list, { showPopover: () => {}, hidePopover: () => {} });
      for (const option of list.children) option.scrollIntoView = () => {};
      const field = root.querySelector<HTMLButtonElement>('[role="combobox"]')!;
      const press = (key: string) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        field.dispatchEvent(event);
        flushSync();
        return event;
      };
      return {
        root, list, field, press,
        select: root.querySelector('select')!,
        active: () => document.getElementById(field.getAttribute('aria-activedescendant') ?? '')?.textContent,
      };
    };
    const changes = (root: HTMLElement) => {
      const seen: string[] = [];
      root.addEventListener('change', (e) => seen.push((e.target as HTMLSelectElement).value));
      return seen;
    };

    it('montre la valeur liée, nommée par son libellé, et la garde pour le formulaire', () => {
      const { root, field, select } = setup();
      expect(field.textContent).toBe('Bleu');
      expect(document.getElementById(field.getAttribute('aria-labelledby')!)?.textContent).toBe('Couleur');
      expect(new FormData(root.querySelector('form')!).get('couleur')).toBe('b');
      expect(select.tabIndex).toBe(-1);
    });

    it('au clavier : ouvre sur le choix, saute l’option désactivée, choisit et prévient une fois', () => {
      const { root, field, press, active } = setup();
      const seen = changes(root);
      press('ArrowDown');
      expect(field.getAttribute('aria-expanded')).toBe('true');
      expect(active()).toBe('Bleu');
      press('ArrowDown');
      expect(active()).toBe('Écru');
      press('Enter');
      expect(field.getAttribute('aria-expanded')).toBe('false');
      expect(field.textContent).toBe('Écru');
      expect(seen).toEqual(['e']);
    });

    it('Échap referme sans rien changer ni atteindre le dialogue autour', () => {
      const { root, field, press } = setup();
      const seen = changes(root);
      let outside = 0;
      const heard = (e: KeyboardEvent) => void (e.key === 'Escape' && outside++);
      window.addEventListener('keydown', heard);
      press('ArrowDown');
      press('Home');
      expect(press('Escape').defaultPrevented).toBe(true);
      expect([field.textContent, seen, outside]).toEqual(['Bleu', [], 0]);
      press('Escape');
      expect(outside).toBe(1);
      window.removeEventListener('keydown', heard);
    });

    it('les premières lettres mènent à l’option, sans tenir compte des accents', () => {
      const { press, active } = setup();
      press('e');
      expect(active()).toBe('Écru');
    });

    it('à la souris : choisit l’option touchée, ignore celle qui est désactivée', () => {
      const { root, field, list } = setup();
      const seen = changes(root);
      const [first, , off] = list.querySelectorAll<HTMLElement>('[role="option"]');
      field.click();
      flushSync();
      off!.click();
      first!.click();
      flushSync();
      expect(seen).toEqual(['a']);
      expect(field.textContent).toBe('Ambre');
    });

    it('suit la remise à zéro du formulaire, comme une liste native', async () => {
      const { root, field, press } = setup();
      press('End');
      press('Enter');
      expect(field.textContent).toBe('Écru');
      root.querySelector('form')!.reset();
      await new Promise((done) => setTimeout(done));
      flushSync();
      expect(field.textContent).toBe('Ambre');
    });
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
