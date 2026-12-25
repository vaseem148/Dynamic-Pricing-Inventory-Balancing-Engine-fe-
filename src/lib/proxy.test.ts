import { describe, expect, it, vi } from 'vitest';
import { proxy } from './proxy';

const settings = { origin: 'http://api.internal:4020/', secret: 'a-secret-that-only-the-two-servers-know' };

function answering(answer: Response) {
  return vi.fn<typeof fetch>(() => Promise.resolve(answer));
}

function sent(send: ReturnType<typeof answering>) {
  const [address, init] = send.mock.calls[0] ?? [];
  return { address, init, headers: new Headers(init?.headers) };
}

describe('proxy', () => {
  it('keeps the path and the query and sends the body', async () => {
    const send = answering(Response.json({ ok: true }));
    const request = new Request('https://thaman.example/api/v1/recommendations/bulk?dry=1', {
      method: 'POST',
      body: '{"ids":[1]}',
    });
    await proxy(request, settings, send);
    const { address, init } = sent(send);
    expect(address).toBe('http://api.internal:4020/api/v1/recommendations/bulk?dry=1');
    expect(init?.method).toBe('POST');
    expect(new TextDecoder().decode(init?.body as ArrayBuffer)).toBe('{"ids":[1]}');
  });

  it('tells the API who the visitor is, and nobody can claim that from outside', async () => {
    const send = answering(Response.json({}));
    const request = new Request('https://thaman.example/api/v1/me', {
      headers: {
        'x-forwarded-for': '203.0.113.9, 10.0.0.1',
        'x-thaman-client': '198.51.100.1',
        'x-thaman-proxy': 'made up',
      },
    });
    await proxy(request, settings, send);
    expect(sent(send).headers.get('x-thaman-client')).toBe('203.0.113.9');
    expect(sent(send).headers.get('x-thaman-proxy')).toBe(settings.secret);

    const open = answering(Response.json({}));
    await proxy(request, { ...settings, secret: undefined }, open);
    expect(sent(open).headers.has('x-thaman-client')).toBe(false);
    expect(sent(open).headers.has('x-thaman-proxy')).toBe(false);
  });

  it('hands over every cookie separately', async () => {
    const headers = new Headers();
    headers.append('set-cookie', 'access=1; HttpOnly; Path=/api');
    headers.append('set-cookie', 'refresh=2; HttpOnly; Path=/api/v1/auth');
    const answer = await proxy(
      new Request('https://thaman.example/api/v1/auth/sign-in', { method: 'POST' }),
      settings,
      answering(new Response(null, { status: 204, headers })),
    );
    expect(answer.status).toBe(204);
    expect(answer.headers.getSetCookie()).toHaveLength(2);
  });

  it('turns silence into an answer the page can explain', async () => {
    const answer = await proxy(
      new Request('https://thaman.example/api/v1/me'),
      settings,
      vi.fn<typeof fetch>(() => Promise.reject(new TypeError('fetch failed'))),
    );
    expect(answer.status).toBe(502);
    expect(await answer.json()).toMatchObject({ code: 'api_unreachable' });
  });
});
