import { HttpClient, RequestOptions } from '../http-client';

export interface PixCharge {
  id: string;
  object: 'pix_charge';
  externalId: string | null;
  status: string;
  amountInCents: number;
  currency: string;
  merchantId: string;
  customerId: string | null;
  description: string | null;
  txid?: string;
  qrCode?: string;
  copyPaste?: string;
  expiration?: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePixChargeParams {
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
  /** CPF ou CNPJ do pagador, com dígito verificador válido. */
  payerDocument: string;
  payerName?: string;
}

export class PixResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreatePixChargeParams, opts: RequestOptions = {}): Promise<PixCharge> {
    return this.http.request('POST', '/v1/pix/charges', params, opts);
  }

  get(id: string): Promise<PixCharge> {
    return this.http.request('GET', `/v1/pix/charges/${encodeURIComponent(id)}`);
  }

  /** Consulta pelo `externalId` (id do pedido no seu sistema). `merchantId` só com API key do tenant. */
  getByExternalId(externalId: string, params: { merchantId?: string } = {}): Promise<PixCharge> {
    const qs = params.merchantId ? `?merchantId=${encodeURIComponent(params.merchantId)}` : '';
    return this.http.request('GET', `/v1/pix/charges/external/${encodeURIComponent(externalId)}${qs}`);
  }

  refund(id: string, opts: RequestOptions = {}): Promise<PixCharge> {
    return this.http.request('POST', `/v1/pix/charges/${encodeURIComponent(id)}/refund`, undefined, opts);
  }
}
