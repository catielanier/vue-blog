<script setup lang="ts">
import type { ManagedStatusFilter } from "../../utils/writing-desk";

import { parsePublicationStatus } from "../../utils/writing-desk";

const route = useRoute();
const auth = useAuth();

const { isAuthenticated, isAuthor, isAdmin } = auth;

const activeStatus = computed(() => parsePublicationStatus(route.query.status));

const articlesActive = computed(
  () => route.path === "/admin" || route.path.startsWith("/admin/posts/"),
);

const commentsActive = computed(
  () =>
    route.path === "/admin/comments" ||
    route.path.startsWith("/admin/comments/"),
);

const tagsActive = computed(
  () => route.path === "/admin/tags" || route.path.startsWith("/admin/tags/"),
);

const articleFilters: {
  label: string;
  status: ManagedStatusFilter;
}[] = [
  {
    label: "All articles",
    status: "all",
  },
  {
    label: "Published",
    status: "published",
  },
  {
    label: "Drafts",
    status: "draft",
  },
  {
    label: "Scheduled",
    status: "scheduled",
  },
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
      <div class="desk-nav-primary">
        <div class="desk-nav-links">
          <NuxtLink
            to="/admin"
            class="desk-nav-link"
            :class="{ active: articlesActive }"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"
              />
              <path d="M14 2v6h6" />
              <path d="M8 13h8M8 17h6" />
            </svg>

            Articles
          </NuxtLink>

          <NuxtLink
            v-if="isAdmin"
            to="/admin/comments"
            class="desk-nav-link"
            :class="{ active: commentsActive }"
            :aria-current="commentsActive ? 'page' : undefined"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z" />
              <path d="M9 10h6M9 14h4" />
            </svg>

            Comments
          </NuxtLink>

          <NuxtLink
            v-if="isAdmin"
            to="/admin/tags"
            class="desk-nav-link"
            :class="{ active: tagsActive }"
            :aria-current="tagsActive ? 'page' : undefined"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M20 13.5 13.5 20a2 2 0 0 1-2.8 0L3 12.3V3h9.3L20 10.7a2 2 0 0 1 0 2.8Z"
              />
              <circle cx="7.5" cy="7.5" r="1" />
            </svg>

            Tags
          </NuxtLink>
        </div>

        <NuxtLink to="/admin/posts/new" class="desk-new-link">
          <span aria-hidden="true">＋</span>
          New article
        </NuxtLink>
      </div>

      <div v-if="articlesActive" class="desk-nav-secondary">
        <NuxtLink
          v-for="section in articleFilters"
          :key="section.status"
          :to="destination(section.status)"
          class="desk-filter-link"
          :class="{
            active: isActive(section.status),
          }"
          :aria-current="isActive(section.status) ? 'page' : undefined"
        >
          {{ section.label }}
        </NuxtLink>
      </div>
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
  flex-direction: column;
}

.desk-nav-primary {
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

.desk-nav-link svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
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

.desk-nav-secondary {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);

  padding-block: var(--space-2);

  border-top: 1px solid var(--color-border);
}

.desk-filter-link {
  padding: var(--space-2) var(--space-3);

  color: var(--color-primary);

  border-radius: var(--radius-sm);

  font-size: var(--font-size-xs);
  font-weight: 500;
  text-decoration: none;
}

.desk-filter-link:hover {
  background: var(--color-blush);
}

.desk-filter-link.active {
  background: var(--color-blush);
  text-decoration: underline;
  text-underline-offset: 4px;
}

@media (max-width: 640px) {
  .desk-new-link {
    width: 100%;
  }

  .desk-nav-link {
    padding-inline: var(--space-3);
  }

  .desk-nav-secondary {
    gap: var(--space-1);
  }
}
</style>
