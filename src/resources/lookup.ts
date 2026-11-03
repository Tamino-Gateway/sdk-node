import { HttpClient } from '../http-client';

export interface LookupResult {
  object: 'lookup';
  query: string;
  payments: Array<Record<string, unknown>>;
  payouts: Array<Record<string, unknown>>;
  infractions: Array<Record<string, unknown>>;
  webhooks: Array<Record<string, unknown>>;
}

export class LookupResource {
  constructor(private readonly http: HttpClient) {}

  /** Procura um id, `externalId`, `Idempotency-Key`, txid, end-to-end ou id de entrega de webhook (8 a 200 caracteres). */
  search(q: string): Promise<LookupResult> {
    return this.http.request('GET', `/v1/lookup?q=${encodeURIComponent(q)}`);
  }
}
