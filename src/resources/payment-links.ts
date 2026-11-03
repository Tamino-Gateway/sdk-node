import { HttpClient, RequestOptions } from '../http-client';
import { CursorPage, ListParams } from '../types';

export interface PaymentLink {
  id: string;
  tenantId: string;
  merchantId: string;
  slug: string;
  amountInCents: number | null;
  currency: string;
  description: string | null;
  active: boolean;
  expiresAt: string | null;
  successUrl: string | null;
  cancelUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentLinkParams {
  merchantId?: string;
  /** Ausente = gerado a partir de `description`. */
  slug?: string;
  /** Ausente = valor livre, definido pelo pagador no checkout. */
  amountInCents?: number;
  currency?: string;
  description?: string;
  items?: Array<{ id: string; name: string; quantity: number; unitAmount: number }>;
  expiresAt?: string;
  successUrl?: string;
  cancelUrl?: string;
}

export type UpdatePaymentLinkParams = Partial<Omit<CreatePaymentLinkParams, 'merchantId' | 'slug'>> & { active?: boolean };

export class PaymentLinksResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreatePaymentLinkParams, opts: RequestOptions = {}): Promise<PaymentLink> {
    return this.http.request('POST', '/v1/payment-links', params, opts);
  }

  list(params: ListParams = {}): Promise<CursorPage<PaymentLink>> {
    const query = new URLSearchParams();
    if (params.cursor) query.set('cursor', params.cursor);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return this.http.request('GET', `/v1/payment-links${qs ? `?${qs}` : ''}`);
  }

  get(id: string): Promise<PaymentLink> {
    return this.http.request('GET', `/v1/payment-links/${encodeURIComponent(id)}`);
  }

  update(id: string, params: UpdatePaymentLinkParams): Promise<PaymentLink> {
    return this.http.request('PATCH', `/v1/payment-links/${encodeURIComponent(id)}`, params);
  }
}
