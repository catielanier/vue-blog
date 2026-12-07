<script setup lang="ts">
import type { ArticleSaveAction, PublicationTiming } from "../../types/editor";

import BaseButton from "../ui/BaseButton.vue";

defineProps<{
  dirty: boolean;
  publicationTiming: PublicationTiming;
  saving?: ArticleSaveAction | null;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  save: [action: ArticleSaveAction];
}>();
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
        variant="secondary"
        :loading="saving === 'draft'"
        :disabled="disabled || Boolean(saving)"
        @click="emit('save', 'draft')"
      >
        Save draft
      </BaseButton>

      <BaseButton
        :loading="saving === 'publish'"
        :disabled="disabled || Boolean(saving)"
        @click="emit('save', 'publish')"
      >
        {{
          publicationTiming === "scheduled"
            ? "Schedule article"
            : "Publish article"
        }}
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
