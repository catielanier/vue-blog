import type { PaginatedResponse } from "../types/api";
import type { TagSummary } from "../types/tag";

import type { TagManagementFilters } from "../utils/tag-management";

import {
  TAGS_PER_PAGE,
  parseTagManagementFilters,
  buildTagManagementQuery,
  getTagManagementErrorMessage,
  normalizeTagDisplayName,
} from "../utils/tag-management";

import { validateTagName } from "../utils/article-editor";

export type TagMutation = "create" | "rename" | "delete";

export function useTagManagement() {
  const route = useRoute();
  const auth = useAuth();
  const tagsApi = useManagedTags();

  const filters = computed(() => parseTagManagementFilters(route.query));

  const canAccess = computed(
    () => auth.isAuthenticated.value && auth.isAdmin.value,
  );

  const identity = computed(() =>
    canAccess.value ? (auth.user.value?.id ?? null) : null,
  );

  const result = shallowRef<PaginatedResponse<TagSummary> | null>(null);

  const loading = ref(false);

  const mutation = ref<TagMutation | null>(null);

  const error = ref("");
  const mutationError = ref("");
  const successMessage = ref("");

  let controller: AbortController | null = null;

  let listGeneration = 0;
  let identityGeneration = 0;
  let disposed = false;

  const tags = computed(() => result.value?.data ?? []);

  const pagination = computed(() => result.value?.pagination ?? null);

  const mutating = computed(() => mutation.value !== null);

  const hasFilters = computed(
    () => Boolean(filters.value.search) || filters.value.sort !== "name",
  );

  function clearData(): void {
    listGeneration++;
    identityGeneration++;

    controller?.abort();
    controller = null;

    result.value = null;

    loading.value = false;
    mutation.value = null;

    error.value = "";
    mutationError.value = "";
    successMessage.value = "";
  }

  async function loadTags(): Promise<void> {
    if (import.meta.server || disposed || !canAccess.value) {
      return;
    }

    controller?.abort();

    const requestController = new AbortController();

    controller = requestController;

    const generation = ++listGeneration;
    const owner = identity.value;
    const current = { ...filters.value };

    loading.value = true;
    error.value = "";
    result.value = null;

    try {
      const response = await tagsApi.list(
        {
          page: current.page,
          perPage: TAGS_PER_PAGE,
          sort: current.sort,
          search: current.search || undefined,
        },
        requestController.signal,
      );

      if (
        disposed ||
        requestController.signal.aborted ||
        generation !== listGeneration ||
        owner !== identity.value
      ) {
        return;
      }

      const lastPage = Math.max(1, response.pagination.totalPages);

      if (current.page > lastPage) {
        await navigateTo(
          {
            path: "/admin/tags",
            query: buildTagManagementQuery({
              ...current,
              page: lastPage,
            }),
          },
          { replace: true },
        );

        return;
      }

      result.value = response;
    } catch (requestError) {
      if (
        !disposed &&
        !requestController.signal.aborted &&
        generation === listGeneration &&
        owner === identity.value
      ) {
        error.value = getTagManagementErrorMessage(requestError);
      }
    } finally {
      if (generation === listGeneration) {
        loading.value = false;
      }
    }
  }

  async function updateFilters(
    changes: Partial<TagManagementFilters>,
  ): Promise<void> {
    if (!canAccess.value || mutating.value) {
      return;
    }

    mutationError.value = "";
    successMessage.value = "";

    await navigateTo({
      path: "/admin/tags",
      query: buildTagManagementQuery({
        ...filters.value,
        page: 1,
        ...changes,
      }),
    });
  }

  async function performMutation(
    action: TagMutation,
    operation: () => Promise<string>,
  ): Promise<boolean> {
    if (disposed || !canAccess.value || mutating.value) {
      return false;
    }

    const generation = identityGeneration;
    const owner = identity.value;

    mutation.value = action;

    mutationError.value = "";
    successMessage.value = "";

    try {
      const message = await operation();

      if (
        disposed ||
        generation !== identityGeneration ||
        owner !== identity.value
      ) {
        return false;
      }

      successMessage.value = message;

      await loadTags();

      return true;
    } catch (requestError) {
      if (
        !disposed &&
        generation === identityGeneration &&
        owner === identity.value
      ) {
        mutationError.value = getTagManagementErrorMessage(requestError);
      }

      return false;
    } finally {
      if (generation === identityGeneration) {
        mutation.value = null;
      }
    }
  }

  async function createTag(name: string): Promise<boolean> {
    if (!canAccess.value || mutating.value) {
      return false;
    }

    const validationError = validateTagName(name);

    if (validationError) {
      mutationError.value = validationError;
      return false;
    }

    return performMutation("create", async () => {
      const tag = await tagsApi.create({
        name: normalizeTagDisplayName(name),
      });

      return `The "${tag.name}" tag has been created.`;
    });
  }

  async function renameTag(id: string, name: string): Promise<boolean> {
    if (!canAccess.value || mutating.value) {
      return false;
    }

    const validationError = validateTagName(name);

    if (validationError) {
      mutationError.value = validationError;
      return false;
    }

    return performMutation("rename", async () => {
      const tag = await tagsApi.update(id, {
        name: normalizeTagDisplayName(name),
      });

      return `The tag has been renamed to "${tag.name}".`;
    });
  }

  async function deleteTag(tag: TagSummary): Promise<boolean> {
    if (!canAccess.value || mutating.value) {
      return false;
    }

    if (tag.postCount > 0) {
      mutationError.value =
        "Remove this tag from its associated articles before deleting it.";

      return false;
    }

    return performMutation("delete", async () => {
      await tagsApi.remove(tag.id);

      return `The "${tag.name}" tag has been deleted.`;
    });
  }

  let stopIdentityWatch: (() => void) | undefined;
  let stopFilterWatch: (() => void) | undefined;

  onMounted(() => {
    stopIdentityWatch = watch(
      identity,
      (owner) => {
        clearData();

        if (owner) {
          void loadTags();
        }
      },
      {
        immediate: true,
        flush: "sync",
      },
    );

    stopFilterWatch = watch(
      () => JSON.stringify(filters.value),
      () => {
        if (canAccess.value) {
          void loadTags();
        }
      },
    );
  });

  onBeforeUnmount(() => {
    disposed = true;

    stopIdentityWatch?.();
    stopFilterWatch?.();

    clearData();
  });

  return {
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
  };
}
