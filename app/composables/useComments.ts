import type { ApiResponse, PaginatedResponse } from "../types/api";

import type {
  Comment,
  OwnComment,
  CommentQuery,
  OwnCommentQuery,
  CreateCommentInput,
  UpdateCommentInput,
} from "../types/comment";

export function useComments() {
  const api = useApi();
  const authenticatedApi = useAuthenticatedApi();

  function list(
    postId: string,
    query: CommentQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<Comment>> {
    return api.request<PaginatedResponse<Comment>>(
      `/posts/${encodeURIComponent(postId)}/comments`,
      {
        query: { ...query },
        signal,
      },
    );
  }

  function listOwn(
    query: OwnCommentQuery = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<OwnComment>> {
    return authenticatedApi.request<PaginatedResponse<OwnComment>>(
      "/comments/me",
      {
        query: { ...query },
        signal,
      },
    );
  }

  async function create(
    postId: string,
    input: CreateCommentInput,
  ): Promise<OwnComment> {
    const response = await authenticatedApi.request<ApiResponse<OwnComment>>(
      `/posts/${encodeURIComponent(postId)}/comments`,
      {
        method: "POST",
        body: { ...input },
      },
    );

    return response.data;
  }

  async function update(
    id: string,
    input: UpdateCommentInput,
  ): Promise<OwnComment> {
    const response = await authenticatedApi.request<ApiResponse<OwnComment>>(
      `/comments/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: { ...input },
      },
    );

    return response.data;
  }

  async function remove(id: string): Promise<void> {
    await authenticatedApi.request<undefined>(
      `/comments/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    );
  }

  return {
    list,
    listOwn,
    create,
    update,
    remove,
  };
}
