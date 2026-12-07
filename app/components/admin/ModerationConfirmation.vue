<script setup lang="ts">
import type { ManagedComment } from "../../types/comment";

import type { ModerationAction } from "../../utils/moderation";

import {
  MAX_MODERATION_REASON_LENGTH,
  getModerationActionLabel,
  validateModerationReason,
} from "../../utils/moderation";

import BaseButton from "../ui/BaseButton.vue";

const props = defineProps<{
  comment: ManagedComment;
  action: ModerationAction;
  busy?: boolean;
}>();

const emit = defineEmits<{
  confirm: [reason: string];
  cancel: [];
}>();

const reason = ref("");
const submitted = ref(false);

const reasonId = useId();

const error = computed(() =>
  submitted.value ? validateModerationReason(reason.value) : null,
);

const description = computed(() => {
  switch (props.action) {
    case "approved":
      return "This comment will be visible to readers if its article is publicly available.";

    case "rejected":
      return "This comment will not be publicly visible. Its author will be able to see the rejection and any reason you provide.";

    case "pending":
      return "This comment will return to the moderation queue and will not be publicly visible until approved again.";

    case "delete":
      return "This comment will be removed from the discussion and moderation queue. This cannot be undone through the Writing Desk.";

    default:
      return "";
  }
});

watch([() => props.comment.id, () => props.action], () => {
  reason.value = "";
  submitted.value = false;
});

function confirm(): void {
  if (props.busy) {
    return;
  }

  submitted.value = true;

  if (error.value) {
    return;
  }

  emit("confirm", reason.value.trim());
}
</script>

<template>
  <section
    class="moderation-confirmation"
    :class="{
      destructive: action === 'delete' || action === 'rejected',
    }"
  >
    <h2>{{ getModerationActionLabel(action) }}?</h2>

    <p>{{ description }}</p>

    <blockquote class="confirmation-comment">
      <strong>
        {{ comment.author?.username ?? "Unknown user" }}
      </strong>

      <p>{{ comment.body }}</p>
    </blockquote>

    <div v-if="action === 'rejected'" class="form-field">
      <label :for="reasonId"> Rejection reason (optional) </label>

      <textarea
        :id="reasonId"
        v-model="reason"
        rows="4"
        :maxlength="MAX_MODERATION_REASON_LENGTH"
        :disabled="busy"
        :aria-invalid="Boolean(error)"
        :aria-describedby="`${reasonId}-help`"
        placeholder="Explain why this comment was not approved..."
      />

      <span
        :id="`${reasonId}-help`"
        :class="error ? 'form-error' : 'form-help'"
      >
        {{
          error ??
          `${reason.length} / ${MAX_MODERATION_REASON_LENGTH} characters`
        }}
      </span>

      <p class="form-help">
        This reason will be visible to the comment's author.
      </p>
    </div>

    <div class="confirmation-actions">
      <BaseButton variant="secondary" :disabled="busy" @click="emit('cancel')">
        Cancel
      </BaseButton>

      <BaseButton
        :variant="
          action === 'delete' || action === 'rejected' ? 'danger' : 'primary'
        "
        :loading="busy"
        @click="confirm"
      >
        {{ getModerationActionLabel(action) }}
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.moderation-confirmation {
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

.moderation-confirmation.destructive {
  border-color: var(--color-danger);
}

.moderation-confirmation h2 {
  margin: 0;
  font-size: 2rem;
}

.moderation-confirmation.destructive h2 {
  color: var(--color-danger);
}

.moderation-confirmation p {
  margin: 0;
}

.confirmation-comment {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  max-height: 240px;
  margin: 0;
  padding: var(--space-4);

  background: var(--color-surface);
  border-inline-start: 3px solid var(--color-pink);

  overflow: auto;

  font-size: var(--font-size-sm);
  line-height: 1.7;

  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.confirmation-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.moderation-confirmation .form-field {
  margin: 0;
}
</style>
