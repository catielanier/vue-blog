<script setup lang="ts">
import { getAccountInitial } from "../../utils/account";

defineProps<{
  username: string;
}>();
</script>

<template>
  <div class="comment-avatar" aria-hidden="true">
    {{ getAccountInitial(username) }}
  </div>
</template>

<style scoped>
.comment-avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;

  width: 44px;
  height: 44px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  background: var(--color-blush);
  color: var(--color-primary);

  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1;
}
</style>
