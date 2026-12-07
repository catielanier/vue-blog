<script setup lang="ts">
import type { ArticleSaveAction, PublicationTiming } from "../../types/editor";

import type { PublicationStatus } from "../../types/post";

import BaseButton from "../ui/BaseButton.vue";

const props = defineProps<{
  dirty: boolean;
  publicationTiming: PublicationTiming;
  status?: PublicationStatus;
  saving?: ArticleSaveAction | null;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  save: [action: ArticleSaveAction];
}>();

const draftLabel = computed(() =>
  props.status && props.status !== "draft" ? "Unpublish" : "Save draft",
);

const publishLabel = computed(() => {
  if (props.publicationTiming === "scheduled") {
    return props.status === "scheduled" ? "Save schedule" : "Schedule article";
  }

  if (props.status === "published") {
    return "Save changes";
  }

  if (props.status === "scheduled") {
    return "Publish now";
  }

  return "Publish article";
});
</script>

<template>
  <div class="editor-actions">
    <div class="editor-save-state" role="status">
      <span class="save-state-dot" :class="{ dirty }" aria-hidden="true" />

      {{
        saving
          ? "Saving article..."
          : dirty
            ? "Unsaved changes"
            : "No unsaved changes"
      }}
    </div>

    <div class="editor-action-buttons">
      <BaseButton
        :variant="status && status !== 'draft' ? 'danger' : 'secondary'"
        :loading="saving === 'draft'"
        :disabled="disabled || Boolean(saving)"
        @click="emit('save', 'draft')"
      >
        {{ draftLabel }}
      </BaseButton>

      <BaseButton
        :loading="saving === 'publish'"
        :disabled="disabled || Boolean(saving)"
        @click="emit('save', 'publish')"
      >
        {{ publishLabel }}
      </BaseButton>
    </div>
  </div>
</template>

<style scoped>
.editor-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;

  gap: var(--space-3);
  padding: var(--space-4);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.editor-save-state {
  display: flex;
  align-items: center;
  gap: var(--space-2);

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.save-state-dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;

  background: var(--color-success);
  border-radius: 50%;
}

.save-state-dot.dirty {
  background: var(--color-warning);
}

.editor-action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);

  margin-inline-start: auto;
}

@media (max-width: 640px) {
  .editor-action-buttons {
    width: 100%;
  }

  .editor-action-buttons > button {
    flex: 1;
  }
}
</style>
