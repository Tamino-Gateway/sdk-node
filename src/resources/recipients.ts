import { HttpClient, RequestOptions } from '../http-client';

export interface BankAccount {
  bankCode: string;
  agency: string;
  account: string;
  accountType: 'checking' | 'savings';
}

export interface Recipient {
  id: string;
  tenantId: string;
  merchantId: string;
  name: string;
  document: string;
  bankAccount: BankAccount | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRecipientParams {
  merchantId?: string;
  name: string;
  document: string;
  bankAccount?: BankAccount;
}

/** Dá identidade a quem pode receber um split — as regras de split em si continuam configuradas via a API admin. */
export class RecipientsResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreateRecipientParams, opts: RequestOptions = {}): Promise<Recipient> {
    return this.http.request('POST', '/v1/recipients', params, opts);
  }

  get(id: string): Promise<Recipient> {
    return this.http.request('GET', `/v1/recipients/${encodeURIComponent(id)}`);
  }
}
