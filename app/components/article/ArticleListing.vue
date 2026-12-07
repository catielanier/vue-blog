<script setup lang="ts">
import type { PostSort } from "../../types/post";
import type { TagSummary } from "../../types/tag";

import {
  POSTS_PER_PAGE,
  parseArticleFilters,
  parseSearch,
  buildArticleQuery,
} from "../../utils/post-query";

import type { ArticleFilters as FilterValues } from "../../utils/post-query";

import FeaturedArticle from "./FeaturedArticle.vue";
import ArticleGrid from "./ArticleGrid.vue";
import ArticleSkeleton from "./ArticleSkeleton.vue";
import ArticleFilters from "./ArticleFilters.vue";
import ArticleTagFilters from "./ArticleTagFilters.vue";

import BaseAlert from "../ui/BaseAlert.vue";
import BaseButton from "../ui/BaseButton.vue";
import BasePagination from "../ui/BasePagination.vue";

const props = defineProps<{
  activeTag?: TagSummary | null;
}>();

const route = useRoute();

const postsApi = usePosts();
const tagsApi = useTags();

const filters = computed(() => parseArticleFilters(route.query));

const tagSlug = computed(() => props.activeTag?.slug);

const listingPath = computed(() =>
  tagSlug.value ? `/tag/${encodeURIComponent(tagSlug.value)}` : "/",
);

const isFeaturedListing = computed(
  () =>
    !tagSlug.value &&
    filters.value.page === 1 &&
    !filters.value.search &&
    filters.value.sort === "newest",
);

const requestKey = computed(() =>
  JSON.stringify([
    "article-listing",
    tagSlug.value ?? null,
    filters.value.page,
    filters.value.search,
    filters.value.sort,
  ]),
);

const postsRequest = useAsyncData(
  requestKey,
  (_nuxtApp, { signal }) =>
    postsApi.list(
      {
        page: filters.value.page,
        perPage: POSTS_PER_PAGE,
        search: filters.value.search || undefined,
        sort: filters.value.sort,
        tag: tagSlug.value,
      },
      signal,
    ),
  {
    dedupe: "cancel",
  },
);

const tagsRequest = useAsyncData(
  "article-filter-tags",
  (_nuxtApp, { signal }) =>
    tagsApi.list(
      {
        page: 1,
        perPage: 12,
        sort: "popular",
      },
      signal,
    ),
);

const [postsResult, tagsResult] = await Promise.all([
  postsRequest,
  tagsRequest,
]);

const { data, status, error, refresh } = postsResult;

const tags = computed(() => tagsResult.data.value?.data ?? []);

const posts = computed(() => data.value?.data ?? []);

const pagination = computed(() => data.value?.pagination ?? null);

const featuredPost = computed(() =>
  isFeaturedListing.value ? (posts.value[0] ?? null) : null,
);

const remainingPosts = computed(() =>
  featuredPost.value ? posts.value.slice(1) : posts.value,
);

const isLoading = computed(
  () => status.value === "pending" || status.value === "idle",
);

const hasError = computed(
  () => status.value === "error" || Boolean(error.value),
);

const hasFilters = computed(
  () =>
    Boolean(filters.value.search || tagSlug.value) ||
    filters.value.sort !== "newest",
);

const heading = computed(() => {
  if (props.activeTag) {
    return props.activeTag.name;
  }

  if (filters.value.search) {
    return "Search results";
  }

  if (filters.value.sort === "popular") {
    return "Popular articles";
  }

  if (filters.value.sort === "oldest") {
    return "From the archives";
  }

  return "Latest writing";
});

const resultSummary = computed(() => {
  if (!pagination.value) {
    return "";
  }

  const total = pagination.value.totalItems;

  if (!total) {
    return "No articles found";
  }

  const first = (pagination.value.page - 1) * pagination.value.perPage + 1;

  const last = Math.min(first + posts.value.length - 1, total);

  if (first > total) {
    return `${total} articles found`;
  }

  if (total === 1) {
    return "1 article";
  }

  return `Showing ${first}–${last} of ${total} articles`;
});

const outOfRange = computed(
  () =>
    pagination.value !== null &&
    pagination.value.page > Math.max(1, pagination.value.totalPages),
);

async function updateFilters(changes: Partial<FilterValues>): Promise<void> {
  await navigateTo({
    path: listingPath.value,

    query: buildArticleQuery({
      ...filters.value,
      ...changes,
      page: 1,
    }),

    hash: "#articles",
  });
}

function submitSearch(value: string) {
  return updateFilters({
    search: parseSearch(value),
  });
}

function changeSort(value: PostSort) {
  return updateFilters({
    sort: value,
  });
}

function resetFilters() {
  return navigateTo({
    path: "/",
    hash: "#articles",
  });
}

function returnToFirstPage() {
  return updateFilters({});
}
</script>

<template>
  <section id="articles" class="section surface articles">
    <div class="container">
      <header class="section-heading">
        <p class="eyebrow">The journal</p>

        <h2>{{ heading }}</h2>

        <p v-if="!activeTag && !filters.search" class="text-muted">
          Thoughts and stories, from the terminal and beyond.
        </p>

        <p v-else-if="activeTag" class="text-muted">
          Exploring articles tagged {{ activeTag.name }}.
        </p>

        <p v-else class="text-muted">Explore the journal.</p>
      </header>

      <div class="filter-panel">
        <ArticleFilters
          :search="filters.search"
          :sort="filters.sort"
          @search="submitSearch"
          @sort="changeSort"
        />

        <ArticleTagFilters
          :tags="tags"
          :active-tag="activeTag"
          :filters="filters"
        />

        <div v-if="tagsResult.status.value === 'error'" class="tag-error">
          <span class="text-muted">
            Additional tags are temporarily unavailable.
          </span>

          <BaseButton variant="ghost" size="sm" @click="tagsResult.refresh()">
            Retry
          </BaseButton>
        </div>
      </div>

      <div class="results" :aria-busy="isLoading">
        <ArticleSkeleton v-if="isLoading" />

        <div v-else-if="hasError" class="article-state">
          <BaseAlert variant="danger" title="Unable to load articles">
            Something went wrong while retrieving the articles. Please try
            again.
          </BaseAlert>

          <BaseButton variant="secondary" @click="refresh()">
            Try again
          </BaseButton>
        </div>

        <template v-else>
          <div class="results-bar">
            <div class="results-summary" aria-live="polite" aria-atomic="true">
              <span>{{ resultSummary }}</span>

              <span v-if="filters.search">
                for <strong>“{{ filters.search }}”</strong>
              </span>
            </div>

            <BaseButton
              v-if="hasFilters"
              variant="ghost"
              size="sm"
              @click="resetFilters"
            >
              Clear filters
            </BaseButton>
          </div>

          <div v-if="outOfRange" class="empty-state">
            <h3>You've reached the end.</h3>

            <p class="text-muted">This page no longer contains any articles.</p>

            <BaseButton variant="secondary" @click="returnToFirstPage">
              Return to first page
            </BaseButton>
          </div>

          <div v-else-if="!posts.length" class="empty-state">
            <h3>
              {{
                hasFilters
                  ? "No matching articles."
                  : "Nothing published just yet."
              }}
            </h3>

            <p class="text-muted">
              {{
                hasFilters
                  ? "Try a different search or clear your filters."
                  : "New writing will appear here when it's ready."
              }}
            </p>

            <BaseButton
              v-if="hasFilters"
              variant="secondary"
              @click="resetFilters"
            >
              View all articles
            </BaseButton>
          </div>

          <div v-else class="article-list">
            <FeaturedArticle v-if="featuredPost" :post="featuredPost" />

            <ArticleGrid v-if="remainingPosts.length" :posts="remainingPosts" />

            <BasePagination
              v-if="pagination"
              :pagination="pagination"
              :filters="filters"
              :path="listingPath"
            />
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.articles {
  min-height: 240px;
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.section-heading {
  margin-bottom: var(--space-8);
}

.section-heading .eyebrow {
  margin-bottom: var(--space-2);
}

.section-heading h2 {
  margin-bottom: var(--space-3);
}

.filter-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  padding-bottom: var(--space-6);
  margin-bottom: var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.tag-error {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
}

.results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-2);

  min-height: 36px;
  margin-bottom: var(--space-5);
}

.results-summary {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);

  min-width: 0;
  overflow-wrap: anywhere;

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.article-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.article-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.article-state > :first-child {
  width: 100%;
}

.empty-state {
  text-align: center;

  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);

  padding: var(--space-12) var(--space-6);
  background: var(--color-surface-raised);
}

.empty-state h3 {
  margin-bottom: var(--space-3);
}

.empty-state p:last-child {
  margin-bottom: 0;
}
</style>
