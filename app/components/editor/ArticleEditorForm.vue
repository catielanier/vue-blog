<script setup lang="ts">
import type {
  ArticleEditorState,
  ArticleEditorErrors,
} from "../../types/editor";

import type { ManagedPostDetail } from "../../types/post";

import MarkdownEditor from "./MarkdownEditor.vue";
import ArticleDetails from "./ArticleDetails.vue";
import PublicationSettings from "./PublicationSettings.vue";

import BaseAlert from "../ui/BaseAlert.vue";

import { MAX_TITLE_LENGTH } from "../../utils/article-editor";

defineProps<{
  disabled?: boolean;
  errors: ArticleEditorErrors;
  article?: ManagedPostDetail | null;
}>();

const emit = defineEmits<{
  busy: [value: boolean];
}>();

const model = defineModel<ArticleEditorState>({
  required: true,
});
</script>

<template>
  <div class="article-form">
    <div class="title-panel">
      <div class="form-field">
        <label for="article-title"> Article title </label>

        <input
          id="article-title"
          v-model="model.title"
          type="text"
          :maxlength="MAX_TITLE_LENGTH"
          placeholder="Give your article a title..."
          autocomplete="off"
          :disabled="disabled"
          :aria-invalid="Boolean(errors.title)"
          aria-describedby="article-title-help"
        />

        <span
          id="article-title-help"
          :class="errors.title ? 'form-error' : 'title-count'"
        >
          {{
            errors.title ??
            `${model.title.length} / ${MAX_TITLE_LENGTH} characters`
          }}
        </span>
      </div>
    </div>

    <BaseAlert v-if="errors.body" variant="danger">
      {{ errors.body }}
    </BaseAlert>

    <MarkdownEditor v-model="model.body" :disabled="disabled" />

    <div class="article-settings-grid">
      <ArticleDetails
        v-model="model"
        :errors="errors"
        :disabled="disabled"
        @busy="emit('busy', $event)"
      />

      <PublicationSettings
        v-model="model"
        :errors="errors"
        :disabled="disabled"
        :article="article"
      />
    </div>
  </div>
</template>

<style scoped>
.article-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  min-width: 0;
}

.title-panel {
  padding: var(--space-5);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.title-panel .form-field {
  margin: 0;
}

.title-panel input {
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 500;
  line-height: 1.3;
}

.title-count {
  display: block;

  margin-top: var(--space-2);

  color: var(--color-text-muted);
  font-size: var(--font-size-xs);

  text-align: right;
  font-variant-numeric: tabular-nums;
}

.article-settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  align-items: stretch;
  gap: var(--space-6);
}

@media (max-width: 900px) {
  .article-settings-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
