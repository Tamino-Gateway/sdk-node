import { HttpClient, RequestOptions } from '../http-client';

export type CheckoutType = 'hosted' | 'embedded' | 'payment_link' | 'transparent';

export interface CheckoutSession {
  id: string;
  tenantId: string;
  merchantId: string;
  type: CheckoutType;
  status: string;
  amountInCents: number;
  currency: string;
  description: string | null;
  availablePaymentMethods: string[];
  expiresAt: string;
  successUrl: string | null;
  cancelUrl: string | null;
}

export interface CreateCheckoutSessionParams {
  type: CheckoutType;
  merchantId?: string;
  customerId?: string;
  amountInCents: number;
  currency?: string;
  description?: string;
  items?: Array<{ id: string; name: string; quantity: number; unitAmount: number }>;
  availablePaymentMethods?: string[];
  expiresInSeconds?: number;
  successUrl?: string;
  cancelUrl?: string;
  metadata?: Record<string, unknown>;
}

/** Sessão de checkout hospedado/embutido — o pagador escolhe o método na própria página (o link/iframe é a UI, ver `@tamino-gateway/checkout-js`). Pra cobrar direto sem UI, use `payments`/`pix`/`boletos`. */
export class CheckoutSessionsResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreateCheckoutSessionParams, opts: RequestOptions = {}): Promise<CheckoutSession> {
    return this.http.request('POST', '/v1/checkout/sessions', params, opts);
  }

  get(id: string): Promise<CheckoutSession> {
    return this.http.request('GET', `/v1/checkout/sessions/${encodeURIComponent(id)}`);
  }
}
