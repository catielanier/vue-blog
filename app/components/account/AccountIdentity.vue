<script setup lang="ts">
import type { CurrentUser } from "../../types/user";

import { formatDate } from "../../utils/date";

import { formatRole, getAccountInitial } from "../../utils/account";

defineProps<{
  user: CurrentUser;
}>();
</script>

<template>
  <div class="account-identity">
    <div class="avatar" aria-hidden="true">
      {{ getAccountInitial(user.username) }}
    </div>

    <div class="identity-details">
      <h2>{{ user.username }}</h2>

      <div class="identity-meta">
        <span class="role">
          {{ formatRole(user.role) }}
        </span>

        <span class="member-since">
          Member since {{ formatDate(user.joinDate) }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.account-identity {
  display: flex;
  align-items: center;
  gap: var(--space-5);

  padding: var(--space-6);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;

  width: 76px;
  height: 76px;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  background: var(--color-blush);
  color: var(--color-primary);

  font-family: var(--font-heading);
  font-size: 2.5rem;
  font-weight: 600;
  line-height: 1;
}

.identity-details {
  min-width: 0;
}

.identity-details h2 {
  margin-bottom: var(--space-2);
  font-size: 2rem;
  overflow-wrap: anywhere;
}

.identity-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
}

.role {
  display: inline-flex;
  align-items: center;

  padding: var(--space-1) var(--space-3);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  background: var(--color-blush);
  color: var(--color-primary);

  font-size: var(--font-size-xs);
  font-weight: 500;
}

.member-since {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

@media (max-width: 480px) {
  .account-identity {
    padding: var(--space-4);
    gap: var(--space-4);
  }

  .avatar {
    width: 56px;
    height: 56px;
    font-size: 2rem;
  }

  .identity-details h2 {
    font-size: 1.75rem;
  }
}
</style>
