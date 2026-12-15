// The network driver reports an error status, no answer, or an answer that is not JSON as a request failure.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFetchHttpDriver, HttpRequestFailure } from '../../src/common/drivers/HttpDriver.ts';

function answering(response: Response | Error) {
  vi.stubGlobal('fetch', () => (response instanceof Error ? Promise.reject(response) : Promise.resolve(response)));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('HttpDriver', () => {
  it('a JSON answer is read', async () => {
    answering(new Response('{"status":"ok"}', { status: 200 }));

    const body = await createFetchHttpDriver({ baseUrl: '/api' }).getJson('/health', undefined);

    expect(body).toEqual({ status: 'ok' });
  });

  it('an answer that is not JSON is a request failure', async () => {
    answering(new Response('<html>', { status: 200 }));

    const read = createFetchHttpDriver({ baseUrl: '/api' }).getJson('/health', undefined);

    await expect(read).rejects.toThrow(HttpRequestFailure);
  });

  it('an error status is a request failure', async () => {
    answering(new Response('{}', { status: 503 }));

    const read = createFetchHttpDriver({ baseUrl: '/api' }).getJson('/health', undefined);

    await expect(read).rejects.toThrow(HttpRequestFailure);
  });

  it('no answer is a request failure', async () => {
    answering(new TypeError('network down'));

    const read = createFetchHttpDriver({ baseUrl: '/api' }).getJson('/health', undefined);

    await expect(read).rejects.toThrow(HttpRequestFailure);
  });
});
