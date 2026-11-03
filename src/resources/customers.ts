import { HttpClient, RequestOptions } from '../http-client';

export interface Customer {
  id: string;
  tenantId: string;
  merchantId: string;
  name: string | null;
  email: string | null;
  document: string | null;
  phone: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerParams {
  /** Obrigatório só quando a API key é escopada ao tenant (não a um merchant específico). */
  merchantId?: string;
  name?: string;
  email?: string;
  document?: string;
  phone?: string;
  metadata?: Record<string, unknown>;
}

export type UpdateCustomerParams = Partial<Omit<CreateCustomerParams, 'merchantId'>>;

export class CustomersResource {
  constructor(private readonly http: HttpClient) {}

  create(params: CreateCustomerParams, opts: RequestOptions = {}): Promise<Customer> {
    return this.http.request('POST', '/v1/customers', params, opts);
  }

  get(id: string): Promise<Customer> {
    return this.http.request('GET', `/v1/customers/${encodeURIComponent(id)}`);
  }

  update(id: string, params: UpdateCustomerParams): Promise<Customer> {
    return this.http.request('PATCH', `/v1/customers/${encodeURIComponent(id)}`, params);
  }
}
