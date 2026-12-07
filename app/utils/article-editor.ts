import type {
  ArticleEditorState,
  ArticleEditorErrors,
  ArticleSaveAction,
} from "../types/editor";

import type {
  CreatePostInput,
  ManagedPostDetail,
  PublicationStatus,
  UpdatePostInput,
} from "../types/post";

import { MAX_ARTICLE_LENGTH } from "./markdown-editor";

export const MAX_TITLE_LENGTH = 200;
export const MAX_EXCERPT_LENGTH = 500;
export const MAX_IMAGE_URL_LENGTH = 2048;
export const MAX_ARTICLE_TAGS = 20;
export const MAX_TAG_NAME_LENGTH = 80;

export function createArticleEditorState(): ArticleEditorState {
  return {
    title: "",
    body: "",

    excerptMode: "auto",
    excerpt: "",

    headerImage: "",

    tags: [],

    commentsEnabled: true,

    publicationTiming: "immediate",
    scheduledAt: "",
  };
}

export function toLocalDateTime(value: string | Date): string {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "";
  }

  const pad = (number: number) => String(number).padStart(2, "0");

  return (
    `${date.getFullYear()}-` +
    `${pad(date.getMonth() + 1)}-` +
    `${pad(date.getDate())}T` +
    `${pad(date.getHours())}:` +
    `${pad(date.getMinutes())}`
  );
}

export function parseLocalDateTime(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return null;
  }

  if (toLocalDateTime(date) !== value) {
    return null;
  }

  return date;
}

export function validateHeaderImage(value: string): string | null {
  const image = value.trim();

  if (!image) {
    return null;
  }

  if (image.length > MAX_IMAGE_URL_LENGTH) {
    return "The image URL is too long.";
  }

  try {
    const url = new URL(image);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return "Enter a valid HTTP or HTTPS image URL.";
    }
  } catch {
    return "Enter a valid HTTP or HTTPS image URL.";
  }

  return null;
}

export function validateTagName(value: string): string | null {
  const name = value.trim();

  if (!name) {
    return "Enter a tag name.";
  }

  if (name.length > MAX_TAG_NAME_LENGTH) {
    return "Tag names must not exceed 80 characters.";
  }

  if (!/[\p{L}\p{N}]/u.test(name)) {
    return "Tags must contain letters or numbers.";
  }

  return null;
}

export function validateArticle(
  state: ArticleEditorState,
  action: ArticleSaveAction,
  now = new Date(),
): ArticleEditorErrors {
  const errors: ArticleEditorErrors = {};

  if (!state.title.trim()) {
    errors.title = "Enter an article title.";
  } else if (state.title.trim().length > MAX_TITLE_LENGTH) {
    errors.title = "Article titles must not exceed 200 characters.";
  }

  if (!state.body.trim()) {
    errors.body = "Write some article content.";
  } else if (state.body.length > MAX_ARTICLE_LENGTH) {
    errors.body = "Article content must not exceed 500,000 characters.";
  }

  if (
    state.excerptMode === "manual" &&
    state.excerpt.trim().length > MAX_EXCERPT_LENGTH
  ) {
    errors.excerpt = "Excerpts must not exceed 500 characters.";
  }

  const imageError = validateHeaderImage(state.headerImage);

  if (imageError) {
    errors.headerImage = imageError;
  }

  const tagIds = state.tags.map((tag) => tag.id.toLowerCase());

  if (tagIds.length > MAX_ARTICLE_TAGS) {
    errors.tags = "An article may have at most 20 tags.";
  } else if (new Set(tagIds).size !== tagIds.length) {
    errors.tags = "An article cannot contain duplicate tags.";
  } else if (tagIds.some((id) => !/^[a-f0-9]{24}$/.test(id))) {
    errors.tags = "One or more selected tags are invalid.";
  }

  if (action === "publish" && state.publicationTiming === "scheduled") {
    const scheduledDate = parseLocalDateTime(state.scheduledAt);

    if (!scheduledDate) {
      errors.scheduledAt = "Choose a valid publication date and time.";
    } else if (scheduledDate <= now) {
      errors.scheduledAt = "Scheduled publication must be in the future.";
    }
  }

  return errors;
}

export function buildArticlePayload(
  state: ArticleEditorState,
  action: ArticleSaveAction,
  now = new Date(),
): CreatePostInput {
  const errors = validateArticle(state, action, now);

  if (Object.keys(errors).length) {
    throw new Error("Cannot build a payload for an invalid article.");
  }

  const payload: CreatePostInput = {
    title: state.title.trim(),
    body: state.body,

    excerpt: state.excerptMode === "auto" ? null : state.excerpt.trim(),

    headerImage: state.headerImage.trim() || null,

    tagIds: state.tags.map((tag) => tag.id),

    commentsEnabled: state.commentsEnabled,

    status: action === "draft" ? "draft" : "published",
  };

  if (action === "publish") {
    const publicationDate =
      state.publicationTiming === "scheduled"
        ? parseLocalDateTime(state.scheduledAt)
        : now;

    if (!publicationDate) {
      throw new Error("Invalid publication date.");
    }

    payload.publishedAt = publicationDate.toISOString();
  }

  return payload;
}

export function articleToEditorState(
  article: ManagedPostDetail,
): ArticleEditorState {
  return {
    title: article.title,
    body: article.body,

    excerptMode: article.excerptMode,
    excerpt: article.excerptMode === "manual" ? article.excerpt : "",

    headerImage: article.headerImage ?? "",

    tags: article.tags.map((tag) => ({
      ...tag,
    })),

    commentsEnabled: article.commentsEnabled,

    publicationTiming:
      article.status === "scheduled" ? "scheduled" : "immediate",

    scheduledAt:
      article.status === "scheduled"
        ? toLocalDateTime(article.publishedAt)
        : "",
  };
}

export function getArticleSaveMessage(status: PublicationStatus): string {
  switch (status) {
    case "draft":
      return "Your draft has been saved.";

    case "published":
      return "Your article has been published.";

    case "scheduled":
      return "Your article has been scheduled.";
  }
}

export function getEditorSnapshot(state: ArticleEditorState): string {
  return JSON.stringify({
    ...state,
    tags: state.tags.map((tag) => tag.id),
  });
}

export function buildArticleUpdatePayload(
  state: ArticleEditorState,
  original: ManagedPostDetail,
  action: ArticleSaveAction,
  now = new Date(),
): UpdatePostInput {
  const originalState = articleToEditorState(original);

  const preservingSchedule =
    action === "publish" &&
    original.status === "scheduled" &&
    state.publicationTiming === "scheduled" &&
    state.scheduledAt === originalState.scheduledAt;

  const validationState = preservingSchedule
    ? {
        ...state,
        publicationTiming: "immediate" as const,
      }
    : state;

  const errors = validateArticle(validationState, action, now);

  if (Object.keys(errors).length) {
    throw new Error("Cannot build an update for an invalid article.");
  }

  const payload: UpdatePostInput = {
    title: state.title.trim(),
    body: state.body,
    excerpt: state.excerptMode === "auto" ? null : state.excerpt.trim(),
    headerImage: state.headerImage.trim() || null,
    tagIds: state.tags.map((tag) => tag.id),
    commentsEnabled: state.commentsEnabled,
    status: action === "draft" ? "draft" : "published",
  };

  if (action === "draft") {
    return payload;
  }

  if (state.publicationTiming === "scheduled") {
    if (preservingSchedule) {
      return payload;
    }

    const date = parseLocalDateTime(state.scheduledAt);

    if (!date || date <= now) {
      throw new Error("Invalid publication date.");
    }

    payload.publishedAt = date.toISOString();

    return payload;
  }

  if (original.status === "published") {
    return payload;
  }

  // A scheduled article may have become public
  // while the editor was open.
  if (
    original.status === "scheduled" &&
    new Date(original.publishedAt) <= now
  ) {
    return payload;
  }

  if (original.status === "scheduled") {
    payload.publishedAt = now.toISOString();
  }

  // Publishing a draft without publishedAt lets
  // the backend assign the actual publication time.
  return payload;
}

export function validateArticleUpdate(
  state: ArticleEditorState,
  original: ManagedPostDetail,
  action: ArticleSaveAction,
  now = new Date(),
): ArticleEditorErrors {
  const originalState = articleToEditorState(original);

  const preservingSchedule =
    action === "publish" &&
    original.status === "scheduled" &&
    state.publicationTiming === "scheduled" &&
    state.scheduledAt === originalState.scheduledAt;

  return validateArticle(
    preservingSchedule
      ? {
          ...state,
          publicationTiming: "immediate",
        }
      : state,
    action,
    now,
  );
}
