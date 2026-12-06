import type { PaginationQuery } from "./api";

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface TagSummary extends Tag {
  postCount: number;
}

export interface TagQuery extends PaginationQuery {
  search?: string;
  sort?: "name" | "popular";
}

export interface CreateTagInput {
  name: string;
}

export type UpdateTagInput = CreateTagInput;
