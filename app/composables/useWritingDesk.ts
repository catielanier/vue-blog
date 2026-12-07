import type { ManagedPostSummary, PublicationStatus } from "../types/post";

import type { PaginatedResponse } from "../types/api";

import {
  MANAGED_POSTS_PER_PAGE,
  parseWritingDeskFilters,
  buildWritingDeskQuery,
  getManagedPostErrorMessage,
} from "../utils/writing-desk";

import type { WritingDeskFilters } from "../utils/writing-desk";

export function useWritingDesk() {
  const route = useRoute();
  const auth = useAuth();
  const postsApi = useManagedPosts();

  const filters = computed(() => parseWritingDeskFilters(route.query));

  const counts = ref<Record<PublicationStatus, number | null>>({
    published: null,
    draft: null,
    scheduled: null,
  });

  const result = shallowRef<PaginatedResponse<ManagedPostSummary> | null>(null);

  const loading = ref(false);
  const statsLoading = ref(false);

  const error = ref("");
  const statsError = ref("");

  let listController: AbortController | null = null;
  let statsController: AbortController | null = null;

  let listGeneration = 0;
  let statsGeneration = 0;

  const canAccess = computed(
    () => auth.isAuthenticated.value && auth.isAuthor.value,
  );

  const accessKey = computed(() =>
    canAccess.value && auth.user.value
      ? `${auth.user.value.id}:${auth.user.value.role}`
      : null,
  );

  const posts = computed(() => result.value?.data ?? []);

  const pagination = computed(() => result.value?.pagination ?? null);

  const hasFilters = computed(
    () =>
      filters.value.status !== "all" ||
      Boolean(filters.value.search) ||
      Boolean(filters.value.tag) ||
      filters.value.sort !== "newest",
  );

  function clearData(): void {
    listGeneration++;
    statsGeneration++;

    listController?.abort();
    statsController?.abort();

    listController = null;
    statsController = null;

    result.value = null;

    counts.value = {
      published: null,
      draft: null,
      scheduled: null,
    };

    loading.value = false;
    statsLoading.value = false;

    error.value = "";
    statsError.value = "";
  }

  async function loadPosts(): Promise<void> {
    if (import.meta.server || !canAccess.value) {
      return;
    }

    listController?.abort();

    const controller = new AbortController();

    listController = controller;

    const generation = ++listGeneration;
    const identity = accessKey.value;

    loading.value = true;
    error.value = "";
    result.value = null;

    const currentFilters = { ...filters.value };

    try {
      const response = await postsApi.list(
        {
          page: currentFilters.page,
          perPage: MANAGED_POSTS_PER_PAGE,

          search: currentFilters.search || undefined,
          tag: currentFilters.tag || undefined,

          sort: currentFilters.sort,

          status:
            currentFilters.status === "all" ? undefined : currentFilters.status,
        },
        controller.signal,
      );

      if (generation !== listGeneration || identity !== accessKey.value) {
        return;
      }

      const lastPage = Math.max(1, response.pagination.totalPages);

      if (currentFilters.page > lastPage) {
        await navigateTo(
          {
            path: "/admin",
            query: buildWritingDeskQuery({
              ...currentFilters,
              page: lastPage,
            }),
          },
          {
            replace: true,
          },
        );

        return;
      }

      result.value = response;
    } catch (requestError) {
      if (
        !controller.signal.aborted &&
        generation === listGeneration &&
        identity === accessKey.value
      ) {
        error.value = getManagedPostErrorMessage(requestError);
      }
    } finally {
      if (generation === listGeneration) {
        loading.value = false;
      }
    }
  }

  async function loadStats(): Promise<void> {
    if (import.meta.server || !canAccess.value) {
      return;
    }

    statsController?.abort();

    const controller = new AbortController();

    statsController = controller;

    const generation = ++statsGeneration;
    const identity = accessKey.value;

    statsLoading.value = true;
    statsError.value = "";

    const statuses = ["published", "draft", "scheduled"] as const;

    try {
      const responses = await Promise.allSettled(
        statuses.map((status) =>
          postsApi.list(
            {
              status,
              page: 1,
              perPage: 1,
            },
            controller.signal,
          ),
        ),
      );

      if (
        controller.signal.aborted ||
        generation !== statsGeneration ||
        identity !== accessKey.value
      ) {
        return;
      }

      const nextCounts: Record<PublicationStatus, number | null> = {
        published: null,
        draft: null,
        scheduled: null,
      };

      for (const [index, status] of statuses.entries()) {
        const response = responses[index];

        if (response?.status === "fulfilled") {
          nextCounts[status] = response.value.pagination.totalItems;
        }
      }

      counts.value = nextCounts;

      if (responses.some((response) => response.status === "rejected")) {
        statsError.value = "Some publication statistics are unavailable.";
      }
    } finally {
      if (generation === statsGeneration) {
        statsLoading.value = false;
      }
    }
  }

  async function updateFilters(
    changes: Partial<WritingDeskFilters>,
  ): Promise<void> {
    await navigateTo({
      path: "/admin",
      query: buildWritingDeskQuery({
        ...filters.value,
        page: 1,
        ...changes,
      }),
    });
  }

  async function refreshAll(): Promise<void> {
    await Promise.all([loadPosts(), loadStats()]);
  }

  let stopAccessWatch: (() => void) | undefined;
  let stopFilterWatch: (() => void) | undefined;

  onMounted(() => {
    stopAccessWatch = watch(
      accessKey,
      (identity) => {
        clearData();

        if (identity) {
          void refreshAll();
        }
      },
      {
        immediate: true,
      },
    );

    stopFilterWatch = watch(
      () => JSON.stringify(filters.value),
      () => {
        if (canAccess.value) {
          void loadPosts();
        }
      },
    );
  });

  onBeforeUnmount(() => {
    stopAccessWatch?.();
    stopFilterWatch?.();

    clearData();
  });

  return {
    filters,
    counts,
    posts,
    pagination,

    loading,
    statsLoading,

    error,
    statsError,

    hasFilters,
    canAccess,

    loadPosts,
    loadStats,
    refreshAll,
    updateFilters,
  };
}
