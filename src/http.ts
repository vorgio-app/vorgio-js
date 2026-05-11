import type { ProblemDetails } from './types';

export class VorgioHttpError extends Error {
  public readonly problem: ProblemDetails;

  constructor(problem: ProblemDetails) {
    super(problem.title);
    this.name = 'VorgioHttpError';
    this.problem = problem;
  }
}

/**
 * POSTs JSON to the given URL and returns the parsed body on 2xx. Throws a
 * {@link VorgioHttpError} on 4xx/5xx (with the server's RFC 7807 body) and
 * synthesizes a status-0 problem for transport failures so callers can rely
 * on a single error shape.
 */
export async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch (err) {
    throw new VorgioHttpError({
      type: 'about:blank',
      title: 'Network error',
      status: 0,
      detail: err instanceof Error ? err.message : String(err),
    });
  }

  const text = await response.text();
  let parsed: unknown = null;
  if (text.length > 0) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    throw new VorgioHttpError(coerceProblem(parsed, response.status));
  }

  return parsed as T;
}

function coerceProblem(parsed: unknown, status: number): ProblemDetails {
  if (parsed && typeof parsed === 'object' && 'title' in parsed) {
    const p = parsed as Partial<ProblemDetails>;
    return {
      type: p.type ?? 'about:blank',
      title: String(p.title ?? 'Request failed'),
      status: typeof p.status === 'number' ? p.status : status,
      ...(typeof p.detail === 'string' ? { detail: p.detail } : {}),
      ...p,
    };
  }
  return {
    type: 'about:blank',
    title: `Request failed (HTTP ${status})`,
    status,
  };
}
