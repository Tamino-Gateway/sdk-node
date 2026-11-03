import { HttpClient } from '../http-client';
import { CursorPage, ListParams } from '../types';

export interface SettlementEntry {
  id: string;
  settlementId: string;
  receivableId: string;
  amountInCents: number;
}

export interface Settlement {
  id: string;
  tenantId: string;
  merchantId: string | null;
  ownerAccountId: string;
  status: string;
  totalAmountInCents: number;
  scheduledFor: string | null;
  processedAt: string | null;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
  entries?: SettlementEntry[];
}

export interface ListSettlementsParams extends ListParams {
  status?: string;
}

export class SettlementsResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListSettlementsParams = {}): Promise<CursorPage<Settlement>> {
    const query = new URLSearchParams();
    if (params.cursor) query.set('cursor', params.cursor);
    if (params.limit) query.set('limit', String(params.limit));
    if (params.status) query.set('status', params.status);
    const qs = query.toString();
    return this.http.request('GET', `/v1/settlements${qs ? `?${qs}` : ''}`);
  }

  /** Inclui `entries` (recebíveis agrupados neste repasse). */
  get(id: string): Promise<Settlement> {
    return this.http.request('GET', `/v1/settlements/${encodeURIComponent(id)}`);
  }
}
