<script setup lang="ts">
import type { Tag, TagSummary } from "../../types/tag";

import type { Pagination } from "../../types/api";

import BaseButton from "../ui/BaseButton.vue";
import BaseAlert from "../ui/BaseAlert.vue";
import InlinePagination from "../ui/InlinePagination.vue";

import {
  MAX_ARTICLE_TAGS,
  MAX_TAG_NAME_LENGTH,
  validateTagName,
} from "../../utils/article-editor";

import { normalizeApiError } from "../../utils/api-error";

const props = defineProps<{
  disabled?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  busy: [value: boolean];
}>();

const model = defineModel<Tag[]>({
  required: true,
});

const tagsApi = useManagedTags();
const auth = useAuth();

const search = ref("");
const searchQuery = ref("");
const page = ref(1);

const availableTags = ref<TagSummary[]>([]);
const pagination = ref<Pagination | null>(null);

const loading = ref(false);
const creating = ref(false);

watch(creating, (value) => emit("busy", value), { flush: "sync" });

const loadError = ref("");
const createError = ref("");

const newTagName = ref("");

const searchId = useId();
const createId = useId();

let controller: AbortController | null = null;
let generation = 0;
let disposed = false;

const selectedIds = computed(() => new Set(model.value.map((tag) => tag.id)));

const atLimit = computed(() => model.value.length >= MAX_ARTICLE_TAGS);

function getTagErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);

  if (normalized.statusCode === 409) {
    return "A tag with that name already exists. Search for the existing tag.";
  }

  return normalized.details[0]?.message ?? normalized.message;
}

function selectTag(tag: Tag): void {
  if (
    props.disabled ||
    creating.value ||
    atLimit.value ||
    selectedIds.value.has(tag.id)
  ) {
    return;
  }

  model.value = [
    ...model.value,
    {
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
    },
  ];
}

function removeTag(id: string): void {
  if (props.disabled || creating.value) {
    return;
  }

  model.value = model.value.filter((tag) => tag.id !== id);
}

async function loadTags(): Promise<void> {
  if (disposed || !auth.isAuthenticated.value || !auth.isAuthor.value) {
    return;
  }

  controller?.abort();

  const requestController = new AbortController();

  controller = requestController;

  const requestGeneration = ++generation;

  loading.value = true;
  loadError.value = "";

  try {
    const result = await tagsApi.list(
      {
        page: page.value,
        perPage: 10,
        sort: "name",
        search: searchQuery.value || undefined,
      },
      requestController.signal,
    );

    if (disposed || requestGeneration !== generation) {
      return;
    }

    const lastPage = Math.max(1, result.pagination.totalPages);

    if (page.value > lastPage) {
      page.value = lastPage;
      await loadTags();
      return;
    }

    availableTags.value = result.data;
    pagination.value = result.pagination;
  } catch (error) {
    if (
      !requestController.signal.aborted &&
      requestGeneration === generation &&
      !disposed
    ) {
      loadError.value = getTagErrorMessage(error);
    }
  } finally {
    if (requestGeneration === generation) {
      loading.value = false;
    }
  }
}

function submitSearch(): void {
  searchQuery.value = search.value.trim();
  page.value = 1;

  void loadTags();
}

function changePage(value: number): void {
  page.value = value;

  void loadTags();
}

async function createTag(): Promise<void> {
  if (props.disabled || creating.value || atLimit.value) {
    return;
  }

  createError.value = validateTagName(newTagName.value) ?? "";

  if (createError.value) {
    return;
  }

  creating.value = true;

  const ownerId = auth.user.value?.id;

  try {
    const tag = await tagsApi.create({
      name: newTagName.value.trim(),
    });

    if (disposed || auth.user.value?.id !== ownerId || !auth.isAuthor.value) {
      return;
    }

    if (!atLimit.value && !selectedIds.value.has(tag.id)) {
      model.value = [
        ...model.value,
        {
          id: tag.id,
          name: tag.name,
          slug: tag.slug,
        },
      ];
    }

    search.value = tag.name;
    searchQuery.value = tag.name;

    newTagName.value = "";
    page.value = 1;

    await loadTags();
  } catch (error) {
    if (!disposed) {
      createError.value = getTagErrorMessage(error);
    }
  } finally {
    creating.value = false;
  }
}

onMounted(() => {
  void loadTags();
});

onBeforeUnmount(() => {
  disposed = true;
  generation++;
  controller?.abort();
  emit("busy", false);
});
</script>

<template>
  <div class="tag-picker">
    <div class="tag-selection-header">
      <strong>Selected tags</strong>

      <span class="tag-count">
        {{ model.length }} / {{ MAX_ARTICLE_TAGS }}
      </span>
    </div>

    <div v-if="model.length" class="selected-tags">
      <button
        v-for="tag in model"
        :key="tag.id"
        type="button"
        class="selected-tag"
        :aria-label="`Remove ${tag.name} tag`"
        :disabled="disabled || creating"
        @click="removeTag(tag.id)"
      >
        {{ tag.name }}

        <span aria-hidden="true">×</span>
      </button>
    </div>

    <p v-else class="form-help">No tags selected.</p>

    <p v-if="error" class="form-error">
      {{ error }}
    </p>

    <BaseAlert v-if="atLimit" variant="info">
      This article has reached the maximum of 20 tags.
    </BaseAlert>

    <div class="tag-search">
      <label :for="searchId"> Find existing tags </label>

      <div class="tag-input-row">
        <input
          :id="searchId"
          v-model="search"
          type="search"
          maxlength="80"
          placeholder="Search tags..."
          :disabled="disabled"
          @keydown.enter.prevent="submitSearch"
        />

        <BaseButton
          size="sm"
          variant="secondary"
          :disabled="disabled"
          @click="submitSearch"
        >
          Search
        </BaseButton>
      </div>
    </div>

    <div v-if="loading" class="tag-state" role="status">Loading tags...</div>

    <BaseAlert v-else-if="loadError" variant="warning">
      <p>{{ loadError }}</p>

      <BaseButton variant="secondary" size="sm" @click="loadTags">
        Retry
      </BaseButton>
    </BaseAlert>

    <div v-else-if="availableTags.length" class="available-tags">
      <button
        v-for="tag in availableTags"
        :key="tag.id"
        type="button"
        class="available-tag"
        :disabled="disabled || creating || atLimit || selectedIds.has(tag.id)"
        @click="selectTag(tag)"
      >
        <span>{{ tag.name }}</span>

        <span class="available-tag-action">
          {{ selectedIds.has(tag.id) ? "Selected" : "＋" }}
        </span>
      </button>
    </div>

    <p v-else class="tag-state">No matching tags found.</p>

    <InlinePagination
      v-if="pagination"
      :pagination="pagination"
      :busy="loading || disabled"
      label="Available tags pagination"
      @change="changePage"
    />

    <div class="create-tag">
      <label :for="createId"> Create a new tag </label>

      <div class="tag-input-row">
        <input
          :id="createId"
          v-model="newTagName"
          type="text"
          :maxlength="MAX_TAG_NAME_LENGTH"
          placeholder="New tag name..."
          :disabled="disabled || creating || atLimit"
          @keydown.enter.prevent="createTag"
        />

        <BaseButton
          size="sm"
          :loading="creating"
          :disabled="disabled || atLimit || !newTagName.trim()"
          @click="createTag"
        >
          Create
        </BaseButton>
      </div>

      <p v-if="createError" class="form-error" role="alert">
        {{ createError }}
      </p>

      <p class="form-help">
        New tags are saved immediately and become available to other authors.
      </p>
    </div>
  </div>
</template>

<style scoped>
.tag-picker {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.tag-selection-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tag-selection-header strong {
  font-size: var(--font-size-sm);
}

.tag-count {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.selected-tag {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  padding: var(--space-1) var(--space-3);

  background: var(--color-blush);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  font-size: var(--font-size-sm);

  overflow-wrap: anywhere;
}

.selected-tag:hover:not(:disabled) {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.selected-tag span {
  font-size: var(--font-size-lg);
  line-height: 1;
}

.tag-search,
.create-tag {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.tag-input-row {
  display: flex;
  align-items: stretch;
  gap: var(--space-2);
}

.tag-input-row input {
  flex: 1;
  min-width: 0;
}

.tag-input-row button {
  flex-shrink: 0;
}

.available-tags {
  display: flex;
  flex-direction: column;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  overflow: hidden;
}

.available-tag {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-3);

  padding: var(--space-3);

  background: var(--color-surface-raised);
  color: var(--color-text);

  border: 0;

  font-size: var(--font-size-sm);
  text-align: left;
  overflow-wrap: anywhere;
}

.available-tag + .available-tag {
  border-top: 1px solid var(--color-border);
}

.available-tag:hover:not(:disabled) {
  background: var(--color-blush);
}

.available-tag-action {
  flex-shrink: 0;
  color: var(--color-primary);
  font-size: var(--font-size-xs);
}

.tag-state {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.create-tag {
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.tag-picker .form-help,
.tag-picker .form-error {
  margin: 0;
}
</style>
