import { HttpClient } from '../http-client';
import { CursorPage, ListParams } from '../types';

export interface Receivable {
  id: string;
  tenantId: string;
  merchantId: string | null;
  ownerAccountId: string;
  paymentId: string;
  grossAmountInCents: number;
  feeAmountInCents: number;
  netAmountInCents: number;
  dueDate: string;
  status: string;
  settlementId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListReceivablesParams extends ListParams {
  status?: string;
}

export class ReceivablesResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListReceivablesParams = {}): Promise<CursorPage<Receivable>> {
    const query = new URLSearchParams();
    if (params.cursor) query.set('cursor', params.cursor);
    if (params.limit) query.set('limit', String(params.limit));
    if (params.status) query.set('status', params.status);
    const qs = query.toString();
    return this.http.request('GET', `/v1/receivables${qs ? `?${qs}` : ''}`);
  }

  get(id: string): Promise<Receivable> {
    return this.http.request('GET', `/v1/receivables/${encodeURIComponent(id)}`);
  }
}
