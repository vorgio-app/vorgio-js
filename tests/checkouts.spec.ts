import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from '../src/checkouts';

const VALID_SECRET = 'cs_01krc70c80rqhdsehgq7b46pg0_secret_abcdefghijklmnopqrstuvwxyz0';
const ORIGINAL_FETCH = globalThis.fetch;

function setFetch(handler: (url: string, init: RequestInit) => Response | Promise<Response>) {
  const fn = vi.fn((url: string, init?: RequestInit) => Promise.resolve(handler(url, init ?? {})));
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

beforeEach(() => {
  document.body.innerHTML = '<div id="mount"></div>';
});

afterEach(() => {
  globalThis.fetch = ORIGINAL_FETCH;
  vi.restoreAllMocks();
});

describe('Vorgio.checkouts.create', () => {
  it('rejects a malformed clientSecret synchronously', () => {
    expect(() =>
      create({
        clientSecret: 'cs_too_short',
        container: '#mount',
      }),
    ).toThrowError(/unexpected shape/);
  });

  it('rejects when the container selector misses', () => {
    expect(() =>
      create({
        clientSecret: VALID_SECRET,
        container: '#does-not-exist',
      }),
    ).toThrowError(/container did not resolve/);
  });

  it('targets POST {baseUrl}/api/v1/checkout-intents/{id}/confirm with the secret body', async () => {
    const fetchFn = setFetch(
      (_, _init) =>
        new Response(
          JSON.stringify({
            data: {
              id: 'whatever',
              status: 'confirmed',
              return_url: null,
              invoice: { id: 'inv_1', number: 'INV-1', client: { email: 'a@b.c' } },
            },
          }),
          { status: 200 },
        ),
    );

    create({
      clientSecret: VALID_SECRET,
      container: '#mount',
      baseUrl: 'http://localhost:8000',
      locale: 'en',
    });

    document.querySelector<HTMLButtonElement>('button.vorgio-checkout__button')!.click();
    await new Promise((r) => setTimeout(r, 0));

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe(
      'http://localhost:8000/api/v1/checkout-intents/01krc70c80rqhdsehgq7b46pg0/confirm',
    );
    expect(JSON.parse((init as RequestInit).body as string)).toEqual({
      client_secret: VALID_SECRET,
    });
  });

  it('renders a success card and fires onConfirmed on 200', async () => {
    setFetch(
      () =>
        new Response(
          JSON.stringify({
            data: {
              id: 'i',
              status: 'confirmed',
              return_url: null,
              invoice: { id: 'inv_42', number: 'INV-42', client: { email: 'jane@x.io' } },
            },
          }),
          { status: 200 },
        ),
    );

    const onConfirmed = vi.fn();
    const onError = vi.fn();
    create({
      clientSecret: VALID_SECRET,
      container: '#mount',
      baseUrl: 'http://localhost:8000',
      locale: 'en',
      onConfirmed,
      onError,
    });

    document.querySelector<HTMLButtonElement>('button.vorgio-checkout__button')!.click();
    await new Promise((r) => setTimeout(r, 5));

    expect(onError).not.toHaveBeenCalled();
    expect(onConfirmed).toHaveBeenCalledWith({ invoiceId: 'inv_42', invoiceNumber: 'INV-42' });
    expect(document.querySelector('.vorgio-checkout__success')).not.toBeNull();
    expect(document.body.textContent).toContain('jane@x.io');
  });

  it('renders an error and fires onError on 409', async () => {
    setFetch(
      () =>
        new Response(
          JSON.stringify({
            type: 'https://accounting.example/problems/conflict',
            title: 'Already confirmed',
            status: 409,
          }),
          { status: 409 },
        ),
    );

    const onError = vi.fn();
    create({
      clientSecret: VALID_SECRET,
      container: '#mount',
      baseUrl: 'http://localhost:8000',
      locale: 'en',
      onError,
    });

    document.querySelector<HTMLButtonElement>('button.vorgio-checkout__button')!.click();
    await new Promise((r) => setTimeout(r, 5));

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ status: 409, title: 'Already confirmed' }),
    );
    expect(document.querySelector('.vorgio-checkout__error')).not.toBeNull();
    expect(document.body.textContent).toMatch(/already been completed/);
  });

  it('renders the expired error on 410', async () => {
    setFetch(
      () =>
        new Response(JSON.stringify({ type: 'about:blank', title: 'Gone', status: 410 }), {
          status: 410,
        }),
    );

    const onError = vi.fn();
    create({
      clientSecret: VALID_SECRET,
      container: '#mount',
      baseUrl: 'http://localhost:8000',
      locale: 'en',
      onError,
    });

    document.querySelector<HTMLButtonElement>('button.vorgio-checkout__button')!.click();
    await new Promise((r) => setTimeout(r, 5));

    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ status: 410 }));
    expect(document.body.textContent).toMatch(/expired/);
  });

  it('renders the not-found error on 404', async () => {
    setFetch(
      () =>
        new Response(JSON.stringify({ type: 'about:blank', title: 'Not Found', status: 404 }), {
          status: 404,
        }),
    );

    const onError = vi.fn();
    create({
      clientSecret: VALID_SECRET,
      container: '#mount',
      baseUrl: 'http://localhost:8000',
      locale: 'en',
      onError,
    });

    document.querySelector<HTMLButtonElement>('button.vorgio-checkout__button')!.click();
    await new Promise((r) => setTimeout(r, 5));

    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ status: 404 }));
    expect(document.body.textContent).toMatch(/could not be found/);
  });

  it('exposes unmount() that clears the DOM', () => {
    setFetch(() => new Response('{}', { status: 200 }));
    const handle = create({
      clientSecret: VALID_SECRET,
      container: '#mount',
      baseUrl: 'http://localhost:8000',
    });
    expect(document.querySelector('.vorgio-checkout')).not.toBeNull();
    handle.unmount();
    const mount = document.getElementById('mount')!;
    expect(mount.classList.contains('vorgio-checkout')).toBe(false);
    expect(mount.innerHTML).toBe('');
  });

  it('defaults to https://vorgio.app when baseUrl is omitted', async () => {
    const fetchFn = setFetch(
      () =>
        new Response(
          JSON.stringify({
            data: {
              id: 'i',
              status: 'confirmed',
              return_url: null,
              invoice: { id: 'a', number: 'b' },
            },
          }),
          { status: 200 },
        ),
    );

    create({ clientSecret: VALID_SECRET, container: '#mount' });
    document.querySelector<HTMLButtonElement>('button')!.click();
    await new Promise((r) => setTimeout(r, 5));

    const [url] = fetchFn.mock.calls[0]!;
    expect(url).toBe(
      'https://vorgio.app/api/v1/checkout-intents/01krc70c80rqhdsehgq7b46pg0/confirm',
    );
  });

  it('renders the subscription-exists error and fires onError on a 409 of that type', async () => {
    const problem = {
      type: 'https://vorgio.app/problems/subscription-exists',
      title: 'Subscription exists',
      status: 409,
      detail: 'The client already has a running subscription. Stop it before starting a new one.',
    };
    setFetch(() => new Response(JSON.stringify(problem), { status: 409 }));

    const onError = vi.fn();
    create({
      clientSecret: VALID_SECRET,
      container: '#mount',
      baseUrl: 'http://localhost:8000',
      locale: 'en',
      onError,
    });

    document.querySelector<HTMLButtonElement>('button.vorgio-checkout__button')!.click();
    await new Promise((r) => setTimeout(r, 5));

    expect(onError).toHaveBeenCalledWith(expect.objectContaining(problem));
    expect(document.querySelector('.vorgio-checkout__body')!.textContent).toBe(
      'You already have a running subscription. A new one can only be started once it has ended.',
    );
  });
});
