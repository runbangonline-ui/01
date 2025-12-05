export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost";

export type ApiResponse<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function buildUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalizedPath}`;
}

export type ApiRequestInit = RequestInit & {
  next?: {
    revalidate?: number;
    tags?: string[];
  };
  revalidate?: number;
  tags?: string[];
};

export async function apiGet<T>(path: string, init?: ApiRequestInit): Promise<T> {
  const { revalidate, tags, cache = "no-store", headers, ...rest } = init ?? {};
  const nextOptions = revalidate || tags ? { revalidate, tags } : rest.next;

  const requestInit: ApiRequestInit = {
    ...rest,
    cache,
    next: nextOptions,
    headers: {
      Accept: "application/json",
      ...(headers as Record<string, string>),
    },
  };

  const response = await fetch(buildUrl(path), requestInit);

  if (!response.ok) {
    const message = await response.text();
    throw new ApiError(message || `Request failed: ${response.status}`, response.status);
  }

  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}

export * from "./products";
