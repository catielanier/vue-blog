import type { PaginationQuery } from "./api";
import type { Tag } from "./tag";

export type PostStatus = "draft" | "published";

export type PublicationStatus = PostStatus | "scheduled";

export type ExcerptMode = "auto" | "manual";

export type PostSort = "newest" | "oldest" | "popular";

export interface PostAuthor {
  id: string;
  username: string;
}

export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  headerImage: string | null;
  publishedAt: string;
  viewCount: number;
  author: PostAuthor | null;
  tags: Tag[];
}

export interface PostDetail extends PostSummary {
  body: string;
  commentsEnabled: boolean;
}

export interface ManagedPostSummary extends PostSummary {
  status: PublicationStatus;
  excerptMode: ExcerptMode;
  createdAt: string;
  updatedAt: string;
}

export interface ManagedPostDetail extends ManagedPostSummary {
  body: string;
  commentsEnabled: boolean;
}

export interface PostQuery extends PaginationQuery {
  tag?: string;
  author?: string;
  search?: string;
  sort?: PostSort;
}

export interface ManagedPostQuery extends PostQuery {
  status?: PublicationStatus;
}

export interface CreatePostInput {
  title: string;
  body: string;
  excerpt?: string | null;
  headerImage?: string | null;
  publishedAt?: string;
  status?: PostStatus;
  tagIds?: string[];
  commentsEnabled?: boolean;
}

export type UpdatePostInput = Partial<CreatePostInput>;

export interface ViewResponse {
  counted: boolean;
  viewCount: number;
}
