import type { ApiResponse, PaginatedResponse } from "../types/api";

import type { PostDetail, PostQuery, PostSummary } from "../types/post";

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

  return {
    list,
    getBySlug,
    getById,
  };
}
