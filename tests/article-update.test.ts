import { describe, expect, it } from "vitest";

import type { ManagedPostDetail } from "../app/types/post";

import {
  articleToEditorState,
  buildArticleUpdatePayload,
  validateArticleUpdate,
  toLocalDateTime,
} from "../app/utils/article-editor";

import { articleEditPath } from "../app/utils/article-route";

const NOW = new Date("2026-12-06T18:00:00Z");

function createArticle(
  overrides: Partial<ManagedPostDetail> = {},
): ManagedPostDetail {
  return {
    id: "aaaaaaaaaaaaaaaaaaaaaaaa",
    title: "Original article",
    slug: "original-article",
    body: "Original content.",
    excerpt: "Original excerpt.",
    excerptMode: "auto",
    headerImage: null,
    status: "published",
    publishedAt: "2020-09-30T12:00:00Z",
    createdAt: "2020-09-30T12:00:00Z",
    updatedAt: "2020-09-30T12:00:00Z",
    commentsEnabled: true,
    viewCount: 10,
    tags: [],
    author: {
      id: "bbbbbbbbbbbbbbbbbbbbbbbb",
      username: "Catie",
    },
    ...overrides,
  };
}

describe("articleEditPath", () => {
  it("generates an ID-based management URL", () => {
    expect(articleEditPath("aaaaaaaaaaaaaaaaaaaaaaaa")).toBe(
      "/admin/posts/aaaaaaaaaaaaaaaaaaaaaaaa/edit",
    );
  });

  it("encodes route identifiers", () => {
    expect(articleEditPath("a/b")).toBe("/admin/posts/a%2Fb/edit");
  });
});

describe("buildArticleUpdatePayload", () => {
  it("preserves the original publication date", () => {
    const article = createArticle();

    const state = articleToEditorState(article);

    state.body = "Updated content.";

    const payload = buildArticleUpdatePayload(state, article, "publish", NOW);

    expect(payload.body).toBe("Updated content.");
    expect(payload.status).toBe("published");
    expect(payload.publishedAt).toBeUndefined();
  });

  it("does not send a replacement slug", () => {
    const article = createArticle();

    const state = articleToEditorState(article);

    state.title = "Renamed article";

    const payload = buildArticleUpdatePayload(state, article, "publish", NOW);

    expect(payload.title).toBe("Renamed article");

    expect(payload).not.toHaveProperty("slug");
  });

  it("preserves draft status when saving drafts", () => {
    const article = createArticle({
      status: "draft",
    });

    const payload = buildArticleUpdatePayload(
      articleToEditorState(article),
      article,
      "draft",
      NOW,
    );

    expect(payload.status).toBe("draft");
    expect(payload.publishedAt).toBeUndefined();
  });

  it("lets the backend timestamp newly published drafts", () => {
    const article = createArticle({
      status: "draft",
    });

    const payload = buildArticleUpdatePayload(
      articleToEditorState(article),
      article,
      "publish",
      NOW,
    );

    expect(payload.status).toBe("published");
    expect(payload.publishedAt).toBeUndefined();
  });

  it("unpublishes an existing published article", () => {
    const article = createArticle();

    const payload = buildArticleUpdatePayload(
      articleToEditorState(article),
      article,
      "draft",
      NOW,
    );

    expect(payload.status).toBe("draft");
    expect(payload.publishedAt).toBeUndefined();
  });

  it("preserves an unchanged publication schedule", () => {
    const article = createArticle({
      status: "scheduled",
      publishedAt: "2030-01-15T12:30:45Z",
    });

    const payload = buildArticleUpdatePayload(
      articleToEditorState(article),
      article,
      "publish",
      NOW,
    );

    expect(payload.status).toBe("published");
    expect(payload.publishedAt).toBeUndefined();
  });

  it("reschedules an existing article", () => {
    const article = createArticle({
      status: "scheduled",
      publishedAt: "2030-01-15T12:30:00Z",
    });

    const state = articleToEditorState(article);

    state.scheduledAt = "2031-01-15T12:30";

    const payload = buildArticleUpdatePayload(state, article, "publish", NOW);

    expect(payload.publishedAt).toBe(new Date(state.scheduledAt).toISOString());
  });

  it("publishes a scheduled article immediately", () => {
    const article = createArticle({
      status: "scheduled",
      publishedAt: "2030-01-15T12:30:00Z",
    });

    const state = articleToEditorState(article);

    state.publicationTiming = "immediate";

    const payload = buildArticleUpdatePayload(state, article, "publish", NOW);

    expect(payload.publishedAt).toBe(NOW.toISOString());
  });

  it("preserves dates for schedules that elapsed while editing", () => {
    const article = createArticle({
      status: "scheduled",
      publishedAt: "2026-12-06T17:00:00Z",
    });

    const state = articleToEditorState(article);

    state.publicationTiming = "immediate";

    const payload = buildArticleUpdatePayload(state, article, "publish", NOW);

    expect(payload.publishedAt).toBeUndefined();
  });

  it("can schedule an existing published article", () => {
    const article = createArticle();

    const state = articleToEditorState(article);

    state.publicationTiming = "scheduled";
    state.scheduledAt = "2030-01-15T12:30";

    const payload = buildArticleUpdatePayload(state, article, "publish", NOW);

    expect(payload.status).toBe("published");

    expect(payload.publishedAt).toBe(new Date(state.scheduledAt).toISOString());
  });

  it("preserves manual excerpts", () => {
    const article = createArticle({
      excerptMode: "manual",
      excerpt: "My custom excerpt.",
    });

    const payload = buildArticleUpdatePayload(
      articleToEditorState(article),
      article,
      "publish",
      NOW,
    );

    expect(payload.excerpt).toBe("My custom excerpt.");
  });

  it("requests automatic excerpt generation", () => {
    const article = createArticle();

    const payload = buildArticleUpdatePayload(
      articleToEditorState(article),
      article,
      "publish",
      NOW,
    );

    expect(payload.excerpt).toBeNull();
  });

  it("preserves comment settings", () => {
    const article = createArticle({
      commentsEnabled: false,
    });

    const payload = buildArticleUpdatePayload(
      articleToEditorState(article),
      article,
      "publish",
      NOW,
    );

    expect(payload.commentsEnabled).toBe(false);
  });
});

describe("validateArticleUpdate", () => {
  it("allows an unchanged schedule that has elapsed", () => {
    const article = createArticle({
      status: "scheduled",
      publishedAt: "2026-12-06T17:00:00Z",
    });

    expect(
      validateArticleUpdate(
        articleToEditorState(article),
        article,
        "publish",
        NOW,
      ),
    ).toEqual({});
  });

  it("rejects rescheduling to a past date", () => {
    const article = createArticle({
      status: "scheduled",
      publishedAt: "2030-01-15T12:30:00Z",
    });

    const state = articleToEditorState(article);

    state.scheduledAt = toLocalDateTime(new Date("2020-01-01T12:00:00Z"));

    expect(
      validateArticleUpdate(state, article, "publish", NOW).scheduledAt,
    ).toBeDefined();
  });

  it("rejects invalid existing article content", () => {
    const article = createArticle();

    const state = articleToEditorState(article);

    state.body = "";

    expect(
      validateArticleUpdate(state, article, "publish", NOW).body,
    ).toBeDefined();
  });
});
