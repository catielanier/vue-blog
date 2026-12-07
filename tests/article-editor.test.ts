import { describe, expect, it } from "vitest";

import {
  createArticleEditorState,
  validateArticle,
  validateHeaderImage,
  validateTagName,
  buildArticlePayload,
  getEditorSnapshot,
  getArticleSaveMessage,
  parseLocalDateTime,
  toLocalDateTime,
  MAX_ARTICLE_TAGS,
} from "../app/utils/article-editor";

import type { ArticleEditorState } from "../app/types/editor";

function validArticle(): ArticleEditorState {
  return {
    ...createArticleEditorState(),
    title: "A new article",
    body: "Some article content.",
  };
}

describe("createArticleEditorState", () => {
  it("starts with an empty article", () => {
    const state = createArticleEditorState();

    expect(state.title).toBe("");
    expect(state.body).toBe("");
    expect(state.tags).toEqual([]);
  });

  it("defaults to automatic excerpts", () => {
    expect(createArticleEditorState().excerptMode).toBe("auto");
  });

  it("enables comments by default", () => {
    expect(createArticleEditorState().commentsEnabled).toBe(true);
  });
});

describe("validateArticle", () => {
  it("accepts a valid draft", () => {
    expect(validateArticle(validArticle(), "draft")).toEqual({});
  });

  it("requires a title", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          title: " ",
        },
        "draft",
      ).title,
    ).toBeDefined();
  });

  it("requires article content", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          body: " ",
        },
        "draft",
      ).body,
    ).toBeDefined();
  });

  it("rejects oversized titles", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          title: "a".repeat(201),
        },
        "draft",
      ).title,
    ).toBeDefined();
  });

  it("rejects oversized article bodies", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          body: "a".repeat(500001),
        },
        "draft",
      ).body,
    ).toBeDefined();
  });

  it("rejects oversized manual excerpts", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          excerptMode: "manual",
          excerpt: "a".repeat(501),
        },
        "draft",
      ).excerpt,
    ).toBeDefined();
  });

  it("rejects duplicate tag IDs", () => {
    const tag = {
      id: "aaaaaaaaaaaaaaaaaaaaaaaa",
      name: "Software",
      slug: "software",
    };

    expect(
      validateArticle(
        {
          ...validArticle(),
          tags: [tag, tag],
        },
        "draft",
      ).tags,
    ).toBeDefined();
  });

  it("rejects too many tags", () => {
    const tags = Array.from(
      {
        length: MAX_ARTICLE_TAGS + 1,
      },
      (_, index) => ({
        id: index.toString(16).padStart(24, "0"),
        name: `Tag ${index}`,
        slug: `tag-${index}`,
      }),
    );

    expect(
      validateArticle(
        {
          ...validArticle(),
          tags,
        },
        "draft",
      ).tags,
    ).toBeDefined();
  });

  it("rejects invalid tag IDs", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          tags: [
            {
              id: "invalid",
              name: "Software",
              slug: "software",
            },
          ],
        },
        "draft",
      ).tags,
    ).toBeDefined();
  });

  it("does not require a schedule for drafts", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          publicationTiming: "scheduled",
          scheduledAt: "",
        },
        "draft",
      ),
    ).toEqual({});
  });

  it("requires a date for scheduled publication", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          publicationTiming: "scheduled",
          scheduledAt: "",
        },
        "publish",
      ).scheduledAt,
    ).toBeDefined();
  });

  it("rejects publication dates in the past", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          publicationTiming: "scheduled",
          scheduledAt: "2020-01-01T12:00",
        },
        "publish",
        new Date("2026-12-06T12:00:00Z"),
      ).scheduledAt,
    ).toBeDefined();
  });

  it("accepts future publication dates", () => {
    expect(
      validateArticle(
        {
          ...validArticle(),
          publicationTiming: "scheduled",
          scheduledAt: "2030-01-01T12:00",
        },
        "publish",
        new Date("2026-12-06T12:00:00Z"),
      ),
    ).toEqual({});
  });
});

describe("validateHeaderImage", () => {
  it("accepts an empty image URL", () => {
    expect(validateHeaderImage("")).toBeNull();
  });

  it("accepts HTTPS images", () => {
    expect(validateHeaderImage("https://example.com/image.png")).toBeNull();
  });

  it("rejects invalid URLs", () => {
    expect(validateHeaderImage("not-a-url")).not.toBeNull();
  });

  it("rejects unsupported protocols", () => {
    expect(validateHeaderImage("javascript:alert(1)")).not.toBeNull();
  });

  it("rejects embedded credentials", () => {
    expect(
      validateHeaderImage("https://user:password@example.com/image.png"),
    ).not.toBeNull();
  });
});

describe("validateTagName", () => {
  it("accepts ordinary tag names", () => {
    expect(validateTagName("TypeScript")).toBeNull();
  });

  it("accepts multilingual names", () => {
    expect(validateTagName("中文")).toBeNull();
  });

  it("rejects whitespace-only names", () => {
    expect(validateTagName(" ")).not.toBeNull();
  });

  it("rejects punctuation-only names", () => {
    expect(validateTagName("!!!")).not.toBeNull();
  });

  it("rejects oversized names", () => {
    expect(validateTagName("a".repeat(81))).not.toBeNull();
  });
});

describe("local publication dates", () => {
  it("round-trips local date and time values", () => {
    const input = "2030-01-15T12:30";

    const date = parseLocalDateTime(input);

    expect(date).not.toBeNull();

    if (date) {
      expect(toLocalDateTime(date)).toBe(input);
    }
  });

  it("rejects invalid calendar dates", () => {
    expect(parseLocalDateTime("2030-02-30T12:00")).toBeNull();
  });

  it("rejects invalid times", () => {
    expect(parseLocalDateTime("2030-01-15T25:00")).toBeNull();
  });

  it("rejects malformed date values", () => {
    expect(parseLocalDateTime("tomorrow")).toBeNull();
  });
});

describe("buildArticlePayload", () => {
  it("constructs a draft payload", () => {
    const payload = buildArticlePayload(validArticle(), "draft");

    expect(payload.status).toBe("draft");
    expect(payload.publishedAt).toBeUndefined();
  });

  it("requests automatic excerpts with null", () => {
    expect(buildArticlePayload(validArticle(), "draft").excerpt).toBeNull();
  });

  it("preserves manual excerpts", () => {
    expect(
      buildArticlePayload(
        {
          ...validArticle(),
          excerptMode: "manual",
          excerpt: " My excerpt. ",
        },
        "draft",
      ).excerpt,
    ).toBe("My excerpt.");
  });

  it("preserves Markdown body whitespace", () => {
    const body = "    const x = 1;\n\n";

    expect(
      buildArticlePayload(
        {
          ...validArticle(),
          body,
        },
        "draft",
      ).body,
    ).toBe(body);
  });

  it("publishes immediately using an ISO date", () => {
    const now = new Date("2026-12-06T18:00:00Z");

    const payload = buildArticlePayload(validArticle(), "publish", now);

    expect(payload.status).toBe("published");

    expect(payload.publishedAt).toBe(now.toISOString());
  });

  it("represents scheduled articles as future publications", () => {
    const scheduledAt = "2030-01-15T12:30";

    const payload = buildArticlePayload(
      {
        ...validArticle(),
        publicationTiming: "scheduled",
        scheduledAt,
      },
      "publish",
      new Date("2026-12-06T12:00:00Z"),
    );

    expect(payload.status).toBe("published");

    expect(payload.publishedAt).toBe(new Date(scheduledAt).toISOString());
  });

  it("supports disabled comments", () => {
    expect(
      buildArticlePayload(
        {
          ...validArticle(),
          commentsEnabled: false,
        },
        "draft",
      ).commentsEnabled,
    ).toBe(false);
  });

  it("sends null when no header image exists", () => {
    expect(buildArticlePayload(validArticle(), "draft").headerImage).toBeNull();
  });

  it("rejects invalid article state", () => {
    expect(() =>
      buildArticlePayload(createArticleEditorState(), "draft"),
    ).toThrow();
  });
});

describe("getEditorSnapshot", () => {
  it("produces identical snapshots for identical state", () => {
    expect(getEditorSnapshot(validArticle())).toBe(
      getEditorSnapshot(validArticle()),
    );
  });

  it("detects changes to article content", () => {
    const state = validArticle();

    const before = getEditorSnapshot(state);

    state.body = "Updated content.";

    expect(getEditorSnapshot(state)).not.toBe(before);
  });

  it("detects changes to publication settings", () => {
    const state = validArticle();

    const before = getEditorSnapshot(state);

    state.commentsEnabled = false;

    expect(getEditorSnapshot(state)).not.toBe(before);
  });
});

describe("getArticleSaveMessage", () => {
  it("confirms draft creation", () => {
    expect(getArticleSaveMessage("draft")).toBe("Your draft has been saved.");
  });

  it("confirms publication", () => {
    expect(getArticleSaveMessage("published")).toBe(
      "Your article has been published.",
    );
  });

  it("confirms scheduling", () => {
    expect(getArticleSaveMessage("scheduled")).toBe(
      "Your article has been scheduled.",
    );
  });
});
