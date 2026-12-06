<script setup lang="ts">
import type { PostSort } from "../../types/post";
import BaseButton from "../ui/BaseButton.vue";

const props = defineProps<{
  search: string;
  sort: PostSort;
}>();

const emit = defineEmits<{
  search: [value: string];
  sort: [value: PostSort];
}>();

const searchInput = ref(props.search);

watch(
  () => props.search,
  (value) => {
    searchInput.value = value;
  },
);

function submitSearch(): void {
  emit("search", searchInput.value.trim());
}

function clearSearch(): void {
  searchInput.value = "";
  emit("search", "");
}

function changeSort(event: Event): void {
  const target = event.target as HTMLSelectElement;

  emit("sort", target.value as PostSort);
}
</script>

<template>
  <div class="article-filters">
    <form class="search-form" role="search" @submit.prevent="submitSearch">
      <label for="article-search" class="sr-only"> Search articles </label>

      <div class="search-input">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          aria-hidden="true"
          class="search-icon"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>

        <input
          id="article-search"
          v-model="searchInput"
          type="search"
          maxlength="100"
          placeholder="Search articles..."
        />

        <button
          v-if="searchInput || search"
          type="button"
          class="clear-search"
          aria-label="Clear search"
          @click="clearSearch"
        >
          ×
        </button>
      </div>

      <BaseButton type="submit"> Search </BaseButton>
    </form>

    <div class="sort-control">
      <label for="article-sort"> Sort by </label>

      <select id="article-sort" :value="sort" @change="changeSort">
        <option value="newest">Newest first</option>

        <option value="oldest">Oldest first</option>

        <option value="popular">Most popular</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.article-filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
}

.search-form {
  display: flex;
  flex: 1;
  gap: var(--space-2);
  max-width: 680px;
  min-width: 0;
}

.search-input {
  position: relative;
  flex: 1;
  min-width: 0;
}

.search-input input {
  height: 100%;
  padding-inline-start: 2.75rem;
  padding-inline-end: 2.75rem;
}

.search-input input::-webkit-search-cancel-button {
  appearance: none;
}

.search-icon {
  position: absolute;
  top: 50%;
  left: var(--space-4);
  width: 18px;
  height: 18px;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  pointer-events: none;
}

.clear-search {
  position: absolute;
  right: var(--space-2);
  top: 50%;
  transform: translateY(-50%);

  display: grid;
  place-items: center;

  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);

  background: transparent;
  color: var(--color-primary);
  font-size: 1.5rem;
  line-height: 1;
}

.clear-search:hover {
  background: var(--color-blush);
}

.sort-control {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.sort-control label {
  flex-shrink: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.sort-control select {
  min-width: 170px;
}

@media (max-width: 768px) {
  .article-filters {
    flex-direction: column;
    align-items: stretch;
  }

  .search-form {
    max-width: none;
  }

  .sort-control select {
    flex: 1;
    min-width: 0;
  }
}
</style>
