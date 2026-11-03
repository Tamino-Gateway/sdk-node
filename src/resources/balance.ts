import { HttpClient } from '../http-client';
import { CursorPage, ListParams } from '../types';

export interface Balance {
  currency: string;
  /** Use este como saldo: o disponível para saque agora. */
  availableInCents: number;
  netInCents: number;
  /** Valores bloqueados preventivamente, como uma disputa MED em aberto. */
  blockedInCents: number;
  /** `netInCents + blockedInCents`. Não é saldo disponível. */
  grossInCents: number;
}

export interface StatementEntry {
  id: string;
  accountId: string;
  direction: 'credit' | 'debit';
  amountInCents: number;
  currency: string;
  description: string | null;
  createdAt: string;
}

export class BalanceResource {
  constructor(private readonly http: HttpClient) {}

  get(): Promise<Balance> {
    return this.http.request('GET', '/v1/balance');
  }

  /** Extrato da própria conta, do lançamento mais recente para o mais antigo. */
  statement(params: ListParams = {}): Promise<CursorPage<StatementEntry>> {
    const query = new URLSearchParams();
    if (params.cursor) query.set('cursor', params.cursor);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return this.http.request('GET', `/v1/balance/statement${qs ? `?${qs}` : ''}`);
  }
}
