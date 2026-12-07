<script setup lang="ts">
import {
  validateHeaderImage,
  MAX_IMAGE_URL_LENGTH,
} from "../../utils/article-editor";

import BaseButton from "../ui/BaseButton.vue";

defineProps<{
  disabled?: boolean;
  error?: string;
}>();

const model = defineModel<string>({
  required: true,
});

const imageFailed = ref(false);

const previewUrl = computed(() => {
  const value = model.value.trim();

  return value && !validateHeaderImage(value) ? value : null;
});

watch(previewUrl, () => {
  imageFailed.value = false;
});
</script>

<template>
  <div class="header-image-settings">
    <div class="form-field">
      <label for="editor-header-image"> Header image URL </label>

      <input
        id="editor-header-image"
        v-model="model"
        type="url"
        :maxlength="MAX_IMAGE_URL_LENGTH"
        placeholder="https://..."
        :disabled="disabled"
        :aria-invalid="Boolean(error)"
        aria-describedby="header-image-help"
      />

      <span id="header-image-help" :class="error ? 'form-error' : 'form-help'">
        {{ error ?? "Optional. Use an externally hosted image." }}
      </span>
    </div>

    <div v-if="previewUrl" class="image-preview">
      <img
        v-if="!imageFailed"
        :src="previewUrl"
        alt="Article header preview"
        referrerpolicy="no-referrer"
        @error="imageFailed = true"
      />

      <p v-else class="form-help">
        This image could not be loaded. Check its URL or hosting permissions.
      </p>
    </div>

    <BaseButton
      v-if="model"
      variant="ghost"
      size="sm"
      :disabled="disabled"
      @click="model = ''"
    >
      Remove header image
    </BaseButton>
  </div>
</template>

<style scoped>
.header-image-settings {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-3);
}

.header-image-settings .form-field {
  margin: 0;
}

.image-preview {
  display: grid;
  place-items: center;

  min-height: 100px;
  padding: var(--space-3);

  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.image-preview img {
  display: block;
  width: 100%;
  max-height: 220px;
  object-fit: contain;
}

.image-preview p {
  margin: 0;
  text-align: center;
}
</style>
