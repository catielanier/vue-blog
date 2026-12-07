import type { ApiResponse, PaginatedResponse } from "../types/api";

import type {
  ManagedComment,
  ManagedCommentQuery,
  ModerateCommentInput,
} from "../types/comment";

export function useManagedComments() {
  const { request } = useAuthenticatedApi();

  function list(
    query: ManagedCommentQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<ManagedComment>> {
    return request<PaginatedResponse<ManagedComment>>("/comments/manage", {
      query: { ...query },
      signal,
    });
  }

  async function getById(
    id: string,
    signal?: AbortSignal,
  ): Promise<ManagedComment> {
    const response = await request<ApiResponse<ManagedComment>>(
      `/comments/manage/${encodeURIComponent(id)}`,
      {
        signal,
      },
    );

    return response.data;
  }

  async function moderate(
    id: string,
    input: ModerateCommentInput,
  ): Promise<ManagedComment> {
    const response = await request<ApiResponse<ManagedComment>>(
      `/comments/${encodeURIComponent(id)}/moderation`,
      {
        method: "PATCH",
        body: { ...input },
      },
    );

    return response.data;
  }

  async function remove(id: string): Promise<void> {
    await request<undefined>(`/comments/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  return {
    list,
    getById,
    moderate,
    remove,
  };
}
