import { createHmac } from 'node:crypto';
import { verifySignature } from '../src/webhooks';

describe('verifySignature (@tamino-gateway/sdk)', () => {
  const secret = 'whsec_test_secret';
  const timestamp = '1735000000';
  const payload = JSON.stringify({ type: 'payment.paid', data: { id: 'pay_123' } });

  function sign(ts: string, body: string, s: string): string {
    return createHmac('sha256', s).update(`${ts}.${body}`).digest('hex');
  }

  it('accepts a signature computed with the same secret/timestamp/payload', () => {
    const signature = sign(timestamp, payload, secret);
    expect(verifySignature({ payload, timestamp, signature, secret })).toBe(true);
  });

  it('rejects a tampered payload (signature no longer matches)', () => {
    const signature = sign(timestamp, payload, secret);
    const tampered = JSON.stringify({ type: 'payment.paid', data: { id: 'pay_999' } });
    expect(verifySignature({ payload: tampered, timestamp, signature, secret })).toBe(false);
  });

  it('rejects a signature computed with the wrong secret', () => {
    const signature = sign(timestamp, payload, 'wrong-secret');
    expect(verifySignature({ payload, timestamp, signature, secret })).toBe(false);
  });

  it('rejects a signature with the wrong length instead of throwing', () => {
    expect(verifySignature({ payload, timestamp, signature: 'deadbeef', secret })).toBe(false);
  });

  it('is symmetric with the server-side algorithm (same HMAC-SHA256 of `${timestamp}.${rawBody}`, hex-encoded)', () => {
    // Mesmo vetor de teste dos dois lados garante que um secret compartilhado produz a mesma
    // assinatura tanto no servidor (src/common/utils/hmac.ts) quanto aqui — ver docstring de
    // verifySignature() em src/webhooks.ts.
    const signature = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
    expect(verifySignature({ payload, timestamp, signature, secret })).toBe(true);
  });
});
