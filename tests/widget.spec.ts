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
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toMatch(/already been completed/);

    widget.renderError({ type: 'about:blank', title: 'Gone', status: 410 });
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toMatch(/expired/);

    widget.renderError({ type: 'about:blank', title: 'Net', status: 0 });
    expect(root.querySelector('.vorgio-checkout__body')!.textContent).toMatch(/[Nn]etwork/);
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
