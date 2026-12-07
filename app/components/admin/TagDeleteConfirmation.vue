<script setup lang="ts">
import type { TagSummary } from "../../types/tag";

import BaseButton from "../ui/BaseButton.vue";
import BaseAlert from "../ui/BaseAlert.vue";

defineProps<{
  tag: TagSummary;
  busy?: boolean;
}>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>

<template>
  <section class="tag-delete-confirmation">
    <h2>Delete this tag?</h2>

    <strong class="tag-name">
      {{ tag.name }}
    </strong>

    <BaseAlert v-if="tag.postCount > 0" variant="warning">
      This tag is assigned to {{ tag.postCount }}
      {{ tag.postCount === 1 ? "article" : "articles" }}. Remove those
      associations before deleting it.
    </BaseAlert>

    <template v-else>
      <p>This tag will be permanently removed from the blog's tag catalogue.</p>

      <p class="text-muted">
        No active articles currently use this tag. The server will check for any
        remaining references before allowing deletion.
      </p>
    </template>

    <div class="confirmation-actions">
      <BaseButton variant="secondary" :disabled="busy" @click="emit('cancel')">
        Cancel
      </BaseButton>

      <BaseButton
        variant="danger"
        :loading="busy"
        :disabled="tag.postCount > 0"
        @click="emit('confirm')"
      >
        Delete tag
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.tag-delete-confirmation {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  padding: var(--space-6);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-danger);
  border-top: 3px solid var(--color-danger);
  border-radius: var(--radius-lg);
}

.tag-delete-confirmation h2 {
  margin: 0;

  color: var(--color-danger);
  font-size: 2rem;
}

.tag-name {
  font-size: var(--font-size-lg);
  overflow-wrap: anywhere;
}

.tag-delete-confirmation p {
  margin: 0;
  font-size: var(--font-size-sm);
}

.confirmation-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>
