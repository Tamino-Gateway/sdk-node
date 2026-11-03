import { createHmac, timingSafeEqual } from 'node:crypto';

export interface VerifySignatureParams {
  /** Corpo CRU exatamente como recebido (string) — nunca um JSON re-serializado, que pode diferir em espaçamento/ordem de chaves e invalidar a assinatura. */
  payload: string;
  /** Header `X-Gateway-Timestamp` recebido. */
  timestamp: string;
  /** Header `X-Gateway-Signature` recebido. */
  signature: string;
  /** O secret gerado ao criar o endpoint de webhook no painel. */
  secret: string;
}

/**
 * Verifica a assinatura de um webhook recebido (HMAC-SHA256 de `${timestamp}.${payload}`,
 * comparação em tempo constante). Use no handler da sua rota de webhook, ANTES de fazer `JSON.parse`
 * no corpo — o payload precisa ser o texto cru, do jeito que chegou na request.
 *
 * ```ts
 * import { verifySignature } from '@tamino-gateway/sdk';
 *
 * app.post('/webhooks/gateway', (req, res) => {
 *   const ok = verifySignature({
 *     payload: req.rawBody, // string crua, não req.body já parseado
 *     timestamp: req.headers['x-gateway-timestamp'],
 *     signature: req.headers['x-gateway-signature'],
 *     secret: process.env.GATEWAY_WEBHOOK_SECRET!,
 *   });
 *   if (!ok) return res.status(401).end();
 *
 *   const event = JSON.parse(req.rawBody);
 *   // ... processa event.type / event.data
 *   res.status(200).end();
 * });
 * ```
 */
export function verifySignature(params: VerifySignatureParams): boolean {
  const expected = createHmac('sha256', params.secret).update(`${params.timestamp}.${params.payload}`).digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const receivedBuf = Buffer.from(params.signature, 'hex');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, receivedBuf);
}

export class WebhooksResource {
  verifySignature(params: VerifySignatureParams): boolean {
    return verifySignature(params);
  }
}
