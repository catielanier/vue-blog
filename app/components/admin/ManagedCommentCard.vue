<script setup lang="ts">
import type { ManagedComment } from "../../types/comment";

import type { ManagedPostDetail } from "../../types/post";

import type { ModerationAction } from "../../utils/moderation";

import CommentAvatar from "../comments/CommentAvatar.vue";
import ModerationBadge from "../ui/ModerationBadge.vue";
import BaseButton from "../ui/BaseButton.vue";
import BaseAlert from "../ui/BaseAlert.vue";

import { formatDate } from "../../utils/date";

import { articlePath, articleEditPath } from "../../utils/article-route";

const props = defineProps<{
  comment: ManagedComment;
  article?: ManagedPostDetail | null;
  articleLoading?: boolean;
  disabled?: boolean;
  busy?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  moderate: [id: string, action: ModerationAction];
  filterArticle: [postId: string];
  filterAuthor: [authorId: string];
}>();

const username = computed(
  () => props.comment.author?.username ?? "Unknown user",
);

const publicArticleUrl = computed(() =>
  props.article?.status === "published"
    ? `${articlePath(props.article.slug)}#discussion`
    : null,
);
</script>

<template>
  <article class="managed-comment">
    <header class="comment-header">
      <CommentAvatar :username="username" />

      <div class="comment-identity">
        <strong>{{ username }}</strong>

        <div class="comment-date">
          <time :datetime="comment.createdAt">
            {{ formatDate(comment.createdAt) }}
          </time>

          <span v-if="comment.editedAt">
            · Edited {{ formatDate(comment.editedAt) }}
          </span>
        </div>
      </div>

      <ModerationBadge :status="comment.status" class="comment-status" />
    </header>

    <div class="article-context">
      <span class="context-label"> Article </span>

      <strong v-if="article">
        {{ article.title }}
      </strong>

      <span v-else-if="articleLoading" class="context-unavailable">
        Loading article...
      </span>

      <span v-else class="context-unavailable">
        Article details unavailable
      </span>

      <div class="context-actions">
        <NuxtLink
          v-if="article"
          :to="articleEditPath(article.id)"
          class="context-link"
        >
          Edit article
        </NuxtLink>

        <NuxtLink
          v-if="publicArticleUrl"
          :to="publicArticleUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="context-link"
        >
          View discussion ↗
        </NuxtLink>

        <button
          type="button"
          class="context-link"
          :disabled="disabled"
          @click="emit('filterArticle', comment.postId)"
        >
          Filter by article
        </button>

        <button
          v-if="comment.author"
          type="button"
          class="context-link"
          :disabled="disabled"
          @click="emit('filterAuthor', comment.author.id)"
        >
          Filter by commenter
        </button>
      </div>
    </div>

    <p class="comment-body">
      {{ comment.body }}
    </p>

    <div
      v-if="comment.moderatedAt || comment.moderationReason"
      class="moderation-details"
    >
      <p v-if="comment.moderatedAt">
        Moderated
        {{ formatDate(comment.moderatedAt) }}
      </p>

      <div v-if="comment.moderationReason">
        <strong>Moderation reason</strong>

        <p class="moderation-reason">
          {{ comment.moderationReason }}
        </p>
      </div>
    </div>

    <BaseAlert v-if="error" variant="danger">
      {{ error }}
    </BaseAlert>

    <footer class="moderation-actions">
      <BaseButton
        v-if="comment.status !== 'approved'"
        size="sm"
        :disabled="disabled || busy"
        @click="emit('moderate', comment.id, 'approved')"
      >
        Approve
      </BaseButton>

      <BaseButton
        v-if="comment.status !== 'rejected'"
        variant="secondary"
        size="sm"
        :disabled="disabled || busy"
        @click="emit('moderate', comment.id, 'rejected')"
      >
        Reject
      </BaseButton>

      <BaseButton
        v-if="comment.status !== 'pending'"
        variant="secondary"
        size="sm"
        :disabled="disabled || busy"
        @click="emit('moderate', comment.id, 'pending')"
      >
        Return to pending
      </BaseButton>

      <BaseButton
        variant="ghost"
        size="sm"
        class="delete-comment"
        :disabled="disabled || busy"
        @click="emit('moderate', comment.id, 'delete')"
      >
        Delete
      </BaseButton>
    </footer>
  </article>
</template>

<style scoped>
.managed-comment {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  min-width: 0;
  padding: clamp(1rem, 3vw, 1.75rem);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.comment-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.comment-identity {
  flex: 1;
  min-width: 0;

  overflow-wrap: anywhere;
}

.comment-identity strong {
  font-size: var(--font-size-base);
}

.comment-date {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.comment-status {
  margin-inline-start: auto;
}

.article-context {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  padding: var(--space-3);

  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.context-label {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.article-context strong {
  font-size: var(--font-size-sm);
  overflow-wrap: anywhere;
}

.context-unavailable {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.context-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
}

.context-link {
  padding: 0;

  background: transparent;
  border: 0;

  color: var(--color-link);
  font-size: var(--font-size-xs);
  font-weight: 500;

  text-decoration: none;
}

.context-link:hover:not(:disabled) {
  text-decoration: underline;
}

.comment-body {
  margin: 0;

  font-size: var(--font-size-base);
  line-height: 1.8;

  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.moderation-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  padding: var(--space-3);

  background: var(--color-blush);
  border-radius: var(--radius-md);

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.moderation-details p {
  margin: 0;
}

.moderation-reason {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.moderation-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);

  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.delete-comment {
  margin-inline-start: auto;
  color: var(--color-danger);
}

.delete-comment:hover:not(:disabled) {
  background: var(--color-danger-bg);
}

@media (max-width: 480px) {
  .delete-comment {
    margin-inline-start: 0;
  }
}
</style>
