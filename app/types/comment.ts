import type { PaginationQuery } from "./api";

export type CommentStatus = "pending" | "approved" | "rejected";

export type CommentSort = "newest" | "oldest";

export interface CommentAuthor {
  id: string;
  username: string;
}

export interface Comment {
  id: string;
  postId: string;
  body: string;
  author: CommentAuthor | null;
  createdAt: string;
  editedAt: string | null;
}

export interface OwnComment extends Comment {
  status: CommentStatus;
  moderationReason: string | null;
}

export interface ManagedComment extends OwnComment {
  moderatedAt: string | null;
  moderatedBy: string | null;
  updatedAt: string;
}

export interface CommentQuery extends PaginationQuery {
  sort?: CommentSort;
}

export interface OwnCommentQuery extends CommentQuery {
  status?: CommentStatus;
  postId?: string;
}

export interface ManagedCommentQuery extends OwnCommentQuery {
  author?: string;
}

export interface CreateCommentInput {
  body: string;
}

export type UpdateCommentInput = CreateCommentInput;

export interface ModerateCommentInput {
  status: CommentStatus;
  reason?: string | null;
}
