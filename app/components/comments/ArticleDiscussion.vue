<script setup lang="ts">
import type { CommentSort, OwnComment } from "../../types/comment";

import type { PaginatedResponse } from "../../types/api";

import CommentAvatar from "./CommentAvatar.vue";
import CommentComposer from "./CommentComposer.vue";
import CommentItem from "./CommentItem.vue";
import InlinePagination from "../ui/InlinePagination.vue";
import PrivateCommentList from "./PrivateCommentList.vue";

import BaseAlert from "../ui/BaseAlert.vue";
import BaseButton from "../ui/BaseButton.vue";

import {
  COMMENTS_PER_PAGE,
  getCommentErrorMessage,
  getCommentSuccessMessage,
} from "../../utils/comment";

const props = defineProps<{
  postId: string;
  articleAuthorId?: string | null;
  commentsEnabled: boolean;
}>();

const route = useRoute();

const commentsApi = useComments();
const auth = useAuth();

const { user, status: authStatus, isAuthenticated } = auth;

const page = ref(1);
const sort = ref<CommentSort>("oldest");

const composer = ref<InstanceType<typeof CommentComposer> | null>(null);

const mutationBusy = ref(false);
const busyId = ref<string | null>(null);

const formError = ref("");
const feedback = ref("");

const itemErrors = ref<Record<string, string>>({});

const privateError = ref("");
const privateLoading = ref(false);

const pendingPage = ref(1);
const rejectedPage = ref(1);

const pending = shallowRef<PaginatedResponse<OwnComment> | null>(null);

const rejected = shallowRef<PaginatedResponse<OwnComment> | null>(null);

let privateController: AbortController | null = null;
let privateGeneration = 0;

const requestKey = computed(() =>
  JSON.stringify(["article-comments", props.postId, page.value, sort.value]),
);

const { data, status, error, refresh } = await useAsyncData(
  requestKey,
  (_nuxtApp, { signal }) =>
    commentsApi.list(
      props.postId,
      {
        page: page.value,
        perPage: COMMENTS_PER_PAGE,
        sort: sort.value,
      },
      signal,
    ),
  {
    dedupe: "cancel",
  },
);

const comments = computed(() => data.value?.data ?? []);

const pagination = computed(() => data.value?.pagination ?? null);

const isLoading = computed(
  () => status.value === "pending" || status.value === "idle",
);

const commentCount = computed(() => {
  const total = pagination.value?.totalItems ?? 0;

  return `${total.toLocaleString("en-CA")} ${
    total === 1 ? "comment" : "comments"
  }`;
});

const signInDestination = computed(() => ({
  path: "/login",
  query: {
    redirect: `${route.fullPath.split("#")[0]}#discussion`,
  },
}));

const registrationDestination = computed(() => ({
  path: "/sign-up",
  query: signInDestination.value.query,
}));

function resetPrivateComments(): void {
  privateGeneration++;

  privateController?.abort();
  privateController = null;

  pending.value = null;
  rejected.value = null;

  pendingPage.value = 1;
  rejectedPage.value = 1;

  privateError.value = "";
  privateLoading.value = false;

  itemErrors.value = {};
  feedback.value = "";
  formError.value = "";
}

async function loadPrivateComments(): Promise<void> {
  if (import.meta.server) {
    return;
  }

  if (!isAuthenticated.value || !user.value) {
    resetPrivateComments();
    return;
  }

  privateController?.abort();

  const controller = new AbortController();
  privateController = controller;

  const generation = ++privateGeneration;
  const ownerId = user.value.id;

  privateLoading.value = true;
  privateError.value = "";

  try {
    const [pendingResult, rejectedResult] = await Promise.all([
      commentsApi.listOwn(
        {
          postId: props.postId,
          status: "pending",
          page: pendingPage.value,
          perPage: COMMENTS_PER_PAGE,
          sort: "newest",
        },
        controller.signal,
      ),

      commentsApi.listOwn(
        {
          postId: props.postId,
          status: "rejected",
          page: rejectedPage.value,
          perPage: COMMENTS_PER_PAGE,
          sort: "newest",
        },
        controller.signal,
      ),
    ]);

    if (generation !== privateGeneration || user.value?.id !== ownerId) {
      return;
    }

    const lastPendingPage = Math.max(1, pendingResult.pagination.totalPages);

    const lastRejectedPage = Math.max(1, rejectedResult.pagination.totalPages);

    if (
      pendingPage.value > lastPendingPage ||
      rejectedPage.value > lastRejectedPage
    ) {
      pendingPage.value = Math.min(pendingPage.value, lastPendingPage);

      rejectedPage.value = Math.min(rejectedPage.value, lastRejectedPage);

      await loadPrivateComments();
      return;
    }

    pending.value = pendingResult;
    rejected.value = rejectedResult;
  } catch (requestError) {
    if (!controller.signal.aborted && generation === privateGeneration) {
      privateError.value = getCommentErrorMessage(requestError);
    }
  } finally {
    if (generation === privateGeneration) {
      privateLoading.value = false;
    }
  }
}

async function reloadDiscussion(): Promise<void> {
  await Promise.all([refresh(), loadPrivateComments()]);

  const lastPage = Math.max(1, pagination.value?.totalPages ?? 1);

  if (page.value > lastPage) {
    page.value = lastPage;
  }
}

async function createComment(body: string): Promise<void> {
  if (mutationBusy.value || !isAuthenticated.value || !props.commentsEnabled) {
    return;
  }

  mutationBusy.value = true;
  formError.value = "";
  feedback.value = "";

  const ownerId = user.value?.id;

  try {
    const result = await commentsApi.create(props.postId, { body });

    if (user.value?.id !== ownerId) {
      return;
    }

    composer.value?.reset();

    feedback.value = getCommentSuccessMessage(result.status, "created");

    pendingPage.value = 1;
    rejectedPage.value = 1;

    await reloadDiscussion();
  } catch (requestError) {
    if (user.value?.id === ownerId) {
      formError.value = getCommentErrorMessage(requestError);
    }
  } finally {
    mutationBusy.value = false;
  }
}

async function updateComment(id: string, body: string): Promise<void> {
  if (mutationBusy.value || !isAuthenticated.value || !props.commentsEnabled) {
    return;
  }

  mutationBusy.value = true;
  busyId.value = id;
  itemErrors.value[id] = "";
  feedback.value = "";

  const ownerId = user.value?.id;

  try {
    const result = await commentsApi.update(id, {
      body,
    });

    if (user.value?.id !== ownerId) {
      return;
    }

    feedback.value = getCommentSuccessMessage(result.status, "updated");

    pendingPage.value = 1;
    rejectedPage.value = 1;

    await reloadDiscussion();
  } catch (requestError) {
    if (user.value?.id === ownerId) {
      itemErrors.value[id] = getCommentErrorMessage(requestError);
    }
  } finally {
    mutationBusy.value = false;
    busyId.value = null;
  }
}

async function removeComment(id: string): Promise<void> {
  if (mutationBusy.value || !isAuthenticated.value) {
    return;
  }

  mutationBusy.value = true;
  busyId.value = id;
  itemErrors.value[id] = "";
  feedback.value = "";

  const ownerId = user.value?.id;

  try {
    await commentsApi.remove(id);

    if (user.value?.id !== ownerId) {
      return;
    }

    feedback.value = "Your comment has been deleted.";

    await reloadDiscussion();
  } catch (requestError) {
    if (user.value?.id === ownerId) {
      itemErrors.value[id] = getCommentErrorMessage(requestError);
    }
  } finally {
    mutationBusy.value = false;
    busyId.value = null;
  }
}

function changeSort(event: Event): void {
  const target = event.target as HTMLSelectElement;

  sort.value = target.value === "newest" ? "newest" : "oldest";

  page.value = 1;
}

function changePage(value: number): void {
  page.value = value;
}

function changePendingPage(value: number): void {
  pendingPage.value = value;
  void loadPrivateComments();
}

function changeRejectedPage(value: number): void {
  rejectedPage.value = value;
  void loadPrivateComments();
}

onMounted(() => {
  watch(
    () => (isAuthenticated.value ? (user.value?.id ?? null) : null),
    () => {
      resetPrivateComments();

      if (isAuthenticated.value) {
        void loadPrivateComments();
      }
    },
    {
      immediate: true,
    },
  );
});

onBeforeUnmount(() => {
  privateGeneration++;
  privateController?.abort();
});
</script>

<template>
  <section
    id="discussion"
    class="article-discussion"
    aria-labelledby="discussion-heading"
  >
    <header class="discussion-heading">
      <p class="eyebrow">The conversation</p>

      <h2 id="discussion-heading">Discussion</h2>

      <p class="text-muted">Share your thoughts on this article.</p>
    </header>

    <BaseAlert v-if="!commentsEnabled" variant="info">
      Comments are closed for this article. Existing comments remain available
      to read.
    </BaseAlert>

    <div v-else-if="isAuthenticated && user" class="composer-panel">
      <header class="composer-heading">
        <CommentAvatar :username="user.username" />

        <div>
          <strong>Join the discussion</strong>

          <p>Commenting as {{ user.username }}</p>
        </div>
      </header>

      <BaseAlert v-if="formError" variant="danger">
        {{ formError }}
      </BaseAlert>

      <CommentComposer
        :key="user.id"
        ref="composer"
        :busy="mutationBusy && !busyId"
        :disabled="mutationBusy"
        @submit="createComment"
      />
    </div>

    <div
      v-else-if="authStatus === 'unknown'"
      class="discussion-state"
      role="status"
    >
      Checking your session...
    </div>

    <BaseAlert v-else-if="authStatus === 'unavailable'" variant="warning">
      <p>
        Authentication is temporarily unavailable. You can still read the
        discussion.
      </p>

      <BaseButton size="sm" variant="secondary" @click="auth.restore()">
        Reconnect
      </BaseButton>
    </BaseAlert>

    <div v-else class="sign-in-panel">
      <h3>Join the conversation.</h3>

      <p class="text-muted">Sign in or create an account to leave a comment.</p>

      <div class="sign-in-actions">
        <NuxtLink :to="signInDestination" class="discussion-link primary">
          Sign in
        </NuxtLink>

        <NuxtLink
          :to="registrationDestination"
          class="discussion-link secondary"
        >
          Create account
        </NuxtLink>
      </div>
    </div>

    <BaseAlert v-if="feedback" variant="success">
      {{ feedback }}
    </BaseAlert>

    <div v-if="isAuthenticated && user" class="private-section">
      <BaseAlert v-if="privateError" variant="warning">
        <p>{{ privateError }}</p>

        <BaseButton size="sm" variant="secondary" @click="loadPrivateComments">
          Retry
        </BaseButton>
      </BaseAlert>

      <div v-if="privateLoading" class="private-loading" role="status">
        Checking your comments...
      </div>

      <template v-else>
        <PrivateCommentList
          title="Awaiting moderation"
          :comments="pending?.data ?? []"
          :pagination="pending?.pagination"
          :current-user-id="user.id"
          :article-author-id="articleAuthorId"
          :comments-enabled="commentsEnabled"
          :busy-id="busyId"
          :disabled="mutationBusy"
          :errors="itemErrors"
          @update="updateComment"
          @remove="removeComment"
          @page="changePendingPage"
        />

        <PrivateCommentList
          title="Not approved"
          :comments="rejected?.data ?? []"
          :pagination="rejected?.pagination"
          :current-user-id="user.id"
          :article-author-id="articleAuthorId"
          :comments-enabled="commentsEnabled"
          :busy-id="busyId"
          :disabled="mutationBusy"
          :errors="itemErrors"
          @update="updateComment"
          @remove="removeComment"
          @page="changeRejectedPage"
        />
      </template>
    </div>

    <div class="public-discussion">
      <header class="discussion-toolbar">
        <strong aria-live="polite">
          {{ commentCount }}
        </strong>

        <div class="comment-sort">
          <label for="comment-sort"> Sort by </label>

          <select
            id="comment-sort"
            :value="sort"
            :disabled="mutationBusy"
            @change="changeSort"
          >
            <option value="oldest">Oldest first</option>

            <option value="newest">Newest first</option>
          </select>
        </div>
      </header>

      <div v-if="isLoading" class="discussion-state" role="status">
        Loading comments...
      </div>

      <div v-else-if="error" class="discussion-state">
        <BaseAlert variant="danger" title="Unable to load comments">
          The discussion is temporarily unavailable.
        </BaseAlert>

        <BaseButton variant="secondary" size="sm" @click="refresh()">
          Try again
        </BaseButton>
      </div>

      <div v-else-if="!comments.length" class="empty-discussion">
        <h3>No comments yet.</h3>

        <p class="text-muted">
          {{
            commentsEnabled
              ? "Be the first to share your thoughts."
              : "There are no published comments on this article."
          }}
        </p>

        <BaseButton
          v-if="page > 1"
          variant="secondary"
          size="sm"
          @click="changePage(1)"
        >
          Return to first page
        </BaseButton>
      </div>

      <div v-else class="comment-list" :aria-busy="isLoading">
        <CommentItem
          v-for="comment in comments"
          :key="comment.id"
          :comment="comment"
          :current-user-id="user?.id"
          :article-author-id="articleAuthorId"
          :comments-enabled="commentsEnabled"
          :busy="busyId === comment.id"
          :disabled="mutationBusy"
          :error="itemErrors[comment.id]"
          @update="updateComment"
          @remove="removeComment"
        />
      </div>

      <InlinePagination
        v-if="pagination"
        :pagination="pagination"
        :busy="mutationBusy || isLoading"
        @change="changePage"
      />
    </div>
  </section>
</template>

<style scoped>
.article-discussion {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  margin-top: var(--space-12);
  padding-top: var(--space-8);

  border-top: 1px solid var(--color-border);

  scroll-margin-top: 2rem;
}

.discussion-heading .eyebrow {
  margin-bottom: var(--space-2);
}

.discussion-heading h2 {
  margin-bottom: var(--space-3);
}

.discussion-heading p:last-child {
  margin-bottom: 0;
}

.composer-panel,
.sign-in-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  padding: clamp(1.25rem, 3vw, 1.75rem);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.composer-heading {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.composer-heading strong {
  font-size: var(--font-size-sm);
}

.composer-heading p {
  margin: 0;
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}

.sign-in-panel h3 {
  font-size: 2rem;
}

.sign-in-panel p {
  margin-bottom: 0;
}

.sign-in-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.discussion-link {
  display: inline-flex;
  justify-content: center;
  align-items: center;

  min-height: 40px;
  padding: var(--space-2) var(--space-4);

  border: 1px solid var(--color-primary);
  border-radius: var(--radius-md);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.discussion-link.primary {
  color: var(--color-primary-text);
  background: var(--color-primary);
}

.discussion-link.primary:hover {
  background: var(--color-primary-hover);
}

.discussion-link.secondary {
  color: var(--color-primary);
  background: transparent;
}

.discussion-link.secondary:hover {
  background: var(--color-blush);
}

.private-section {
  display: grid;
  gap: var(--space-6);
}

.private-section:empty {
  display: none;
}

.private-loading {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.public-discussion {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.discussion-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.discussion-toolbar strong {
  font-size: var(--font-size-sm);
}

.comment-sort {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.comment-sort label {
  flex-shrink: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.comment-sort select {
  font-size: var(--font-size-sm);
}

.comment-list {
  display: grid;
  gap: var(--space-4);
}

.discussion-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.discussion-state > :first-child {
  width: 100%;
}

.empty-discussion {
  padding: var(--space-8) var(--space-4);

  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);

  background: var(--color-surface-raised);
  text-align: center;
}

.empty-discussion h3 {
  margin-bottom: var(--space-3);
}

.empty-discussion p:last-child {
  margin-bottom: 0;
}

@media (max-width: 480px) {
  .discussion-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .comment-sort select {
    flex: 1;
  }

  .sign-in-actions > a {
    flex: 1;
  }
}
</style>
