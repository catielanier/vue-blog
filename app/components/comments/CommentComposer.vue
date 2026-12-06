<script setup lang="ts">
import BaseButton from "../ui/BaseButton.vue";

import { MAX_COMMENT_LENGTH, validateComment } from "../../utils/comment";

const props = withDefaults(
  defineProps<{
    initialValue?: string;
    editing?: boolean;
    busy?: boolean;
    disabled?: boolean;
  }>(),
  {
    initialValue: "",
    editing: false,
    busy: false,
    disabled: false,
  },
);

const emit = defineEmits<{
  submit: [body: string];
  cancel: [];
}>();

const body = ref(props.initialValue);
const submitted = ref(false);

const inputId = useId();
const helpId = `${inputId}-help`;
const errorId = `${inputId}-error`;

const error = computed(() =>
  submitted.value ? validateComment(body.value) : null,
);

const hasChanges = computed(
  () => !props.editing || body.value.trim() !== props.initialValue.trim(),
);

const characterCount = computed(() => body.value.length);

watch(
  () => props.initialValue,
  (value) => {
    body.value = value;
    submitted.value = false;
  },
);

function submit(): void {
  if (props.busy || props.disabled || !hasChanges.value) {
    return;
  }

  submitted.value = true;

  if (error.value) {
    return;
  }

  emit("submit", body.value.trim());
}

function reset(): void {
  body.value = props.initialValue;
  submitted.value = false;
}

defineExpose({
  reset,
});
</script>

<template>
  <form
    class="comment-composer"
    novalidate
    :aria-busy="busy"
    @submit.prevent="submit"
  >
    <div class="form-field">
      <label :for="inputId" class="sr-only">
        {{ editing ? "Edit your comment" : "Your comment" }}
      </label>

      <textarea
        :id="inputId"
        v-model="body"
        :rows="editing ? 4 : 5"
        :maxlength="MAX_COMMENT_LENGTH"
        :placeholder="
          editing ? 'Edit your comment...' : 'What are your thoughts?'
        "
        :disabled="busy || disabled"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? `${helpId} ${errorId}` : helpId"
        required
      />

      <span v-if="error" :id="errorId" class="form-error">
        {{ error }}
      </span>
    </div>

    <div class="composer-footer">
      <span :id="helpId" class="character-count">
        {{ characterCount.toLocaleString("en-CA") }}
        /
        {{ MAX_COMMENT_LENGTH.toLocaleString("en-CA") }}
      </span>

      <div class="composer-actions">
        <BaseButton
          v-if="editing"
          variant="ghost"
          size="sm"
          :disabled="busy"
          @click="emit('cancel')"
        >
          Cancel
        </BaseButton>

        <BaseButton
          type="submit"
          size="sm"
          :loading="busy"
          :disabled="!body.trim() || !hasChanges || disabled"
        >
          {{
            busy ? "Submitting..." : editing ? "Save changes" : "Post comment"
          }}
        </BaseButton>
      </div>
    </div>
  </form>
</template>

<style scoped>
.comment-composer {
  min-width: 0;
}

.comment-composer .form-field {
  margin-bottom: var(--space-3);
}

.comment-composer textarea {
  min-height: 120px;
  line-height: 1.7;
}

.composer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.character-count {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.composer-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-inline-start: auto;
}
</style>
