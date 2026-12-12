/**
 * Dünner HTTP-Client für die Roster-REST-API (/api/v1). Verwendet immer das
 * Bearer-Token aus ROSTER_API_TOKEN – Rechte/Sichtbarkeit kommen 1:1 von der
 * Rolle/dem Datenbereich des Tokens in Roster selbst (server-seitig
 * durchgesetzt), nicht von diesem MCP-Server.
 */

export class RosterApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "RosterApiError";
  }
}

export interface RosterClientConfig {
  baseUrl: string;
  token: string;
}

export type Query = Record<string, string | number | boolean | undefined>;

export class RosterClient {
  private readonly baseUrl: string;
  private readonly token: string;

  constructor(config: RosterClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.token = config.token;
  }

  private url(path: string, query?: Query): string {
    const url = new URL(`${this.baseUrl}/api/v1${path}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== "") {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private async request<T>(method: string, path: string, opts: { query?: Query; body?: unknown } = {}): Promise<T> {
    const res = await fetch(this.url(path, opts.query), {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });

    const text = await res.text();
    const data = text ? safeJsonParse(text) : undefined;

    if (!res.ok) {
      const message = (data && typeof data === "object" && "error" in data && String((data as Record<string, unknown>).error)) || text || res.statusText;
      throw new RosterApiError(res.status, `Roster-API-Fehler ${res.status}: ${message}`);
    }
    // 204 No Content o.ä. leere Antworten: einheitlicher Platzhalter statt undefined.
    return (data ?? { status: "ok" }) as T;
  }

  get<T>(path: string, query?: Query): Promise<T> {
    return this.request<T>("GET", path, { query });
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("POST", path, { body: body ?? {} });
  }

  put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PUT", path, { body: body ?? {} });
  }

  patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PATCH", path, { body: body ?? {} });
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}
