import type { ApiResponse, PaginatedResponse } from "../types/api";

import type { PostDetail, PostQuery, PostSummary } from "../types/post";
import { ApiError } from "../utils/api-error";
import { isLegacyArticleId } from "../utils/article-route";

export function usePosts() {
  const { request } = useApi();

  function list(query: PostQuery = {}, signal?: AbortSignal) {
    return request<PaginatedResponse<PostSummary>>("/posts", {
      query: { ...query },
      signal,
    });
  }

  async function getBySlug(
    slug: string,
    signal?: AbortSignal,
  ): Promise<PostDetail> {
    const response = await request<ApiResponse<PostDetail>>(
      `/posts/${encodeURIComponent(slug)}`,
      { signal },
    );

    return response.data;
  }

  async function getById(
    id: string,
    signal?: AbortSignal,
  ): Promise<PostDetail> {
    const response = await request<ApiResponse<PostDetail>>(
      `/posts/id/${encodeURIComponent(id)}`,
      { signal },
    );

    return response.data;
  }

  async function resolveArticle(
    identifier: string,
    signal?: AbortSignal,
  ): Promise<PostDetail> {
    try {
      return await getBySlug(identifier, signal);
    } catch (error) {
      const canResolveLegacy =
        error instanceof ApiError &&
        (error.statusCode === 404 || error.statusCode === 400) &&
        isLegacyArticleId(identifier);

      if (!canResolveLegacy) {
        throw error;
      }

      return getById(identifier, signal);
    }
  }

  async function registerView(
    id: string,
    accessToken?: string,
  ): Promise<ViewResponse> {
    const response = await request<ApiResponse<ViewResponse>>(
      `/posts/${encodeURIComponent(id)}/views`,
      {
        method: "POST",
        body: {},
        accessToken,
      },
    );

    return response.data;
  }

  return {
    list,
    getBySlug,
    getById,
    resolveArticle,
    registerView,
  };
}
