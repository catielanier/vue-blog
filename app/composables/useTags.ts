import type { ApiResponse, PaginatedResponse } from "../types/api";

import type { TagQuery, TagSummary } from "../types/tag";

export function useTags() {
  const { request } = useApi();

  function list(query: TagQuery = {}, signal?: AbortSignal) {
    return request<PaginatedResponse<TagSummary>>("/tags", {
      query: { ...query },
      signal,
    });
  }

  async function getBySlug(
    slug: string,
    signal?: AbortSignal,
  ): Promise<TagSummary> {
    const response = await request<ApiResponse<TagSummary>>(
      `/tags/${encodeURIComponent(slug)}`,
      { signal },
    );

    return response.data;
  }

  return {
    list,
    getBySlug,
  };
}
