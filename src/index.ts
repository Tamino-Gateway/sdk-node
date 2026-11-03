import { HttpClient, HttpClientOptions } from './http-client';
import { CustomersResource } from './resources/customers';
import { RecipientsResource } from './resources/recipients';
import { PaymentsResource } from './resources/payments';
import { PixResource } from './resources/pix';
import { BoletosResource } from './resources/boletos';
import { PaymentLinksResource } from './resources/payment-links';
import { CheckoutSessionsResource } from './resources/checkout-sessions';
import { ReceivablesResource } from './resources/receivables';
import { SettlementsResource } from './resources/settlements';
import { PayoutsResource } from './resources/payouts';
import { BalanceResource } from './resources/balance';
import { LookupResource } from './resources/lookup';
import { WebhooksResource } from './webhooks';

export * from './http-client';
export * from './types';
export * from './webhooks';
export * from './resources/customers';
export * from './resources/recipients';
export * from './resources/payments';
export * from './resources/pix';
export * from './resources/boletos';
export * from './resources/payment-links';
export * from './resources/checkout-sessions';
export * from './resources/receivables';
export * from './resources/settlements';
export * from './resources/payouts';
export * from './resources/balance';
export * from './resources/lookup';

export interface GatewayOptions extends HttpClientOptions {}

/**
 * SDK oficial da API Tamino.
 *
 * ```ts
 * import { Gateway } from '@tamino-gateway/sdk';
 *
 * const gateway = new Gateway({ apiKey: process.env.GATEWAY_API_KEY! });
 *
 * const payment = await gateway.payments.create({
 *   amountInCents: 5000,
 *   method: 'pix',
 *   payerDocument: '12345678909',
 * });
 * ```
 */
export class Gateway {
  readonly customers: CustomersResource;
  readonly recipients: RecipientsResource;
  readonly payments: PaymentsResource;
  readonly pix: PixResource;
  readonly boletos: BoletosResource;
  readonly paymentLinks: PaymentLinksResource;
  readonly checkoutSessions: CheckoutSessionsResource;
  readonly receivables: ReceivablesResource;
  readonly settlements: SettlementsResource;
  readonly payouts: PayoutsResource;
  readonly balance: BalanceResource;
  readonly lookup: LookupResource;
  readonly webhooks: WebhooksResource;

  constructor(options: GatewayOptions) {
    const http = new HttpClient(options);
    this.customers = new CustomersResource(http);
    this.recipients = new RecipientsResource(http);
    this.payments = new PaymentsResource(http);
    this.pix = new PixResource(http);
    this.boletos = new BoletosResource(http);
    this.paymentLinks = new PaymentLinksResource(http);
    this.checkoutSessions = new CheckoutSessionsResource(http);
    this.receivables = new ReceivablesResource(http);
    this.settlements = new SettlementsResource(http);
    this.payouts = new PayoutsResource(http);
    this.balance = new BalanceResource(http);
    this.lookup = new LookupResource(http);
    this.webhooks = new WebhooksResource();
  }
}

export default Gateway;
