// Relative paths: the same build works behind the Vite proxy, Nginx and CloudFront.
const TIMEOUT_MS = 10000;

export class ApiError extends Error {}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = performance.now();
  try {
    const res = await fetch(`/api${path}`, {
      ...options,
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      if (body?.message) throw new ApiError(body.message);
      // No JSON from our API: a proxy or load balancer answered because the backend did not.
      throw new ApiError(
        res.status >= 500
          ? `The backend could not be reached (HTTP ${res.status}).`
          : `The backend answered with HTTP ${res.status}.`
      );
    }
    if (!body) {
      throw new ApiError('The backend answered, but not with JSON.');
    }
    return { data: body, ms: Math.round(performance.now() - started) };
  } catch (err) {
    if (err.name === 'AbortError') throw new ApiError('No answer within 10 seconds.');
    if (err instanceof ApiError) throw err;
    throw new ApiError('The backend could not be reached.');
  } finally {
    clearTimeout(timer);
  }
}

export const getStats = () => request('/stats');
export const ping = () => request('/ping', { method: 'POST' });
