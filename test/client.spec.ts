import { Gateway, GatewayError } from '../src';

type Call = { url: string; init: RequestInit };

function mockFetch(status: number, body: string, headers: Record<string, string> = {}): Call[] {
  const calls: Call[] = [];
  (globalThis as { fetch: unknown }).fetch = async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(body, { status, headers });
  };
  return calls;
}

describe('Gateway client', () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('uses the production API by default and sends the bearer token', async () => {
    const calls = mockFetch(200, '{"availableInCents":100}');
    const gateway = new Gateway({ apiKey: 'sk_test_x' });
    await gateway.balance.get();
    expect(calls[0].url).toBe('https://api.tamino.com.br/v1/balance');
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe('Bearer sk_test_x');
  });

  it('honours baseUrl and generates an Idempotency-Key on POST', async () => {
    const calls = mockFetch(201, '{"id":"p1"}');
    const gateway = new Gateway({ apiKey: 'k', baseUrl: 'https://api.example.test/' });
    await gateway.pix.create({ amountInCents: 5000, payerDocument: '12345678909', externalId: 'order-1' });
    expect(calls[0].url).toBe('https://api.example.test/v1/pix/charges');
    expect((calls[0].init.headers as Record<string, string>)['Idempotency-Key']).toBeTruthy();
    expect(JSON.parse(calls[0].init.body as string).externalId).toBe('order-1');
  });

  it.each([
    ['payments', '/v1/payments/external/a%2Fb'],
    ['pix', '/v1/pix/charges/external/a%2Fb'],
    ['boletos', '/v1/boletos/external/a%2Fb'],
    ['payouts', '/v1/payouts/external/a%2Fb'],
  ] as const)('%s.getByExternalId escapes the id', async (resource, path) => {
    const calls = mockFetch(200, '{}');
    await new Gateway({ apiKey: 'k' })[resource].getByExternalId('a/b');
    expect(calls[0].url).toBe(`https://api.tamino.com.br${path}`);
  });

  it('builds the statement and lookup queries', async () => {
    const calls = mockFetch(200, '{}');
    const gateway = new Gateway({ apiKey: 'k' });
    await gateway.balance.statement({ limit: 20, cursor: 'abc' });
    await gateway.lookup.search('E123 456');
    expect(calls[0].url).toContain('/v1/balance/statement?cursor=abc&limit=20');
    expect(calls[1].url).toContain('/v1/lookup?q=E123%20456');
  });

  it('maps the API error envelope to GatewayError', async () => {
    mockFetch(422, '{"error":{"code":"VALIDATION_ERROR","message":"bad","correlationId":"c1"}}');
    const error = await new Gateway({ apiKey: 'k' }).balance.get().catch((e) => e);
    expect(error).toBeInstanceOf(GatewayError);
    expect(error).toMatchObject({ code: 'VALIDATION_ERROR', correlationId: 'c1', httpStatus: 422 });
  });

  it('turns a non-JSON error page into GatewayError', async () => {
    mockFetch(502, '<html>Bad Gateway</html>', { 'x-request-id': 'r1' });
    const error = await new Gateway({ apiKey: 'k' }).balance.get().catch((e) => e);
    expect(error).toBeInstanceOf(GatewayError);
    expect(error).toMatchObject({ code: 'UNKNOWN_ERROR', correlationId: 'r1', httpStatus: 502 });
  });

  it('rejects a non-JSON success response', async () => {
    mockFetch(200, '<html>ok</html>');
    const error = await new Gateway({ apiKey: 'k' }).balance.get().catch((e) => e);
    expect(error).toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});
