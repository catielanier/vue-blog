<script setup lang="ts">
import type { ManagedComment, CommentSort } from "../../../types/comment";

import type {
  ModerationStatusFilter,
  ModerationAction,
} from "../../../utils/moderation";

import ModerationStats from "../../../components/admin/ModerationStats.vue";
import ManagedCommentCard from "../../../components/admin/ManagedCommentCard.vue";
import ModerationConfirmation from "../../../components/admin/ModerationConfirmation.vue";

import BaseAlert from "../../../components/ui/BaseAlert.vue";
import BaseButton from "../../../components/ui/BaseButton.vue";
import InlinePagination from "../../../components/ui/InlinePagination.vue";
import SiteDivider from "../../../components/layout/SiteDivider.vue";

definePageMeta({
  middleware: "admin",
  layout: "admin",
});

useSeoMeta({
  title: "Comment moderation | The Writing Desk",
  robots: "noindex, nofollow",
});

const auth = useAuth();
const route = useRoute();

const {
  filters,
  canAccess,
  hasContextFilters,

  comments,
  pagination,
  articles,
  counts,

  loading,
  statsLoading,
  articlesLoading,

  busyId,
  mutating,

  error,
  statsError,
  mutationError,
  successMessage,

  loadComments,
  loadStats,
  refreshAll,
  updateFilters,
  moderateComment,
} = useModeration();

const selectedComment = shallowRef<ManagedComment | null>(null);

const selectedAction = ref<ModerationAction | null>(null);

const confirmationPanel = ref<HTMLElement | null>(null);

const statuses: {
  value: ModerationStatusFilter;
  label: string;
}[] = [
  {
    value: "pending",
    label: "Pending",
  },
  {
    value: "approved",
    label: "Approved",
  },
  {
    value: "rejected",
    label: "Rejected",
  },
  {
    value: "all",
    label: "All comments",
  },
];

const queueLocked = computed(
  () => mutating.value || selectedComment.value !== null,
);

const resultSummary = computed(() => {
  const total = pagination.value?.totalItems ?? 0;

  return `${total.toLocaleString("en-CA")} ${
    total === 1 ? "comment" : "comments"
  }`;
});

const filteredArticleTitle = computed(() => {
  const postId = filters.value.postId;

  return articles.value[postId]?.title || postId;
});

const filteredAuthorName = computed(() => {
  const authorId = filters.value.author;

  const comment = comments.value.find((item) => item.author?.id === authorId);

  return comment?.author?.username ?? authorId;
});

const emptyMessage = computed(() => {
  if (hasContextFilters.value) {
    return "No comments match the selected filters.";
  }

  switch (filters.value.status) {
    case "pending":
      return "You're all caught up.";

    case "approved":
      return "There are no approved comments.";

    case "rejected":
      return "There are no rejected comments.";

    default:
      return "There are no comments yet.";
  }
});

function clearConfirmation(): void {
  selectedComment.value = null;
  selectedAction.value = null;
}

async function selectStatus(status: ModerationStatusFilter): Promise<void> {
  await updateFilters({ status });
}

async function changeSort(event: Event): Promise<void> {
  const target = event.target as HTMLSelectElement;

  const sort: CommentSort = target.value === "oldest" ? "oldest" : "newest";

  await updateFilters({ sort });
}

async function filterArticle(postId: string): Promise<void> {
  await updateFilters({ postId });
}

async function filterAuthor(author: string): Promise<void> {
  await updateFilters({ author });
}

async function requestModeration(
  id: string,
  action: ModerationAction,
): Promise<void> {
  if (queueLocked.value || !canAccess.value) {
    return;
  }

  const comment = comments.value.find((item) => item.id === id);

  if (!comment) {
    return;
  }

  mutationError.value = "";
  successMessage.value = "";

  selectedComment.value = comment;
  selectedAction.value = action;

  await nextTick();

  confirmationPanel.value?.focus();

  confirmationPanel.value?.scrollIntoView({
    block: "center",
  });
}

async function confirmModeration(reason: string): Promise<void> {
  const comment = selectedComment.value;
  const action = selectedAction.value;

  if (!comment || !action || !canAccess.value || mutating.value) {
    return;
  }

  const succeeded = await moderateComment(comment.id, action, reason);

  if (succeeded) {
    clearConfirmation();
  }
}

function cancelModeration(): void {
  if (mutating.value) {
    return;
  }

  clearConfirmation();
  mutationError.value = "";
}

watch(
  () => route.fullPath,
  () => {
    clearConfirmation();
  },
);

watch([canAccess, () => auth.status.value], ([allowed, status]) => {
  if (allowed) {
    return;
  }

  clearConfirmation();

  if (status === "anonymous") {
    void navigateTo({
      path: "/login",
      query: {
        redirect: route.fullPath,
      },
    });

    return;
  }

  if (status === "authenticated") {
    void navigateTo("/");
  }
});

onBeforeRouteLeave(() => {
  if (mutating.value && canAccess.value) {
    return false;
  }

  return true;
});
</script>

<template>
  <div class="moderation-page">
    <header class="editor-page-hero">
      <div class="container">
        <NuxtLink to="/admin" class="editor-back-link">
          <span aria-hidden="true">←</span>
          Back to the Writing Desk
        </NuxtLink>

        <p class="eyebrow">Administration</p>

        <h1>Comment moderation</h1>

        <p class="lede">Keep the conversation thoughtful and welcoming.</p>
      </div>
    </header>

    <SiteDivider />

    <section class="section surface moderation-section">
      <div class="container">
        <div v-if="canAccess" class="moderation-content">
          <ModerationStats
            :counts="counts"
            :active-status="filters.status"
            :loading="statsLoading"
            :disabled="queueLocked"
            @select="selectStatus"
          />

          <BaseAlert v-if="statsError" variant="warning">
            <div class="inline-alert">
              <span>{{ statsError }}</span>

              <BaseButton
                variant="ghost"
                size="sm"
                :disabled="queueLocked"
                @click="loadStats"
              >
                Retry
              </BaseButton>
            </div>
          </BaseAlert>

          <section class="moderation-panel">
            <header class="moderation-heading">
              <div>
                <h2>Moderation queue</h2>

                <p class="text-muted">
                  Review reader comments and manage their visibility.
                </p>
              </div>

              <BaseButton
                variant="secondary"
                size="sm"
                :disabled="queueLocked || loading || statsLoading"
                @click="refreshAll"
              >
                Refresh
              </BaseButton>
            </header>

            <div class="moderation-filters">
              <div
                class="status-filters"
                role="group"
                aria-label="Comment status"
              >
                <button
                  v-for="status in statuses"
                  :key="status.value"
                  type="button"
                  class="status-filter"
                  :class="{
                    active: filters.status === status.value,
                  }"
                  :aria-pressed="filters.status === status.value"
                  :disabled="queueLocked"
                  @click="selectStatus(status.value)"
                >
                  {{ status.label }}
                </button>
              </div>

              <div class="sort-field">
                <label for="moderation-sort"> Sort by </label>

                <select
                  id="moderation-sort"
                  :value="filters.sort"
                  :disabled="queueLocked"
                  @change="changeSort"
                >
                  <option value="newest">Newest first</option>

                  <option value="oldest">Oldest first</option>
                </select>
              </div>
            </div>

            <div v-if="hasContextFilters" class="context-filters">
              <button
                v-if="filters.postId"
                type="button"
                class="context-filter"
                :disabled="queueLocked"
                @click="updateFilters({ postId: '' })"
              >
                Article: {{ filteredArticleTitle }}

                <span aria-hidden="true">×</span>
              </button>

              <button
                v-if="filters.author"
                type="button"
                class="context-filter"
                :disabled="queueLocked"
                @click="updateFilters({ author: '' })"
              >
                Commenter: {{ filteredAuthorName }}

                <span aria-hidden="true">×</span>
              </button>

              <BaseButton
                variant="ghost"
                size="sm"
                :disabled="queueLocked"
                @click="
                  updateFilters({
                    postId: '',
                    author: '',
                  })
                "
              >
                Clear filters
              </BaseButton>
            </div>

            <BaseAlert v-if="successMessage" variant="success">
              {{ successMessage }}
            </BaseAlert>

            <BaseAlert v-if="mutationError" variant="danger">
              {{ mutationError }}
            </BaseAlert>

            <div
              v-if="selectedComment && selectedAction"
              ref="confirmationPanel"
              class="confirmation-panel"
              tabindex="-1"
            >
              <ModerationConfirmation
                :comment="selectedComment"
                :action="selectedAction"
                :busy="mutating"
                @confirm="confirmModeration"
                @cancel="cancelModeration"
              />
            </div>

            <div v-if="loading" class="moderation-state" role="status">
              Loading comments...
            </div>

            <div v-else-if="error" class="moderation-state">
              <BaseAlert variant="danger">
                {{ error }}
              </BaseAlert>

              <BaseButton
                variant="secondary"
                size="sm"
                :disabled="queueLocked"
                @click="loadComments"
              >
                Try again
              </BaseButton>
            </div>

            <template v-else>
              <div class="results-bar" aria-live="polite">
                {{ resultSummary }}
              </div>

              <div v-if="!comments.length" class="empty-moderation">
                <h3>{{ emptyMessage }}</h3>

                <p
                  v-if="filters.status === 'pending' && !hasContextFilters"
                  class="text-muted"
                >
                  No comments are waiting for moderation.
                </p>

                <BaseButton
                  v-if="filters.status !== 'all'"
                  variant="secondary"
                  size="sm"
                  :disabled="queueLocked"
                  @click="selectStatus('all')"
                >
                  View all comments
                </BaseButton>
              </div>

              <div v-else class="moderation-list">
                <ManagedCommentCard
                  v-for="comment in comments"
                  :key="comment.id"
                  :comment="comment"
                  :article="articles[comment.postId]"
                  :article-loading="articlesLoading"
                  :disabled="queueLocked"
                  :busy="busyId === comment.id"
                  @moderate="requestModeration"
                  @filter-article="filterArticle"
                  @filter-author="filterAuthor"
                />
              </div>

              <InlinePagination
                v-if="pagination"
                :pagination="pagination"
                :busy="queueLocked || loading"
                label="Moderation queue pagination"
                @change="updateFilters({ page: $event })"
              />
            </template>
          </section>
        </div>

        <BaseAlert v-else variant="warning">
          Administrator access is required to moderate comments.
        </BaseAlert>
      </div>
    </section>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.moderation-section {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.moderation-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);

  max-width: 1100px;
  margin-inline: auto;
}

.moderation-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  min-width: 0;
  padding: clamp(1rem, 3vw, 2rem);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.moderation-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: var(--space-4);
}

.moderation-heading h2 {
  margin-bottom: var(--space-2);
}

.moderation-heading p {
  margin: 0;
  font-size: var(--font-size-sm);
}

.moderation-filters {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);

  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.status-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.status-filter {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: var(--space-2) var(--space-4);

  background: var(--color-surface-raised);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  font-size: var(--font-size-sm);
  font-weight: 500;
}

.status-filter:hover:not(:disabled) {
  background: var(--color-blush);
  border-color: var(--color-primary);
}

.status-filter.active {
  background: var(--color-primary);
  color: var(--color-primary-text);
  border-color: var(--color-primary);
}

.sort-field {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.sort-field label {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  white-space: nowrap;
}

.sort-field select {
  font-size: var(--font-size-sm);
}

.context-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.context-filter {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  max-width: 100%;
  padding: var(--space-2) var(--space-3);

  background: var(--color-blush);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  font-size: var(--font-size-xs);
  text-align: left;
  overflow-wrap: anywhere;
}

.context-filter:hover:not(:disabled) {
  border-color: var(--color-primary);
}

.context-filter span {
  flex-shrink: 0;
  font-size: var(--font-size-lg);
  line-height: 1;
}

.confirmation-panel {
  scroll-margin-top: 120px;
}

.results-bar {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.moderation-list {
  display: grid;
  gap: var(--space-5);
}

.moderation-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);

  padding: var(--space-8) 0;

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.empty-moderation {
  padding: var(--space-10) var(--space-4);

  background: var(--color-cream);

  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);

  text-align: center;
}

.empty-moderation h3 {
  font-size: 1.75rem;
  margin-bottom: var(--space-3);
}

.empty-moderation button {
  margin-top: var(--space-3);
}

.inline-alert {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

@media (max-width: 480px) {
  .moderation-filters {
    align-items: stretch;
    flex-direction: column;
  }

  .sort-field select {
    flex: 1;
  }
}
</style>
