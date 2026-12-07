import type { ApiResponse, PaginatedResponse } from "../types/api";

import type {
  Tag,
  TagQuery,
  TagSummary,
  CreateTagInput,
  UpdateTagInput,
} from "../types/tag";

export function useManagedTags() {
  const { request } = useAuthenticatedApi();

  function list(
    query: TagQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<TagSummary>> {
    return request<PaginatedResponse<TagSummary>>("/tags/manage", {
      query: { ...query },
      signal,
    });
  }

  async function create(input: CreateTagInput): Promise<Tag> {
    const response = await request<ApiResponse<Tag>>("/tags", {
      method: "POST",
      body: { ...input },
    });

    return response.data;
  }

  async function update(id: string, input: UpdateTagInput): Promise<Tag> {
    const response = await request<ApiResponse<Tag>>(
      `/tags/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: { ...input },
      },
    );

    return response.data;
  }

  async function remove(id: string): Promise<void> {
    await request<undefined>(`/tags/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  return {
    list,
    create,
    update,
    remove,
  };
}
