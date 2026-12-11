import { stringsFor, type Locale, type Strings } from './i18n';
import type { ProblemDetails } from './types';
import styles from './styles.css?inline';

/**
 * The widget is a tiny state machine — idle → pending → success | error.
 * It owns its own DOM root inside the user-supplied container and never
 * touches outside elements.
 */
export interface WidgetCallbacks {
  onConfirm(): void;
}

export class Widget {
  private readonly root: HTMLElement;

  private readonly strings: Strings;

  private readonly callbacks: WidgetCallbacks;

  private button?: HTMLButtonElement;

  private static stylesInjected = false;

  constructor(root: HTMLElement, locale: Locale | undefined, callbacks: WidgetCallbacks) {
    this.root = root;
    this.strings = stringsFor(locale);
    this.callbacks = callbacks;

    Widget.injectStylesOnce();

    this.root.classList.add('vorgio-checkout');
    this.renderIdle();
  }

  renderIdle(): void {
    this.root.innerHTML = '';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'vorgio-checkout__button';
    button.textContent = this.strings.idleButton;
    button.addEventListener('click', () => this.callbacks.onConfirm());
    this.button = button;
    this.root.appendChild(button);
  }

  renderPending(): void {
    if (!this.button) return;
    this.button.disabled = true;
    this.button.innerHTML = '';
    const spinner = document.createElement('span');
    spinner.className = 'vorgio-checkout__spinner';
    spinner.setAttribute('aria-hidden', 'true');
    this.button.appendChild(spinner);
    this.button.appendChild(document.createTextNode(this.strings.pending));
  }

  renderSuccess(email?: string): void {
    this.root.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'vorgio-checkout__success';

    const icon = document.createElement('span');
    icon.className = 'vorgio-checkout__success-icon';
    icon.textContent = '✓';
    icon.setAttribute('aria-hidden', 'true');

    const body = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'vorgio-checkout__title';
    title.textContent = this.strings.successTitle;
    const detail = document.createElement('p');
    detail.className = 'vorgio-checkout__body';
    detail.textContent = this.strings.successBody(email);
    body.appendChild(title);
    body.appendChild(detail);

    wrap.appendChild(icon);
    wrap.appendChild(body);
    this.root.appendChild(wrap);
  }

  renderError(error: ProblemDetails): void {
    this.root.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'vorgio-checkout__error';

    const icon = document.createElement('span');
    icon.className = 'vorgio-checkout__error-icon';
    icon.textContent = '!';
    icon.setAttribute('aria-hidden', 'true');

    const body = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'vorgio-checkout__title';
    title.textContent = this.strings.errorTitle;

    const detail = document.createElement('p');
    detail.className = 'vorgio-checkout__body';
    detail.textContent = this.detailFor(error);

    body.appendChild(title);
    body.appendChild(detail);

    wrap.appendChild(icon);
    wrap.appendChild(body);
    this.root.appendChild(wrap);
  }

  unmount(): void {
    this.root.innerHTML = '';
    this.root.classList.remove('vorgio-checkout');
  }

  private detailFor(error: ProblemDetails): string {
    const e = this.strings.errors;
    if (error.status === 404) return e.notFound;
    if (error.status === 409) {
      return isSubscriptionExists(error) ? e.subscriptionExists : e.conflict;
    }
    if (error.status === 410) return e.expired;
    if (error.status === 0) return e.network;
    if (typeof error.detail === 'string' && error.detail.length > 0) return error.detail;
    return e.generic;
  }

  private static injectStylesOnce(): void {
    if (Widget.stylesInjected) return;
    if (typeof document === 'undefined') return;
    const style = document.createElement('style');
    style.setAttribute('data-vorgio-styles', '');
    style.textContent = styles;
    document.head.appendChild(style);
    Widget.stylesInjected = true;
  }
}

/** Problem-type suffix the server sends with a 409 for a client that already has a running subscription. */
const SUBSCRIPTION_EXISTS_SUFFIX = '/subscription-exists';

/**
 * Matches by suffix so staging / self-hosted origins (`https://<host>/problems/subscription-exists`)
 * match as well; the server may send a non-string `type`, hence the guard.
 */
function isSubscriptionExists(error: ProblemDetails): boolean {
  return typeof error.type === 'string' && error.type.endsWith(SUBSCRIPTION_EXISTS_SUFFIX);
}
