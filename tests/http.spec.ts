import { afterEach, describe, expect, it, vi } from 'vitest';
import { postJson, VorgioHttpError } from '../src/http';

const ORIGINAL_FETCH = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = ORIGINAL_FETCH;
  vi.restoreAllMocks();
});

function mockFetch(body: unknown, init: ResponseInit) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const fn = vi.fn(
    async (_url: string | URL | Request, _reqInit?: RequestInit) => new Response(text, init),
  );
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

describe('postJson', () => {
  it('returns the parsed body on 2xx', async () => {
    mockFetch(
      { data: { id: 'abc' } },
      { status: 200, headers: { 'content-type': 'application/json' } },
    );

    const result = await postJson<{ data: { id: string } }>('https://api.example/foo', { x: 1 });

    expect(result.data.id).toBe('abc');
  });

  it('sends application/json + Accept headers and a JSON body', async () => {
    const fn = mockFetch({ ok: true }, { status: 200 });

    await postJson('https://api.example/foo', { hello: 'world' });

    const call = fn.mock.calls[0]!;
    const init = call[1] as RequestInit;
    expect(init).toBeDefined();
    expect(init.method).toBe('POST');
    const headers = init.headers as Record<string, string>;
    expect(headers['Content-Type']).toBe('application/json');
    expect(headers.Accept).toBe('application/json');
    expect(init.body).toBe(JSON.stringify({ hello: 'world' }));
  });

  it('throws VorgioHttpError with RFC 7807 body on 4xx', async () => {
    mockFetch(
      {
        type: 'https://accounting.example/problems/conflict',
        title: 'Already confirmed',
        status: 409,
        detail: 'Intent has been confirmed already.',
      },
      { status: 409 },
    );

    await expect(postJson('https://api.example/foo', {})).rejects.toMatchObject({
      name: 'VorgioHttpError',
      problem: {
        type: 'https://accounting.example/problems/conflict',
        title: 'Already confirmed',
        status: 409,
        detail: 'Intent has been confirmed already.',
      },
    });
  });

  it('synthesizes a problem when 4xx body is empty or not JSON', async () => {
    mockFetch('Service Unavailable', { status: 503 });

    try {
      await postJson('https://api.example/foo', {});
      throw new Error('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(VorgioHttpError);
      const problem = (err as VorgioHttpError).problem;
      expect(problem.status).toBe(503);
      expect(problem.type).toBe('about:blank');
      expect(problem.title).toMatch(/503/);
    }
  });

  it('synthesizes a status-0 problem on transport failure', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch;

    try {
      await postJson('https://api.example/foo', {});
      throw new Error('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(VorgioHttpError);
      const problem = (err as VorgioHttpError).problem;
      expect(problem.status).toBe(0);
      expect(problem.title).toBe('Network error');
      expect(problem.detail).toContain('Failed to fetch');
    }
  });
});
