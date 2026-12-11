import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Widget } from '../src/widget';

function mount(): { root: HTMLDivElement; widget: Widget; onConfirm: ReturnType<typeof vi.fn> } {
  const root = document.createElement('div');
  document.body.appendChild(root);
  const onConfirm = vi.fn();
  const widget = new Widget(root, 'en', { onConfirm });
  return { root, widget, onConfirm };
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('Widget', () => {
  it('renders an idle button on mount', () => {
    const { root } = mount();
    expect(root.classList.contains('vorgio-checkout')).toBe(true);
    const button = root.querySelector<HTMLButtonElement>('button.vorgio-checkout__button');
    expect(button?.textContent).toBe('Complete order');
    expect(button?.disabled).toBe(false);
  });

  it('fires onConfirm when the idle button is clicked', () => {
    const { root, onConfirm } = mount();
    root.querySelector('button')!.click();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('disables the button and shows a spinner in pending state', () => {
    const { root, widget } = mount();
    widget.renderPending();
    const button = root.querySelector<HTMLButtonElement>('button.vorgio-checkout__button')!;
    expect(button.disabled).toBe(true);
    expect(root.querySelector('.vorgio-checkout__spinner')).not.toBeNull();
    expect(button.textContent).toContain('Sending invoice');
  });

  it('renders a success card with the recipient email', () => {
    const { root, widget } = mount();
    widget.renderSuccess('jane@example.com');
    expect(root.querySelector('.vorgio-checkout__success')).not.toBeNull();
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toContain('jane@example.com');
  });

  it('renders a localized error for known status codes', () => {
    const { root, widget } = mount();
    widget.renderError({ type: 'about:blank', title: 'Conflict', status: 409 });
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toMatch(
      /already been completed/,
    );

    widget.renderError({ type: 'about:blank', title: 'Gone', status: 410 });
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toMatch(/expired/);

    widget.renderError({ type: 'about:blank', title: 'Net', status: 0 });
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toMatch(/[Nn]etwork/);
  });

  describe('409 subscription-exists', () => {
    const SUBSCRIPTION_EXISTS = {
      type: 'https://vorgio.app/problems/subscription-exists',
      title: 'Subscription exists',
      status: 409,
    };

    function bodyFor(locale: 'de' | 'en', problem: Parameters<Widget['renderError']>[0]): string {
      const root = document.createElement('div');
      document.body.appendChild(root);
      new Widget(root, locale, { onConfirm: () => {} }).renderError(problem);
      return root.querySelector('.vorgio-checkout__body')!.textContent ?? '';
    }

    it('renders the subscription-exists message in English', () => {
      expect(bodyFor('en', SUBSCRIPTION_EXISTS)).toBe(
        'You already have a running subscription. A new one can only be started once it has ended.',
      );
    });

    it('renders the subscription-exists message in German', () => {
      expect(bodyFor('de', SUBSCRIPTION_EXISTS)).toBe(
        'Sie haben bereits ein laufendes Abonnement. Ein neues kann erst abgeschlossen werden, wenn dieses beendet ist.',
      );
    });

    it('matches the type by suffix, so other origins match too', () => {
      expect(
        bodyFor('en', {
          ...SUBSCRIPTION_EXISTS,
          type: 'https://staging.example.test/problems/subscription-exists',
        }),
      ).toMatch(/running subscription/);
    });

    it('keeps the conflict message for any other 409', () => {
      expect(bodyFor('en', { ...SUBSCRIPTION_EXISTS, type: 'about:blank' })).toBe(
        'This checkout has already been completed.',
      );
      expect(
        bodyFor('en', { ...SUBSCRIPTION_EXISTS, type: 'https://vorgio.app/problems/conflict' }),
      ).toBe('This checkout has already been completed.');
      expect(
        bodyFor('en', {
          ...SUBSCRIPTION_EXISTS,
          type: 'https://vorgio.app/problems/subscription-exists-not',
        }),
      ).toBe('This checkout has already been completed.');
      expect(bodyFor('de', { ...SUBSCRIPTION_EXISTS, type: 'about:blank' })).toBe(
        'Diese Bestellung wurde bereits abgeschlossen.',
      );
    });

    it('keeps the conflict message when the server sends a non-string type', () => {
      expect(bodyFor('en', { ...SUBSCRIPTION_EXISTS, type: null as unknown as string })).toBe(
        'This checkout has already been completed.',
      );
    });

    it('does not switch the message for that type on a non-409 status', () => {
      expect(bodyFor('en', { ...SUBSCRIPTION_EXISTS, status: 422, detail: 'Server detail.' })).toBe(
        'Server detail.',
      );
    });
  });

  it('falls back to server detail for unknown status codes', () => {
    const { root, widget } = mount();
    widget.renderError({
      type: 'about:blank',
      title: 'Validation failed',
      status: 422,
      detail: 'The client_secret is required.',
    });
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toContain('client_secret');
  });

  it('clears the DOM on unmount', () => {
    const { root, widget } = mount();
    widget.unmount();
    expect(root.innerHTML).toBe('');
    expect(root.classList.contains('vorgio-checkout')).toBe(false);
  });

  it('uses the German string table when locale=de', () => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    new Widget(root, 'de', { onConfirm: () => {} });
    expect(root.querySelector('button')!.textContent).toBe('Bestellung abschließen');
  });
});
