import { HttpClient, RequestOptions } from '../http-client';
import { CursorPage, ListParams } from '../types';

export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'random';

export interface Payout {
  id: string;
  object: 'payout';
  /** Id do pedido no seu sistema; `null` se não foi enviado. */
  externalId: string | null;
  status: string;
  merchantId: string | null;
  /** Valor pedido, em centavos. */
  amountInCents: number;
  /** Tarifa cobrada, em centavos. */
  feeAmountInCents: number;
  /** O que saiu de fato via Pix; `null` antes do envio. */
  netAmountInCents: number | null;
  /** `deducted`: a tarifa saiu do valor enviado. `separate`: foi debitada do saldo à parte. */
  feeMode: 'deducted' | 'separate' | null;
  /**
   * `true` quando a tarifa de `feeAmountInCents` voltou ao saldo junto com o valor (saque `failed`,
   * ou `cancelled` antes de sair): nada foi cobrado. `false` no saque pago e no devolvido pelo banco
   * do recebedor. Ausente em respostas de versões da API anteriores a 27/11/2026.
   */
  feeRefunded?: boolean;
  /**
   * Quanto voltou ao saldo quando o banco do recebedor devolveu o Pix depois de pago (`status:
   * 'cancelled'`), em centavos; na devolução parcial, o valor parcial. `null` em qualquer outro saque.
   * Ausente em respostas de versões da API anteriores a 04/12/2026.
   */
  returnedAmountInCents?: number | null;
  currency: 'BRL';
  pixKey: string;
  pixKeyType: string;
  /** CPF/CNPJ do recebedor informado no pedido. */
  recipientDocument: string | null;
  /** End-to-end do Pix, o identificador do comprovante. `null` até a confirmação. */
  endToEndId: string | null;
  /** Titular da conta que recebeu. `null` até a confirmação. */
  recipient: Record<string, unknown> | null;
  failureReason: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  processedAt: string | null;
}

export interface CreatePayoutParams {
  amountInCents: number;
  pixKey: string;
  pixKeyType: PixKeyType;
  /** CPF/CNPJ do recebedor. Ver a página "Payouts" da documentação. */
  recipientDocument?: string;
  /** Id do pedido no seu sistema. Reenviar o mesmo `externalId` devolve o saque já criado. */
  externalId?: string;
}

export interface ListPayoutsParams extends ListParams {
  status?: string;
  externalId?: string;
}

/** Saca o saldo do merchant dono da API key. A conta nunca é escolhida por parâmetro. */
export class PayoutsResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreatePayoutParams, opts: RequestOptions = {}): Promise<Payout> {
    return this.http.request('POST', '/v1/payouts', params, opts);
  }

  list(params: ListPayoutsParams = {}): Promise<CursorPage<Payout>> {
    const query = new URLSearchParams();
    if (params.cursor) query.set('cursor', params.cursor);
    if (params.limit) query.set('limit', String(params.limit));
    if (params.status) query.set('status', params.status);
    if (params.externalId) query.set('externalId', params.externalId);
    const qs = query.toString();
    return this.http.request('GET', `/v1/payouts${qs ? `?${qs}` : ''}`);
  }

  get(id: string): Promise<Payout> {
    return this.http.request('GET', `/v1/payouts/${encodeURIComponent(id)}`);
  }

  /** Consulta pelo `externalId` (id do pedido no seu sistema). */
  getByExternalId(externalId: string): Promise<Payout> {
    return this.http.request('GET', `/v1/payouts/external/${encodeURIComponent(externalId)}`);
  }
}
