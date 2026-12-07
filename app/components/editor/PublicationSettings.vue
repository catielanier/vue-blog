<script setup lang="ts">
import type {
  ArticleEditorState,
  ArticleEditorErrors,
} from "../../types/editor";

import type { ManagedPostDetail } from "../../types/post";

import { articlePath } from "../../utils/article-route";

import SettingsPanel from "../account/SettingsPanel.vue";
import BaseAlert from "../ui/BaseAlert.vue";

import {
  parseLocalDateTime,
  toLocalDateTime,
} from "../../utils/article-editor";

const props = defineProps<{
  disabled?: boolean;
  errors: ArticleEditorErrors;
  article?: ManagedPostDetail | null;
}>();

const immediateLabel = computed(() =>
  props.article?.status === "published"
    ? "Keep published"
    : "Publish immediately",
);

const immediateDescription = computed(() =>
  props.article?.status === "published"
    ? "Keep the article publicly available without changing its original publication date."
    : "Make the article available as soon as it is published.",
);

const model = defineModel<ArticleEditorState>({
  required: true,
});

const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const minimumDate = computed(() => toLocalDateTime(new Date()));

const scheduledDescription = computed(() => {
  const date = parseLocalDateTime(model.value.scheduledAt);

  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
});

watch(
  () => model.value.publicationTiming,
  (timing) => {
    if (timing === "scheduled" && !model.value.scheduledAt) {
      const suggestedDate = new Date(Date.now() + 60 * 60 * 1000);

      model.value.scheduledAt = toLocalDateTime(suggestedDate);
    }
  },
);
</script>

<template>
  <SettingsPanel
    title="Publication settings"
    description="Decide when your article becomes available."
  >
    <div class="publication-settings">
      <fieldset class="publication-timing">
        <legend>Publication timing</legend>

        <label class="radio-option">
          <input
            v-model="model.publicationTiming"
            type="radio"
            value="immediate"
            :disabled="disabled"
          />

          <span>
            <strong>Publish immediately</strong>

            <small>
              Make the article available as soon as it is published.
            </small>
          </span>
        </label>

        <label class="radio-option">
          <input
            v-model="model.publicationTiming"
            type="radio"
            value="scheduled"
            :disabled="disabled"
          />

          <span>
            <strong>{{ immediateLabel }}</strong>

            <small>
              {{ immediateDescription }}
            </small>
          </span>
        </label>
      </fieldset>

      <div
        v-if="model.publicationTiming === 'scheduled'"
        class="schedule-panel"
      >
        <div class="form-field">
          <label for="article-schedule"> Publication date and time </label>

          <input
            id="article-schedule"
            v-model="model.scheduledAt"
            type="datetime-local"
            :min="minimumDate"
            :disabled="disabled"
            :aria-invalid="Boolean(errors.scheduledAt)"
            aria-describedby="schedule-help"
          />

          <span
            id="schedule-help"
            :class="errors.scheduledAt ? 'form-error' : 'form-help'"
          >
            {{ errors.scheduledAt ?? `Timezone: ${timezone}` }}
          </span>
        </div>

        <BaseAlert v-if="scheduledDescription" variant="info">
          Selected publication time:
          {{ scheduledDescription }}
        </BaseAlert>
      </div>

      <div class="settings-divider" />

      <div class="comment-settings">
        <h3>Discussion</h3>

        <label class="checkbox-field">
          <input
            v-model="model.commentsEnabled"
            type="checkbox"
            :disabled="disabled"
          />

          Allow comments
        </label>

        <p class="form-help">
          Readers can participate in the discussion when comments are enabled.
        </p>
      </div>

      <div class="settings-divider" />

      <div class="slug-information">
        <h3>Article URL</h3>

        <template v-if="article">
          <code class="article-slug">
            {{ articlePath(article.slug) }}
          </code>

          <p class="form-help">
            This URL remains unchanged when you edit the article title.
          </p>
        </template>

        <template v-else>
          <p class="form-help">
            A unique URL will be generated from the article title when it is
            first saved.
          </p>
        </template>
      </div>
    </div>
  </SettingsPanel>
</template>

<style scoped>
.publication-settings {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.publication-timing {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  min-width: 0;
  padding: 0;
  margin: 0;

  border: 0;
}

.publication-timing legend {
  padding: 0;
  margin-bottom: var(--space-4);

  font-size: var(--font-size-sm);
  font-weight: 600;
}

.radio-option {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);

  padding: var(--space-4);

  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  cursor: pointer;
}

.radio-option:has(input:checked) {
  border-color: var(--color-primary);
  background: var(--color-blush);
}

.radio-option input {
  width: 16px;
  height: 16px;

  flex-shrink: 0;

  margin-top: 3px;
  accent-color: var(--color-primary);
}

.radio-option span {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.radio-option strong {
  font-size: var(--font-size-sm);
}

.radio-option small {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  font-weight: 400;
}

.schedule-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.schedule-panel .form-field {
  margin: 0;
}

.settings-divider {
  height: 1px;
  background: var(--color-border);
}

.comment-settings,
.slug-information {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.comment-settings h3,
.slug-information h3 {
  font-size: 1.5rem;
  margin: 0;
}

.article-slug {
  display: block;

  padding: var(--space-3);

  background: var(--color-blush);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  font-family: var(--font-mono);
  font-size: var(--font-size-xs);

  overflow-wrap: anywhere;
}

.form-help {
  margin: 0;
}
</style>
