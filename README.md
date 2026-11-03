# @tamino-gateway/sdk

SDK oficial em TypeScript/Node.js da [API Tamino](https://docs.tamino.com.br) (`/v1`). Sem dependências de
runtime; usa o `fetch` nativo do Node.js 18+.

Use este pacote só no servidor: a API key nunca deve chegar ao navegador. Para abrir o checkout no site, use
[`@tamino-gateway/checkout-js`](https://github.com/Tamino-Gateway/checkout-js).

## Instalação

```bash
npm install @tamino-gateway/sdk
```

## Uso

```ts
import { Gateway } from '@tamino-gateway/sdk';

const gateway = new Gateway({
  apiKey: process.env.GATEWAY_API_KEY!, // sk_test_... (sandbox) ou sk_live_... (produção)
  // baseUrl: 'https://api.suaempresa.com', // opcional; o padrão é https://api.tamino.com.br
});

// Cobrança Pix
const charge = await gateway.pix.create({
  amountInCents: 5000,
  payerDocument: '12345678909',
  externalId: 'pedido-123', // id do pedido no seu sistema; reenviar devolve a mesma cobrança
});
console.log(charge.qrCode, charge.copyPaste);

// Consulta
await gateway.pix.get(charge.id);
await gateway.pix.getByExternalId('pedido-123');

// Saque via Pix
const payout = await gateway.payouts.create({
  amountInCents: 10000,
  pixKey: 'pessoa@exemplo.com',
  pixKeyType: 'email',
  externalId: 'saque-123',
});

// Saldo e extrato
const balance = await gateway.balance.get();
const statement = await gateway.balance.statement({ limit: 20 });

// Procurar um identificador nas suas operações
const found = await gateway.lookup.search('E46026562202611030021hnbemj7ngao');

// Boleto
const boleto = await gateway.boletos.create({
  amountInCents: 5000,
  payerDocument: '12345678909',
  payerName: 'Maria da Silva',
});

// Cartão: o token vem da sua integração de checkout
const payment = await gateway.payments.create({
  amountInCents: 5000,
  method: 'credit_card',
  cardToken: 'tok_...',
  capture: false, // só autoriza; capture depois com gateway.payments.capture(id)
});
```

## Idempotência

Toda chamada `POST`/`PATCH` sai com um `Idempotency-Key` gerado na hora. Para repetir uma chamada com
segurança depois de um erro de rede, passe a sua própria chave ou use `externalId`:

```ts
await gateway.pix.create(params, { idempotencyKey: 'my-own-key-123' });
```

## Erros

```ts
import { GatewayError } from '@tamino-gateway/sdk';

try {
  await gateway.pix.create(params);
} catch (error) {
  if (error instanceof GatewayError) {
    console.error(error.code, error.message, error.correlationId, error.httpStatus);
  }
}
```

## Webhooks

Verifique a assinatura com o **corpo cru** da requisição, nunca com o JSON já interpretado:

```ts
import { verifySignature } from '@tamino-gateway/sdk';

app.post('/webhooks/tamino', (req, res) => {
  const ok = verifySignature({
    payload: req.rawBody,
    timestamp: req.headers['x-gateway-timestamp'] as string,
    signature: req.headers['x-gateway-signature'] as string,
    secret: process.env.GATEWAY_WEBHOOK_SECRET!,
  });
  if (!ok) return res.status(401).end();

  const event = JSON.parse(req.rawBody);
  // ... processa event.type / event.data
  res.status(200).end();
});
```

## Paginação

```ts
let cursor: string | undefined;
do {
  const page = await gateway.payouts.list({ cursor, limit: 50 });
  for (const payout of page.data) console.log(payout.id, payout.status);
  cursor = page.nextCursor ?? undefined;
} while (cursor);
```

## Recursos

`customers`, `recipients`, `payments`, `pix`, `boletos`, `paymentLinks`, `checkoutSessions`, `receivables`,
`settlements`, `payouts`, `balance`, `lookup`, `webhooks`.

## Desenvolvimento

```bash
npm install
npm run typecheck
npm test
npm run build
```

## Licença

[MIT](LICENSE)
