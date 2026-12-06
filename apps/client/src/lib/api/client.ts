import { authClient } from "../auth-client";

const SERVICE_URLS = {
  PROPERTY: process.env.NEXT_PUBLIC_PROPERTY_SERVICE_URL,
  PAYMENT: process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL,
} as const;

export type ApiService = keyof typeof SERVICE_URLS;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  auth?: boolean;
}

interface ApiFetchOptions {
  path: string;
  service: ApiService;
  options?: ApiOptions;
}

function getServiceUrl(service: ApiService): string {
  const url = SERVICE_URLS[service];

  if (!url) {
    throw new Error(`${service} service URL is not configured`);
  }

  return url;
}

async function getAccessToken(): Promise<string> {
  const { data, error } = await authClient.token();

  if (error || !data.token)
    throw new ApiError(
      401,
      error?.message ?? "Unable to retrive authentication token",
    );

  return data.token;
}

export async function apiFetch<T>({
  path,
  service,
  options = {},
}: ApiFetchOptions): Promise<T> {
  const {
    params,
    auth = true,
    headers: requestHeaders,
    body,
    ...requestOptions
  } = options;

  const url = new URL(path, getServiceUrl(service));

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  const headers = new Headers(requestHeaders);

  if (body && !(body instanceof FormData))
    headers.set("Content-Type", "application/json");

  if (auth) {
    const token = await getAccessToken();
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...requestOptions,
    body,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new ApiError(
      response.status,
      error?.message ?? `Request failed: ${response.status}`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json();
  return data as T;
}
