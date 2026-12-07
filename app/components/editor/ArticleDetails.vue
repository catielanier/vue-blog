<script setup lang="ts">
import type {
  ArticleEditorState,
  ArticleEditorErrors,
} from "../../types/editor";

import SettingsPanel from "../account/SettingsPanel.vue";
import HeaderImageSettings from "./HeaderImageSettings.vue";
import TagPicker from "./TagPicker.vue";

import { MAX_EXCERPT_LENGTH } from "../../utils/article-editor";

const auth = useAuth();
const { isAdmin } = auth;

defineProps<{
  disabled?: boolean;
  errors: ArticleEditorErrors;
}>();

const emit = defineEmits<{
  busy: [value: boolean];
}>();

const model = defineModel<ArticleEditorState>({
  required: true,
});
</script>

<template>
  <SettingsPanel
    title="Article details"
    description="Choose how this article appears in the journal."
  >
    <div class="article-details">
      <HeaderImageSettings
        v-model="model.headerImage"
        :disabled="disabled"
        :error="errors.headerImage"
      />

      <div class="details-divider" />

      <div class="excerpt-settings">
        <h3>Excerpt</h3>

        <label class="checkbox-field">
          <input
            type="checkbox"
            :checked="model.excerptMode === 'auto'"
            :disabled="disabled"
            @change="
              model.excerptMode =
                model.excerptMode === 'auto' ? 'manual' : 'auto'
            "
          />

          Generate automatically
        </label>

        <p v-if="model.excerptMode === 'auto'" class="form-help">
          The excerpt will be generated from your article's content when you
          save it.
        </p>

        <div v-else class="form-field">
          <label for="article-excerpt"> Custom excerpt </label>

          <textarea
            id="article-excerpt"
            v-model="model.excerpt"
            rows="4"
            :maxlength="MAX_EXCERPT_LENGTH"
            :disabled="disabled"
            :aria-invalid="Boolean(errors.excerpt)"
            aria-describedby="excerpt-help"
            placeholder="Write a short introduction..."
          />

          <span
            id="excerpt-help"
            :class="errors.excerpt ? 'form-error' : 'form-help'"
          >
            {{
              errors.excerpt ??
              `${model.excerpt.length} / ${MAX_EXCERPT_LENGTH} characters`
            }}
          </span>
        </div>
      </div>

      <div class="details-divider" />

      <div class="tag-settings">
        <div class="tag-settings-heading">
          <h3>Tags</h3>

          <NuxtLink v-if="isAdmin" to="/admin/tags" class="manage-tags-link">
            Manage tags
          </NuxtLink>
        </div>

        <TagPicker
          v-model="model.tags"
          :disabled="disabled"
          :error="errors.tags"
          @busy="emit('busy', $event)"
        />
      </div>
    </div>
  </SettingsPanel>
</template>

<style scoped>
.article-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.article-details h3 {
  font-size: 1.5rem;
  margin-bottom: var(--space-3);
}

.excerpt-settings {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.excerpt-settings h3 {
  margin: 0;
}

.excerpt-settings .form-field,
.excerpt-settings .form-help {
  margin: 0;
}

.details-divider {
  height: 1px;
  background: var(--color-border);
}

.tag-settings-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.manage-tags-link {
  color: var(--color-link);
  font-size: var(--font-size-xs);
  font-weight: 500;
}
</style>
