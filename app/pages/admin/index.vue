<script setup lang="ts">
import ArticleFilters from "../../components/article/ArticleFilters.vue";

import PublicationStats from "../../components/admin/PublicationStats.vue";
import PublicationFilters from "../../components/admin/PublicationFilters.vue";
import ManagedPostRow from "../../components/admin/ManagedPostRow.vue";

import SiteDivider from "../../components/layout/SiteDivider.vue";

import BaseAlert from "../../components/ui/BaseAlert.vue";
import BaseButton from "../../components/ui/BaseButton.vue";

import InlinePagination from "../../components/ui/InlinePagination.vue";

import { parseSearch } from "../../utils/post-query";

import type { PostSort } from "../../types/post";

import type { ManagedStatusFilter } from "../../utils/writing-desk";

definePageMeta({
  middleware: "author",
  layout: "admin",
});

useSeoMeta({
  title: "The Writing Desk | Catie Lanier",
  robots: "noindex, nofollow",
});

const auth = useAuth();
const route = useRoute();

const { user, isAuthenticated, isAuthor, isAdmin, status: authStatus } = auth;

const {
  filters,
  counts,
  posts,
  pagination,

  loading,
  statsLoading,

  error,
  statsError,

  hasFilters,
  canAccess,

  loadPosts,
  loadStats,
  refreshAll,
  updateFilters,
} = useWritingDesk();

const resultSummary = computed(() => {
  if (!pagination.value) {
    return "";
  }

  const total = pagination.value.totalItems;

  if (!total) {
    return "No articles found";
  }

  if (total === 1) {
    return "1 article";
  }

  const first = (pagination.value.page - 1) * pagination.value.perPage + 1;

  const last = Math.min(first + posts.value.length - 1, total);

  return `Showing ${first}–${last} of ${total} articles`;
});

const emptyMessage = computed(() => {
  if (filters.value.search) {
    return "No articles match your search.";
  }

  if (filters.value.tag) {
    return "No articles match the selected tag.";
  }

  switch (filters.value.status) {
    case "draft":
      return "You don't have any drafts yet.";

    case "scheduled":
      return "There are no upcoming publications.";

    case "published":
      return "There are no published articles yet.";

    default:
      return "Your writing desk is waiting for its first article.";
  }
});

function selectStatus(status: ManagedStatusFilter): Promise<void> {
  return updateFilters({ status });
}

function submitSearch(value: string): Promise<void> {
  return updateFilters({
    search: parseSearch(value),
  });
}

function changeSort(sort: PostSort): Promise<void> {
  return updateFilters({ sort });
}

function changePage(page: number): Promise<void> {
  return updateFilters({ page });
}

function resetFilters(): Promise<void> {
  return updateFilters({
    page: 1,
    search: "",
    sort: "newest",
    status: "all",
    tag: "",
  });
}

watch(
  [isAuthenticated, isAuthor, authStatus],
  ([authenticated, author, status]) => {
    if (!authenticated && status === "anonymous") {
      return navigateTo({
        path: "/login",
        query: {
          redirect: route.fullPath,
        },
      });
    }

    if (authenticated && !author) {
      return navigateTo("/");
    }
  },
);
</script>

<template>
  <div class="writing-desk">
    <header class="desk-hero">
      <div class="container">
        <NuxtLink to="/" class="back-link">
          <span aria-hidden="true">←</span>
          Back to writing
        </NuxtLink>

        <p class="eyebrow">The Writing Desk</p>

        <h1>
          Welcome back<span v-if="user">, {{ user.username }}</span
          >.
        </h1>

        <p class="lede">A space to create, edit and manage your writing.</p>
      </div>
    </header>

    <SiteDivider />

    <section class="section surface desk-section">
      <div class="container">
        <div v-if="canAccess" class="desk-content">
          <PublicationStats
            :counts="counts"
            :active-status="filters.status"
            :loading="statsLoading"
            @select="selectStatus"
          />

          <BaseAlert v-if="statsError" variant="warning">
            <div class="inline-alert">
              <span>{{ statsError }}</span>

              <BaseButton variant="ghost" size="sm" @click="loadStats">
                Retry
              </BaseButton>
            </div>
          </BaseAlert>

          <section class="management-panel">
            <header class="management-heading">
              <div>
                <h2>
                  {{ isAdmin ? "All articles" : "Your articles" }}
                </h2>

                <p class="text-muted">
                  Manage drafts, scheduled publications and published articles.
                </p>
              </div>

              <div class="management-actions">
                <NuxtLink to="/admin/posts/new" class="new-article-link">
                  <span aria-hidden="true">＋</span>
                  New article
                </NuxtLink>

                <BaseButton
                  variant="secondary"
                  size="sm"
                  :disabled="loading || statsLoading"
                  @click="refreshAll"
                >
                  Refresh
                </BaseButton>
              </div>
            </header>

            <div class="management-filters">
              <ArticleFilters
                :search="filters.search"
                :sort="filters.sort"
                @search="submitSearch"
                @sort="changeSort"
              />

              <PublicationFilters
                :active-status="filters.status"
                @select="selectStatus"
              />

              <div v-if="filters.tag" class="active-tag-filter">
                <button
                  type="button"
                  class="tag-filter-chip"
                  @click="updateFilters({ tag: '' })"
                >
                  Tag: {{ filters.tag }}

                  <span aria-hidden="true">×</span>
                </button>

                <NuxtLink
                  v-if="isAdmin"
                  to="/admin/tags"
                  class="manage-tags-link"
                >
                  Manage tags
                </NuxtLink>
              </div>
            </div>

            <div v-if="loading" class="desk-state" role="status">
              Loading your articles...
            </div>

            <div v-else-if="error" class="desk-state">
              <BaseAlert variant="danger">
                {{ error }}
              </BaseAlert>

              <BaseButton variant="secondary" size="sm" @click="loadPosts">
                Try again
              </BaseButton>
            </div>

            <template v-else>
              <div class="results-bar">
                <span aria-live="polite">
                  {{ resultSummary }}
                </span>

                <BaseButton
                  v-if="hasFilters"
                  variant="ghost"
                  size="sm"
                  @click="resetFilters"
                >
                  Clear filters
                </BaseButton>
              </div>

              <div v-if="!posts.length" class="empty-desk">
                <h3>{{ emptyMessage }}</h3>

                <BaseButton
                  v-if="hasFilters"
                  variant="secondary"
                  size="sm"
                  @click="resetFilters"
                >
                  View all articles
                </BaseButton>
              </div>

              <div v-else class="managed-post-list">
                <ManagedPostRow
                  v-for="post in posts"
                  :key="post.id"
                  :post="post"
                  :show-author="isAdmin"
                />
              </div>

              <InlinePagination
                v-if="pagination"
                :pagination="pagination"
                :busy="loading"
                @change="changePage"
              />
            </template>
          </section>
        </div>

        <div v-else class="desk-state" role="status">
          <p v-if="authStatus === 'unknown'">Checking your session...</p>

          <BaseAlert v-else variant="warning">
            The Writing Desk requires an author account.
          </BaseAlert>
        </div>
      </div>
    </section>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.desk-hero {
  padding-block: clamp(1.5rem, 4vw, 3rem);
  background: var(--color-blush);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  margin-bottom: var(--space-6);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.desk-hero .eyebrow {
  margin-bottom: var(--space-3);
}

.desk-hero h1 {
  margin-bottom: var(--space-4);
}

.desk-hero .lede {
  margin-bottom: 0;
}

.desk-section {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.desk-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);

  max-width: 1100px;
  margin-inline: auto;
}

.management-panel {
  min-width: 0;

  padding: clamp(1rem, 3vw, 2rem);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.management-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);

  margin-bottom: var(--space-6);
}

.management-heading h2 {
  margin-bottom: var(--space-2);
}

.management-heading p {
  margin: 0;
  font-size: var(--font-size-sm);
}

.refresh-icon {
  width: 16px;
  height: 16px;
}

.management-filters {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  padding-bottom: var(--space-5);
  margin-bottom: var(--space-4);

  border-bottom: 1px solid var(--color-border);
}

.inline-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.results-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);

  min-height: 36px;

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.managed-post-list {
  display: flex;
  flex-direction: column;
}

.managed-post-list > :deep(* + *) {
  border-top: 1px solid var(--color-border);
}

.desk-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);

  padding: var(--space-8) 0;

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.empty-desk {
  padding: var(--space-10) var(--space-4);

  background: var(--color-cream);

  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);

  text-align: center;
}

.empty-desk h3 {
  font-size: 1.75rem;
}

.empty-desk button {
  margin-top: var(--space-5);
}

.management-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.new-article-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);

  min-height: 36px;
  padding: var(--space-2) var(--space-3);

  background: var(--color-primary);
  color: var(--color-primary-text);

  border: 1px solid var(--color-primary);
  border-radius: var(--radius-md);

  font-size: var(--font-size-sm);
  font-weight: 500;
  line-height: 1.4;
  text-decoration: none;
}

.new-article-link:hover {
  background: var(--color-primary-hover);
  color: var(--color-primary-text);
}

.active-tag-filter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.tag-filter-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  padding: var(--space-2) var(--space-3);

  background: var(--color-blush);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  font-size: var(--font-size-sm);
  overflow-wrap: anywhere;
}

.tag-filter-chip:hover {
  border-color: var(--color-primary);
}

.tag-filter-chip span {
  font-size: var(--font-size-lg);
  line-height: 1;
}

.manage-tags-link {
  color: var(--color-link);
  font-size: var(--font-size-sm);
}
</style>
