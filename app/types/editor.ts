import type { ExcerptMode, PublicationStatus } from "./post";

import type { Tag } from "./tag";

export type PublicationTiming = "immediate" | "scheduled";

export type ArticleSaveAction = "draft" | "publish";

export interface ArticleEditorState {
  title: string;
  body: string;

  excerptMode: ExcerptMode;
  excerpt: string;

  headerImage: string;

  tags: Tag[];

  commentsEnabled: boolean;

  publicationTiming: PublicationTiming;
  scheduledAt: string;
}

export type ArticleEditorErrors = Partial<
  Record<keyof ArticleEditorState | "general", string>
>;

export interface SavedArticle {
  id: string;
  slug: string;
  title: string;
  status: PublicationStatus;
}
