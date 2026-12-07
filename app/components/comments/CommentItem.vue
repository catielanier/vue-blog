<script setup lang="ts">
import type { Comment, OwnComment } from "../../types/comment";

import CommentAvatar from "./CommentAvatar.vue";
import CommentComposer from "./CommentComposer.vue";
import BaseAlert from "../ui/BaseAlert.vue";
import BaseButton from "../ui/BaseButton.vue";

import { formatDate } from "../../utils/date";

import { formatCommentStatus } from "../../utils/comment";

const props = defineProps<{
  comment: Comment | OwnComment;
  articleAuthorId?: string | null;
  currentUserId?: string | null;
  commentsEnabled: boolean;
  busy?: boolean;
  disabled?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  update: [id: string, body: string];
  remove: [id: string];
}>();

const editing = ref(false);
const confirmingDelete = ref(false);

const username = computed(
  () => props.comment.author?.username ?? "Unknown user",
);

const isOwner = computed(
  () =>
    Boolean(props.currentUserId) &&
    props.comment.author?.id === props.currentUserId,
);

const isArticleAuthor = computed(
  () =>
    Boolean(props.articleAuthorId) &&
    props.comment.author?.id === props.articleAuthorId,
);

const privateComment = computed(() =>
  "status" in props.comment ? props.comment : null,
);

const canEdit = computed(() => isOwner.value && props.commentsEnabled);

function startEditing(): void {
  confirmingDelete.value = false;
  editing.value = true;
}

function startDelete(): void {
  editing.value = false;
  confirmingDelete.value = true;
}

watch(
  () => props.comment,
  () => {
    editing.value = false;
    confirmingDelete.value = false;
  },
);
</script>

<template>
  <article class="comment-item">
    <header class="comment-header">
      <CommentAvatar :username="username" />

      <div class="comment-identity">
        <div class="comment-name">
          <strong>{{ username }}</strong>

          <span v-if="isArticleAuthor" class="author-label">
            Article author
          </span>

          <span v-if="isOwner" class="owner-label"> You </span>
        </div>

        <div class="comment-date">
          <time :datetime="comment.createdAt">
            {{ formatDate(comment.createdAt) }}
          </time>

          <span v-if="comment.editedAt"> · Edited </span>
        </div>
      </div>
    </header>

    <div
      v-if="privateComment && privateComment.status !== 'approved'"
      class="comment-moderation"
    >
      <BaseAlert
        :variant="privateComment.status === 'pending' ? 'warning' : 'danger'"
        :title="formatCommentStatus(privateComment.status)"
      >
        <p v-if="privateComment.status === 'pending'">
          Only you and the moderators can see this comment until it is approved.
        </p>

        <p v-else>This comment is not visible to other readers.</p>

        <p v-if="privateComment.moderationReason">
          {{ privateComment.moderationReason }}
        </p>
      </BaseAlert>
    </div>

    <BaseAlert v-if="error" variant="danger">
      {{ error }}
    </BaseAlert>

    <CommentComposer
      v-if="editing"
      :initial-value="comment.body"
      :busy="busy"
      :disabled="disabled"
      editing
      @submit="emit('update', comment.id, $event)"
      @cancel="editing = false"
    />

    <p v-else class="comment-body">
      {{ comment.body }}
    </p>

    <div v-if="confirmingDelete" class="delete-confirmation">
      <p>Delete this comment? This action cannot be undone.</p>

      <div class="confirmation-actions">
        <BaseButton
          size="sm"
          variant="ghost"
          :disabled="busy"
          @click="confirmingDelete = false"
        >
          Cancel
        </BaseButton>

        <BaseButton
          size="sm"
          variant="danger"
          :loading="busy"
          :disabled="disabled"
          @click="emit('remove', comment.id)"
        >
          Delete comment
        </BaseButton>
      </div>
    </div>

    <footer v-else-if="isOwner && !editing" class="comment-actions">
      <button
        v-if="canEdit"
        type="button"
        class="comment-action"
        :disabled="disabled || busy"
        @click="startEditing"
      >
        Edit
      </button>

      <button
        type="button"
        class="comment-action destructive"
        :disabled="disabled || busy"
        @click="startDelete"
      >
        Delete
      </button>
    </footer>
  </article>
</template>

<style scoped>
.comment-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;

  padding: clamp(1rem, 3vw, 1.5rem);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.comment-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.comment-identity {
  min-width: 0;
}

.comment-name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);

  overflow-wrap: anywhere;
}

.comment-name strong {
  font-size: var(--font-size-sm);
}

.author-label {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-blush);
  color: var(--color-primary);
  font-size: var(--font-size-xs);
}

.owner-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}

.comment-date {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.comment-body {
  margin: 0;

  color: var(--color-text);
  font-size: var(--font-size-base);
  line-height: 1.8;

  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.comment-actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.comment-action {
  padding: var(--space-1) 0;

  background: transparent;
  border: 0;

  color: var(--color-link);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.comment-action:hover:not(:disabled) {
  text-decoration: underline;
}

.comment-action.destructive {
  color: var(--color-danger);
}

.comment-moderation p:last-child {
  margin-bottom: 0;
}

.delete-confirmation {
  padding: var(--space-4);

  background: var(--color-danger-bg);
  border-radius: var(--radius-md);

  color: var(--color-danger);
  font-size: var(--font-size-sm);
}

.confirmation-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
