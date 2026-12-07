<script setup lang="ts">
import type { OwnComment } from "../../types/comment";

import type { Pagination } from "../../types/api";

import CommentItem from "./CommentItem.vue";
import InlinePagination from "../ui/InlinePagination.vue";

defineProps<{
  title: string;
  comments: OwnComment[];
  pagination?: Pagination | null;
  currentUserId: string;
  articleAuthorId?: string | null;
  commentsEnabled: boolean;
  busyId?: string | null;
  disabled?: boolean;
  errors: Record<string, string>;
}>();

const emit = defineEmits<{
  update: [id: string, body: string];
  remove: [id: string];
  page: [page: number];
}>();
</script>

<template>
  <section
    v-if="comments.length || pagination?.totalItems"
    class="private-comments"
  >
    <header class="private-heading">
      <h3>{{ title }}</h3>

      <p>These comments are not visible to other readers.</p>
    </header>

    <div class="private-list">
      <CommentItem
        v-for="comment in comments"
        :key="comment.id"
        :comment="comment"
        :current-user-id="currentUserId"
        :article-author-id="articleAuthorId"
        :comments-enabled="commentsEnabled"
        :busy="busyId === comment.id"
        :disabled="disabled"
        :error="errors[comment.id]"
        @update="(id, body) => emit('update', id, body)"
        @remove="emit('remove', $event)"
      />
    </div>

    <InlinePagination
      v-if="pagination"
      :pagination="pagination"
      :busy="disabled"
      @change="emit('page', $event)"
    />
  </section>
</template>

<style scoped>
.private-comments {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.private-heading h3 {
  font-size: 1.75rem;
  margin-bottom: var(--space-2);
}

.private-heading p {
  margin: 0;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.private-list {
  display: grid;
  gap: var(--space-4);
}
</style>
