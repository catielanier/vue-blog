import type { ApiResponse, PaginatedResponse } from "../types/api";

import type {
  ManagedPostSummary,
  ManagedPostDetail,
  ManagedPostQuery,
  CreatePostInput,
  UpdatePostInput,
} from "../types/post";

export function useManagedPosts() {
  const { request } = useAuthenticatedApi();

  function list(
    query: ManagedPostQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<ManagedPostSummary>> {
    return request<PaginatedResponse<ManagedPostSummary>>("/posts/manage", {
      query: { ...query },
      signal,
    });
  }

  async function getById(
    id: string,
    signal?: AbortSignal,
  ): Promise<ManagedPostDetail> {
    const response = await request<ApiResponse<ManagedPostDetail>>(
      `/posts/manage/${encodeURIComponent(id)}`,
      {
        signal,
      },
    );

    return response.data;
  }

  async function create(input: CreatePostInput): Promise<ManagedPostDetail> {
    const response = await request<ApiResponse<ManagedPostDetail>>("/posts", {
      method: "POST",
      body: { ...input },
    });

    return response.data;
  }

  async function update(
    id: string,
    input: UpdatePostInput,
  ): Promise<ManagedPostDetail> {
    const response = await request<ApiResponse<ManagedPostDetail>>(
      `/posts/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: { ...input },
      },
    );

    return response.data;
  }

  async function remove(id: string): Promise<void> {
    await request<undefined>(`/posts/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  return {
    list,
    getById,
    create,
    update,
    remove,
  };
}
