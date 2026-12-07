import { ApiError, normalizeApiError } from "../utils/api-error";
import { normalizeApiBase } from "../utils/api-url";

interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  query?: Record<string, string | number | boolean | undefined>;
  body?: Record<string, unknown>;
  accessToken?: string;
  signal?: AbortSignal;
}

export function useApi() {
  const config = useRuntimeConfig();

  async function request<T>(
    path: string,
    options: ApiRequestOptions = {},
  ): Promise<T> {
    let baseURL: string;

    try {
      baseURL = normalizeApiBase(config.public.apiBase);
    } catch {
      throw new ApiError(
        0,
        "API_NOT_CONFIGURED",
        "The blog API is not configured correctly.",
      );
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (options.accessToken) {
      headers.Authorization = `Bearer ${options.accessToken}`;
    }

    try {
      return await $fetch<T>(path, {
        baseURL,
        method: options.method ?? "GET",
        query: options.query,
        body: options.body,
        headers,
        credentials: "include",
        signal: options.signal,
        timeout: 15000,
        retry: 0,
      });
    } catch (error) {
      throw normalizeApiError(error);
    }
  }

  return { request };
}
