<script setup lang="ts">
import ArticleDiscussion from "../../components/comments/ArticleDiscussion.vue";
import ArticleHeaderImage from "../../components/article/ArticleHeaderImage.vue";
import ArticleMeta from "../../components/article/ArticleMeta.vue";
import ArticleShare from "../../components/article/ArticleShare.vue";
import MarkdownContent from "../../components/article/MarkdownContent.vue";
import SiteDivider from "../../components/layout/SiteDivider.vue";
import TagLink from "../../components/ui/TagLink.vue";

import { normalizeApiError } from "../../utils/api-error";
import { articlePath, articleEditPath } from "../../utils/article-route";
import { estimateReadingTime } from "../../utils/reading-time";
import { canManageResource } from "../../utils/permissions";

definePageMeta({
  key: (route) => route.path,
});

const route = useRoute();
const config = useRuntimeConfig();

const postsApi = usePosts();
const auth = useAuth();

const identifier = String(route.params.slug);

const { data: article, error } = await useAsyncData(
  `article:${identifier}`,
  (_nuxtApp, { signal }) => postsApi.resolveArticle(identifier, signal),
);

if (error.value) {
  const normalized = normalizeApiError(error.value);

  const statusCode =
    normalized.statusCode === 404 || normalized.statusCode === 400
      ? 404
      : normalized.statusCode >= 500
        ? normalized.statusCode
        : 503;

  throw createError({
    statusCode,
    statusMessage:
      statusCode === 404 ? "Article not found" : "Unable to load article",
    fatal: true,
  });
}

if (!article.value) {
  throw createError({
    statusCode: 503,
    statusMessage: "Unable to load article",
    fatal: true,
  });
}

if (identifier !== article.value.slug) {
  await navigateTo(
    {
      path: articlePath(article.value.slug),
      query: route.query,
      hash: route.hash,
    },
    {
      redirectCode: 301,
      replace: true,
    },
  );
}

const canonicalUrl = computed(() =>
  new URL(
    articlePath(article.value?.slug ?? identifier),
    config.public.siteUrl,
  ).toString(),
);

const readingTime = computed(() =>
  estimateReadingTime(article.value?.body ?? ""),
);

const viewCount = ref(article.value.viewCount);

useSeoMeta({
  title: () => `${article.value?.title ?? "Article"} | Catie Lanier`,

  description: () => article.value?.excerpt ?? "",

  ogTitle: () => article.value?.title ?? "",

  ogDescription: () => article.value?.excerpt ?? "",

  ogType: "article",

  ogUrl: () => canonicalUrl.value,

  ogImage: () => article.value?.headerImage ?? undefined,

  articlePublishedTime: () => article.value?.publishedAt,

  twitterCard: () =>
    article.value?.headerImage ? "summary_large_image" : "summary",

  twitterTitle: () => article.value?.title ?? "",

  twitterDescription: () => article.value?.excerpt ?? "",

  twitterImage: () => article.value?.headerImage ?? undefined,
});

useHead(() => ({
  link: [
    {
      rel: "canonical",
      href: canonicalUrl.value,
    },
  ],
}));

const canEditArticle = computed(() => {
  if (!auth.isAuthenticated.value || !auth.isAuthor.value || !article.value) {
    return false;
  }

  return canManageResource(auth.user.value, article.value.author?.id ?? "");
});

let mounted = false;

onMounted(async () => {
  mounted = true;

  if (!article.value || identifier !== article.value.slug) {
    return;
  }

  try {
    await auth.restore();

    if (!mounted) {
      return;
    }

    const token = auth.getCurrentToken();

    const result = await postsApi.registerView(
      article.value.id,
      token ?? undefined,
    );

    if (mounted) {
      viewCount.value = result.viewCount;
    }
  } catch {
    // Article reading must remain available
    // even if view registration fails.
  }
});

onBeforeUnmount(() => {
  mounted = false;
});
</script>

<template>
  <div v-if="article" class="article-page">
    <article>
      <header class="article-hero">
        <div class="container">
          <NuxtLink to="/#articles" class="back-link">
            <span aria-hidden="true">←</span>
            All writing
          </NuxtLink>

          <div class="article-heading">
            <p class="eyebrow">The journal</p>

            <h1>{{ article.title }}</h1>

            <ArticleMeta
              :author="article.author"
              :published-at="article.publishedAt"
              :reading-time="readingTime"
              :view-count="viewCount"
            />

            <div
              v-if="article.tags.length"
              class="article-tags"
              aria-label="Article tags"
            >
              <TagLink v-for="tag in article.tags" :key="tag.id" :tag="tag" />
            </div>
          </div>

          <ArticleHeaderImage :src="article.headerImage" alt="" />
        </div>
      </header>

      <SiteDivider />

      <section class="section surface article-body">
        <div class="reading-container">
          <MarkdownContent :source="article.body" />

          <footer class="article-footer">
            <ArticleShare :title="article.title" :url="canonicalUrl" />

            <NuxtLink
              v-if="canEditArticle"
              :to="articleEditPath(article.id)"
              class="edit-article-link"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m16 3 5 5L8 21H3v-5L16 3Z" />
                <path d="m14 5 5 5" />
              </svg>

              Edit article
            </NuxtLink>

            <NuxtLink
              v-if="auth.isAuthenticated.value && auth.isAdmin.value"
              :to="{
                path: '/admin/comments',
                query: {
                  postId: article.id,
                  status: 'all',
                },
              }"
              class="edit-article-link"
            >
              Manage comments
            </NuxtLink>

            <NuxtLink to="/#articles" class="back-link">
              <span aria-hidden="true">←</span>
              Back to all writing
            </NuxtLink>
          </footer>

          <ArticleDiscussion
            :key="article.id"
            :post-id="article.id"
            :article-author-id="article.author?.id"
            :comments-enabled="article.commentsEnabled"
          />
        </div>
      </section>
    </article>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.article-hero {
  padding-block: clamp(1.5rem, 4vw, 3rem);
  background: var(--color-blush);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.article-heading {
  max-width: 1000px;

  margin-inline: auto;
  margin-top: var(--space-8);

  text-align: center;
}

.article-heading .eyebrow {
  margin-bottom: var(--space-4);
}

.article-heading h1 {
  margin-bottom: var(--space-6);

  font-size: clamp(2.5rem, 5vw, 4.25rem);
  line-height: 1.15;
}

.article-heading :deep(.article-meta) {
  justify-content: center;
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);

  margin-top: var(--space-5);
}

.article-body {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.article-footer {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-6);

  margin-top: var(--space-12);
  padding-top: var(--space-6);

  border-top: 1px solid var(--color-border);
}

.edit-article-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);

  padding: var(--space-2) var(--space-3);
  margin-inline-start: var(--space-3);

  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);

  color: var(--color-primary);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.edit-article-link:hover {
  background: var(--color-surface-raised);
  border-color: var(--color-primary);
}

.edit-article-link svg {
  width: 15px;
  height: 15px;
}

@media (max-width: 640px) {
  .article-heading {
    margin-top: var(--space-6);
  }

  .article-heading h1 {
    font-size: clamp(2rem, 8vw, 3rem);
  }
}
</style>
