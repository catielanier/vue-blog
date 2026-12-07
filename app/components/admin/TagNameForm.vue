<script setup lang="ts">
import type { TagSummary } from "../../types/tag";

import BaseButton from "../ui/BaseButton.vue";

import {
  MAX_TAG_NAME_LENGTH,
  validateTagName,
} from "../../utils/article-editor";

import { normalizeTagDisplayName } from "../../utils/tag-management";

const props = defineProps<{
  tag?: TagSummary | null;
  busy?: boolean;
}>();

const emit = defineEmits<{
  submit: [name: string];
  cancel: [];
}>();

const name = ref(props.tag?.name ?? "");
const submitted = ref(false);

const nameId = useId();

const input = ref<HTMLInputElement | null>(null);

const renaming = computed(() => Boolean(props.tag));

const normalizedName = computed(() => normalizeTagDisplayName(name.value));

const unchanged = computed(
  () => renaming.value && normalizedName.value === props.tag?.name,
);

const error = computed(() =>
  submitted.value ? validateTagName(name.value) : null,
);

function submit(): void {
  if (props.busy || unchanged.value) {
    return;
  }

  submitted.value = true;

  if (error.value) {
    input.value?.focus();
    return;
  }

  emit("submit", normalizedName.value);
}

onMounted(() => {
  input.value?.focus();
});
</script>

<template>
  <section class="tag-name-panel">
    <h2>
      {{ renaming ? "Rename tag" : "Create tag" }}
    </h2>

    <p v-if="renaming">
      Update the name of this tag without changing its existing URL or article
      associations.
    </p>

    <p v-else>Create a reusable tag for organizing your articles.</p>

    <form class="tag-name-form" @submit.prevent="submit">
      <div class="form-field">
        <label :for="nameId"> Tag name </label>

        <input
          :id="nameId"
          ref="input"
          v-model="name"
          type="text"
          :maxlength="MAX_TAG_NAME_LENGTH"
          :disabled="busy"
          :aria-invalid="Boolean(error)"
          :aria-describedby="`${nameId}-help`"
          placeholder="Enter a tag name..."
          autocomplete="off"
        />

        <span
          :id="`${nameId}-help`"
          :class="error ? 'form-error' : 'form-help'"
        >
          {{ error ?? `${name.length} / ${MAX_TAG_NAME_LENGTH} characters` }}
        </span>
      </div>

      <div v-if="tag" class="existing-slug">
        <span>Existing URL</span>

        <code>{{ `/tag/${tag.slug}` }}</code>
      </div>

      <div class="tag-form-actions">
        <BaseButton
          variant="secondary"
          :disabled="busy"
          @click="emit('cancel')"
        >
          Cancel
        </BaseButton>

        <BaseButton type="submit" :loading="busy" :disabled="unchanged">
          {{ renaming ? "Save name" : "Create tag" }}
        </BaseButton>
      </div>
    </form>
  </section>
</template>

<style scoped>
.tag-name-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  padding: var(--space-6);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-md);
}

.tag-name-panel h2 {
  margin: 0;
  font-size: 2rem;
}

.tag-name-panel p {
  margin: 0;
  font-size: var(--font-size-sm);
}

.tag-name-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.tag-name-form .form-field {
  margin: 0;
}

.existing-slug {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  padding: var(--space-3);

  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  color: var(--color-text-muted);
  font-size: var(--font-size-xs);

  overflow-wrap: anywhere;
}

.existing-slug code {
  color: var(--color-primary);
  font-family: var(--font-mono);
}

.tag-form-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>
