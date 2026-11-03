import { HttpClient, RequestOptions } from '../http-client';

export interface Boleto {
  id: string;
  object: 'boleto';
  externalId: string | null;
  status: string;
  amountInCents: number;
  currency: string;
  merchantId: string;
  customerId: string | null;
  ourNumber?: string;
  barcode?: string;
  digitableLine?: string;
  dueDate?: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBoletoParams {
  merchantId?: string;
  customerId?: string;
  amountInCents: number;
  currency?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  /** Id do pedido no seu sistema. Reenviar o mesmo `externalId` devolve a cobrança já criada. */
  externalId?: string;
  payerDocument: string;
  payerName: string;
}

export class BoletosResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreateBoletoParams, opts: RequestOptions = {}): Promise<Boleto> {
    return this.http.request('POST', '/v1/boletos', params, opts);
  }

  get(id: string): Promise<Boleto> {
    return this.http.request('GET', `/v1/boletos/${encodeURIComponent(id)}`);
  }

  /** Consulta pelo `externalId` (id do pedido no seu sistema). `merchantId` só com API key do tenant. */
  getByExternalId(externalId: string, params: { merchantId?: string } = {}): Promise<Boleto> {
    const qs = params.merchantId ? `?merchantId=${encodeURIComponent(params.merchantId)}` : '';
    return this.http.request('GET', `/v1/boletos/external/${encodeURIComponent(externalId)}${qs}`);
  }

  cancel(id: string, opts: RequestOptions = {}): Promise<Boleto> {
    return this.http.request('POST', `/v1/boletos/${encodeURIComponent(id)}/cancel`, undefined, opts);
  }
}
