import { HttpClient, RequestOptions } from '../http-client';

export type PaymentMethod = 'pix' | 'credit_card' | 'debit_card' | 'boleto';

export interface Payment {
  id: string;
  object: 'payment';
  externalId: string | null;
  status: string;
  method: PaymentMethod | null;
  amountInCents: number;
  currency: string;
  merchantId: string;
  customerId: string | null;
  description: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  /** Presente na resposta de create()/capture()/cancel() de pagamentos com cartão. */
  card?: unknown;
}

export interface CreatePaymentParams {
  merchantId?: string;
  customerId?: string;
  amountInCents: number;
  currency?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  /** Id do pedido no seu sistema. Reenviar o mesmo `externalId` devolve a cobrança já criada. */
  externalId?: string;
  /** Validade em segundos (padrão: 36 horas). O limite máximo pode ser menor, conforme a conta. */
  expiresInSeconds?: number;
  method: PaymentMethod;
  /** Só relevante para credit_card/debit_card: `false` autoriza sem capturar (ver `.capture()`). Default `true`. */
  capture?: boolean;
  /** Obrigatório para credit_card/debit_card. Em sandbox, um token terminado em 0000/0002 força declined/timeout — ver a página "Sandbox" da documentação. */
  cardToken?: string;
  installments?: number;
  threeDsSessionId?: string;
  /** Obrigatório para pix/boleto. */
  payerDocument?: string;
  /** Obrigatório para boleto. */
  payerName?: string;
}

export class PaymentsResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreatePaymentParams, opts: RequestOptions = {}): Promise<Payment> {
    return this.http.request('POST', '/v1/payments', params, opts);
  }

  get(id: string): Promise<Payment> {
    return this.http.request('GET', `/v1/payments/${encodeURIComponent(id)}`);
  }

  /** Consulta pelo `externalId` (id do pedido no seu sistema). `merchantId` só com API key do tenant. */
  getByExternalId(externalId: string, params: { merchantId?: string } = {}): Promise<Payment> {
    const qs = params.merchantId ? `?merchantId=${encodeURIComponent(params.merchantId)}` : '';
    return this.http.request('GET', `/v1/payments/external/${encodeURIComponent(externalId)}${qs}`);
  }

  capture(id: string, opts: RequestOptions = {}): Promise<Payment> {
    return this.http.request('POST', `/v1/payments/${encodeURIComponent(id)}/capture`, undefined, opts);
  }

  cancel(id: string, opts: RequestOptions = {}): Promise<Payment> {
    return this.http.request('POST', `/v1/payments/${encodeURIComponent(id)}/cancel`, undefined, opts);
  }

  refund(id: string, opts: RequestOptions = {}): Promise<Payment> {
    return this.http.request('POST', `/v1/payments/${encodeURIComponent(id)}/refunds`, undefined, opts);
  }
}
