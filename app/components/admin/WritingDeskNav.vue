<script setup lang="ts">
import type { ManagedStatusFilter } from "../../utils/writing-desk";
import { parsePublicationStatus } from "../../utils/writing-desk";

const route = useRoute();
const auth = useAuth();

const { isAuthenticated, isAuthor } = auth;

const activeStatus = computed(() => parsePublicationStatus(route.query.status));

const sections: {
  label: string;
  status: ManagedStatusFilter;
}[] = [
  { label: "All articles", status: "all" },
  { label: "Published", status: "published" },
  { label: "Drafts", status: "draft" },
  { label: "Scheduled", status: "scheduled" },
];

function destination(status: ManagedStatusFilter) {
  return {
    path: "/admin",
    query: status === "all" ? {} : { status },
  };
}

function isActive(status: ManagedStatusFilter): boolean {
  return route.path === "/admin" && activeStatus.value === status;
}
</script>

<template>
  <nav
    v-if="isAuthenticated && isAuthor"
    class="writing-desk-nav"
    aria-label="Writing Desk navigation"
  >
    <div class="container desk-nav-inner">
      <div class="desk-nav-links">
        <NuxtLink
          v-for="section in sections"
          :key="section.status"
          :to="destination(section.status)"
          class="desk-nav-link"
          :class="{ active: isActive(section.status) }"
          :aria-current="isActive(section.status) ? 'page' : undefined"
        >
          {{ section.label }}
        </NuxtLink>
      </div>

      <NuxtLink to="/admin/posts/new" class="desk-new-link">
        <span aria-hidden="true">＋</span>
        New article
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.writing-desk-nav {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.desk-nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding-block: var(--space-3);
}

.desk-nav-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.desk-nav-link,
.desk-new-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.desk-nav-link {
  color: var(--color-primary);
  border: 1px solid transparent;
}

.desk-nav-link:hover,
.desk-nav-link.active {
  background: var(--color-blush);
  border-color: var(--color-border);
}

.desk-new-link {
  background: var(--color-primary);
  color: var(--color-primary-text);
}

.desk-new-link:hover {
  background: var(--color-primary-hover);
  color: var(--color-primary-text);
}

@media (max-width: 640px) {
  .desk-new-link {
    width: 100%;
  }

  .desk-nav-link {
    padding-inline: var(--space-3);
  }
}
</style>
