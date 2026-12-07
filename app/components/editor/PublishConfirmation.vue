<script setup lang="ts">
import type { PublicationTiming } from "../../types/editor";

import BaseButton from "../ui/BaseButton.vue";

import { parseLocalDateTime } from "../../utils/article-editor";

const props = defineProps<{
  title: string;
  publicationTiming: PublicationTiming;
  scheduledAt: string;
  busy?: boolean;
}>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const publicationDate = computed(() => {
  const date = parseLocalDateTime(props.scheduledAt);

  return date
    ? new Intl.DateTimeFormat("en-CA", {
        dateStyle: "full",
        timeStyle: "short",
      }).format(date)
    : "";
});
</script>

<template>
  <section
    class="publish-confirmation"
    aria-labelledby="publish-confirmation-title"
  >
    <h2 id="publish-confirmation-title">
      {{
        publicationTiming === "scheduled"
          ? "Schedule this article?"
          : "Ready to publish?"
      }}
    </h2>

    <p class="confirmation-article-title">
      {{ title }}
    </p>

    <p v-if="publicationTiming === 'scheduled'">
      This article will become publicly available on {{ publicationDate }}.
    </p>

    <p v-else>This article will become publicly available immediately.</p>

    <div class="confirmation-buttons">
      <BaseButton variant="secondary" :disabled="busy" @click="emit('cancel')">
        Keep editing
      </BaseButton>

      <BaseButton :loading="busy" @click="emit('confirm')">
        {{
          publicationTiming === "scheduled"
            ? "Confirm schedule"
            : "Confirm publication"
        }}
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.publish-confirmation {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  padding: var(--space-6);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-md);
}

.publish-confirmation h2 {
  font-size: 2rem;
  margin: 0;
}

.publish-confirmation p {
  margin: 0;
}

.confirmation-article-title {
  font-weight: 600;
  overflow-wrap: anywhere;
}

.confirmation-buttons {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-3);

  margin-top: var(--space-3);
}
</style>
