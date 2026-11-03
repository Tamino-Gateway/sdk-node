export interface GatewayErrorPayload {
  code: string;
  message: string;
  correlationId: string;
}

/**
 * Erro tipado a partir do envelope padrão da API pública:
 * `{"error":{"code","message","correlationId"}}`. `correlationId` é sempre o mesmo valor do
 * header `X-Request-Id` da resposta — inclua-o em qualquer report de bug pro suporte.
 */
export class GatewayError extends Error {
  readonly code: string;
  readonly correlationId: string;
  readonly httpStatus: number;

  constructor(payload: GatewayErrorPayload, httpStatus: number) {
    super(payload.message);
    this.name = 'GatewayError';
    this.code = payload.code;
    this.correlationId = payload.correlationId;
    this.httpStatus = httpStatus;
  }
}

export interface HttpClientOptions {
  apiKey: string;
  baseUrl?: string;
}

export interface RequestOptions {
  /** Sobrescreve o Idempotency-Key auto-gerado (POST/PATCH) — use pra correlacionar um retry seu com a chamada original. */
  idempotencyKey?: string;
}

const DEFAULT_BASE_URL = 'https://api.tamino.com.br';

/**
 * Cliente HTTP interno — nunca instanciado diretamente pelo consumidor do SDK, só através de
 * `new Gateway({apiKey})` (ver `index.ts`). Zero dependências de runtime: usa `fetch` nativo
 * (Node 18+, todo browser moderno).
 */
export class HttpClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(options: HttpClientOptions) {
    if (!options.apiKey) {
      throw new Error('Gateway: `apiKey` is required.');
    }
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
  }

  async request<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown, opts: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };

    // Idempotency-Key — auto-gerado em toda chamada mutável que o caller não
    // informar explicitamente: um retry de rede FEITO PELO PRÓPRIO SDK (ex.: o app chama de
    // novo depois de um erro de conexão) nunca duplica um efeito financeiro do lado do servidor.
    if (method === 'POST' || method === 'PATCH') {
      headers['Idempotency-Key'] = opts.idempotencyKey ?? randomId();
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await response.text();
    const json = parseJson(text);

    if (!response.ok) {
      const payload: GatewayErrorPayload = json?.error ?? {
        code: 'UNKNOWN_ERROR',
        message: response.statusText || 'Request failed.',
        correlationId: response.headers.get('x-request-id') ?? '',
      };
      throw new GatewayError(payload, response.status);
    }

    if (json === undefined && text) {
      throw new GatewayError(
        { code: 'INVALID_RESPONSE', message: 'The API returned a non-JSON response.', correlationId: response.headers.get('x-request-id') ?? '' },
        response.status,
      );
    }

    return json as T;
  }
}

/** Um erro de infraestrutura pode chegar como HTML: nesse caso, vale o status HTTP. */
function parseJson(text: string): any {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function randomId(): string {
  const g = globalThis as { crypto?: { randomUUID?: () => string } };
  if (g.crypto?.randomUUID) {
    return g.crypto.randomUUID();
  }
  // Fallback pra runtimes sem `crypto.randomUUID` (Node < 19 sem `--experimental-global-webcrypto`) — nunca precisa ser criptograficamente forte, só único o bastante pra não colidir num mesmo processo.
  return `idem_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
}
