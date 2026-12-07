<script setup lang="ts">
import type { TagSummary } from "../../../types/tag";
import type { TagSort } from "../../../utils/tag-management";

import ManagedTagRow from "../../../components/admin/ManagedTagRow.vue";
import TagNameForm from "../../../components/admin/TagNameForm.vue";
import TagDeleteConfirmation from "../../../components/admin/TagDeleteConfirmation.vue";

import BaseButton from "../../../components/ui/BaseButton.vue";
import BaseAlert from "../../../components/ui/BaseAlert.vue";
import InlinePagination from "../../../components/ui/InlinePagination.vue";
import SiteDivider from "../../../components/layout/SiteDivider.vue";

import { parseTagSearch } from "../../../utils/tag-management";

definePageMeta({
  middleware: "admin",
  layout: "admin",
});

useSeoMeta({
  title: "Tag management | The Writing Desk",
  robots: "noindex, nofollow",
});

const auth = useAuth();
const route = useRoute();

const {
  filters,
  canAccess,
  hasFilters,

  tags,
  pagination,

  loading,
  mutation,
  mutating,

  error,
  mutationError,
  successMessage,

  loadTags,
  updateFilters,

  createTag,
  renameTag,
  deleteTag,
} = useTagManagement();

type PanelMode = "create" | "rename" | "delete";

const panelMode = ref<PanelMode | null>(null);

const selectedTag = shallowRef<TagSummary | null>(null);

const actionPanel = ref<HTMLElement | null>(null);

const search = ref(filters.value.search);

const locked = computed(() => mutating.value || panelMode.value !== null);

const resultSummary = computed(() => {
  const total = pagination.value?.totalItems ?? 0;

  return `${total.toLocaleString("en-CA")} ${total === 1 ? "tag" : "tags"}`;
});

watch(
  () => filters.value.search,
  (value) => {
    search.value = value;
  },
);

async function submitSearch(): Promise<void> {
  if (locked.value) {
    return;
  }

  await updateFilters({
    search: parseTagSearch(search.value),
  });
}

async function changeSort(event: Event): Promise<void> {
  const target = event.target as HTMLSelectElement;

  const sort: TagSort = target.value === "popular" ? "popular" : "name";

  await updateFilters({ sort });
}

async function resetFilters(): Promise<void> {
  search.value = "";

  await updateFilters({
    search: "",
    sort: "name",
    page: 1,
  });
}

function closePanel(): void {
  panelMode.value = null;
  selectedTag.value = null;
}

function cancelPanel(): void {
  if (mutating.value) {
    return;
  }

  closePanel();

  mutationError.value = "";
}

async function openPanel(
  mode: PanelMode,
  tag: TagSummary | null = null,
): Promise<void> {
  if (!canAccess.value || locked.value) {
    return;
  }

  if (mode === "delete" && (!tag || tag.postCount > 0)) {
    return;
  }

  mutationError.value = "";
  successMessage.value = "";

  panelMode.value = mode;
  selectedTag.value = tag;

  await nextTick();

  actionPanel.value?.scrollIntoView({
    block: "center",
  });

  if (mode === "delete") {
    actionPanel.value?.focus();
  }
}

async function submitTagName(name: string): Promise<void> {
  if (!canAccess.value || mutating.value) {
    return;
  }

  let succeeded = false;

  if (panelMode.value === "create") {
    succeeded = await createTag(name);
  } else if (panelMode.value === "rename" && selectedTag.value) {
    succeeded = await renameTag(selectedTag.value.id, name);
  }

  if (succeeded) {
    closePanel();
  }
}

async function confirmDelete(): Promise<void> {
  if (
    panelMode.value !== "delete" ||
    !selectedTag.value ||
    !canAccess.value ||
    mutating.value
  ) {
    return;
  }

  const succeeded = await deleteTag(selectedTag.value);

  if (succeeded) {
    closePanel();
  }
}

watch(
  () => route.fullPath,
  () => {
    closePanel();
  },
);

watch([canAccess, () => auth.status.value], ([allowed, status]) => {
  if (allowed) {
    return;
  }

  closePanel();

  if (status === "anonymous") {
    void navigateTo({
      path: "/login",
      query: {
        redirect: route.fullPath,
      },
    });

    return;
  }

  if (status === "authenticated") {
    void navigateTo("/");
  }
});

onBeforeRouteLeave(() => {
  return !(mutating.value && canAccess.value);
});
</script>

<template>
  <div class="tag-management-page">
    <header class="editor-page-hero">
      <div class="container">
        <NuxtLink to="/admin" class="editor-back-link">
          <span aria-hidden="true">←</span>
          Back to the Writing Desk
        </NuxtLink>

        <p class="eyebrow">Administration</p>

        <h1>Tag management</h1>

        <p class="lede">
          Keep your journal organized and make related articles easier to
          discover.
        </p>
      </div>
    </header>

    <SiteDivider />

    <section class="section surface tags-section">
      <div class="container">
        <div v-if="canAccess" class="tag-management-content">
          <section class="tag-management-panel">
            <header class="management-heading">
              <div>
                <h2>Tag catalogue</h2>

                <p class="text-muted">
                  Create, rename and manage your article tags.
                </p>
              </div>

              <div class="management-actions">
                <BaseButton
                  size="sm"
                  :disabled="locked"
                  @click="openPanel('create')"
                >
                  <span aria-hidden="true">＋</span>
                  New tag
                </BaseButton>

                <BaseButton
                  variant="secondary"
                  size="sm"
                  :disabled="locked || loading"
                  @click="loadTags"
                >
                  Refresh
                </BaseButton>
              </div>
            </header>

            <div class="tag-filters">
              <form
                class="tag-search"
                role="search"
                @submit.prevent="submitSearch"
              >
                <label for="tag-search" class="sr-only"> Search tags </label>

                <input
                  id="tag-search"
                  v-model="search"
                  type="search"
                  maxlength="80"
                  placeholder="Search tags..."
                  :disabled="locked"
                />

                <BaseButton
                  type="submit"
                  variant="secondary"
                  size="sm"
                  :disabled="locked"
                >
                  Search
                </BaseButton>
              </form>

              <div class="tag-sort">
                <label for="tag-sort"> Sort by </label>

                <select
                  id="tag-sort"
                  :value="filters.sort"
                  :disabled="locked"
                  @change="changeSort"
                >
                  <option value="name">Alphabetical</option>

                  <option value="popular">Most used</option>
                </select>
              </div>
            </div>

            <BaseAlert v-if="successMessage" variant="success">
              {{ successMessage }}
            </BaseAlert>

            <BaseAlert v-if="mutationError" variant="danger">
              {{ mutationError }}
            </BaseAlert>

            <div
              v-if="panelMode"
              ref="actionPanel"
              class="tag-action-panel"
              tabindex="-1"
            >
              <TagNameForm
                v-if="panelMode === 'create' || panelMode === 'rename'"
                :key="selectedTag?.id ?? 'create'"
                :tag="selectedTag"
                :busy="mutation === 'create' || mutation === 'rename'"
                @submit="submitTagName"
                @cancel="cancelPanel"
              />

              <TagDeleteConfirmation
                v-else-if="panelMode === 'delete' && selectedTag"
                :tag="selectedTag"
                :busy="mutation === 'delete'"
                @confirm="confirmDelete"
                @cancel="cancelPanel"
              />
            </div>

            <div v-if="loading" class="tag-management-state" role="status">
              Loading tags...
            </div>

            <div v-else-if="error" class="tag-management-state">
              <BaseAlert variant="danger">
                {{ error }}
              </BaseAlert>

              <BaseButton
                variant="secondary"
                size="sm"
                :disabled="locked"
                @click="loadTags"
              >
                Try again
              </BaseButton>
            </div>

            <template v-else>
              <div class="results-bar">
                <span aria-live="polite">
                  {{ resultSummary }}
                </span>

                <BaseButton
                  v-if="hasFilters"
                  variant="ghost"
                  size="sm"
                  :disabled="locked"
                  @click="resetFilters"
                >
                  Clear filters
                </BaseButton>
              </div>

              <div v-if="!tags.length" class="empty-tags">
                <h3>
                  {{
                    filters.search
                      ? "No matching tags"
                      : "Your tag catalogue is empty"
                  }}
                </h3>

                <p class="text-muted">
                  {{
                    filters.search
                      ? "Try another search or clear your filters."
                      : "Create your first tag to organize your articles."
                  }}
                </p>

                <BaseButton
                  v-if="!filters.search"
                  size="sm"
                  :disabled="locked"
                  @click="openPanel('create')"
                >
                  Create a tag
                </BaseButton>
              </div>

              <div v-else class="managed-tag-list">
                <ManagedTagRow
                  v-for="tag in tags"
                  :key="tag.id"
                  :tag="tag"
                  :disabled="locked"
                  @rename="openPanel('rename', $event)"
                  @remove="openPanel('delete', $event)"
                />
              </div>

              <InlinePagination
                v-if="pagination"
                :pagination="pagination"
                :busy="locked || loading"
                label="Tag catalogue pagination"
                @change="updateFilters({ page: $event })"
              />
            </template>
          </section>

          <BaseAlert variant="info">
            Article counts include active drafts, scheduled articles and
            published articles. Tags with existing article references cannot be
            deleted.
          </BaseAlert>
        </div>

        <BaseAlert v-else variant="warning">
          Administrator access is required to manage tags.
        </BaseAlert>
      </div>
    </section>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.tags-section {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.tag-management-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  max-width: 1100px;
  margin-inline: auto;
}

.tag-management-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  min-width: 0;
  padding: clamp(1rem, 3vw, 2rem);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.management-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
}

.management-heading h2 {
  margin-bottom: var(--space-2);
}

.management-heading p {
  margin: 0;
  font-size: var(--font-size-sm);
}

.management-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.tag-filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);

  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.tag-search {
  display: flex;
  align-items: stretch;
  gap: var(--space-2);

  flex: 1;
  min-width: 0;
}

.tag-search input {
  flex: 1;
  min-width: 0;
}

.tag-sort {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.tag-sort label {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  white-space: nowrap;
}

.tag-sort select {
  font-size: var(--font-size-sm);
}

.results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);

  min-height: 36px;

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.managed-tag-list {
  display: flex;
  flex-direction: column;
}

.managed-tag-list > :deep(* + *) {
  border-top: 1px solid var(--color-border);
}

.tag-action-panel {
  scroll-margin-top: 120px;
}

.tag-management-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);

  padding: var(--space-8) 0;

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.empty-tags {
  padding: var(--space-10) var(--space-4);

  background: var(--color-cream);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);

  text-align: center;
}

.empty-tags h3 {
  font-size: 1.75rem;
  margin-bottom: var(--space-3);
}

.empty-tags button {
  margin-top: var(--space-3);
}

@media (max-width: 640px) {
  .tag-filters {
    flex-direction: column;
    align-items: stretch;
  }

  .tag-sort select {
    flex: 1;
  }
}
</style>
