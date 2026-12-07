import type { PaginatedResponse } from "../types/api";

import type { ManagedComment, CommentStatus } from "../types/comment";

import type { ManagedPostDetail } from "../types/post";

import type { ModerationFilters, ModerationAction } from "../utils/moderation";

import {
  MODERATION_PAGE_SIZE,
  parseModerationFilters,
  buildModerationQuery,
  buildModerationPayload,
  getModerationErrorMessage,
  getModerationSuccessMessage,
} from "../utils/moderation";

export function useModeration() {
  const route = useRoute();
  const auth = useAuth();

  const commentsApi = useManagedComments();
  const postsApi = useManagedPosts();

  const filters = computed(() => parseModerationFilters(route.query));

  const canAccess = computed(
    () => auth.isAuthenticated.value && auth.isAdmin.value,
  );

  const identity = computed(() =>
    canAccess.value ? (auth.user.value?.id ?? null) : null,
  );

  const result = shallowRef<PaginatedResponse<ManagedComment> | null>(null);

  const articles = shallowRef<Record<string, ManagedPostDetail | null>>({});

  const counts = ref<Record<CommentStatus, number | null>>({
    pending: null,
    approved: null,
    rejected: null,
  });

  const loading = ref(false);
  const statsLoading = ref(false);
  const articlesLoading = ref(false);

  const busyId = ref<string | null>(null);

  const error = ref("");
  const statsError = ref("");
  const mutationError = ref("");
  const successMessage = ref("");

  let disposed = false;

  let listGeneration = 0;
  let statsGeneration = 0;
  let identityGeneration = 0;

  let listController: AbortController | null = null;
  let statsController: AbortController | null = null;

  const comments = computed(() => result.value?.data ?? []);

  const pagination = computed(() => result.value?.pagination ?? null);

  const mutating = computed(() => busyId.value !== null);

  const hasContextFilters = computed(
    () => Boolean(filters.value.postId) || Boolean(filters.value.author),
  );

  function clearData(): void {
    listGeneration++;
    statsGeneration++;
    identityGeneration++;

    listController?.abort();
    statsController?.abort();

    listController = null;
    statsController = null;

    result.value = null;
    articles.value = {};

    counts.value = {
      pending: null,
      approved: null,
      rejected: null,
    };

    loading.value = false;
    statsLoading.value = false;
    articlesLoading.value = false;

    busyId.value = null;

    error.value = "";
    statsError.value = "";
    mutationError.value = "";
    successMessage.value = "";
  }

  async function loadArticleContext(
    postIds: string[],
    signal: AbortSignal,
    generation: number,
    owner: string | null,
  ): Promise<void> {
    const uniqueIds = [...new Set(postIds)];

    articlesLoading.value = true;

    try {
      const responses = await Promise.allSettled(
        uniqueIds.map(async (id) => ({
          id,
          article: await postsApi.getById(id, signal),
        })),
      );

      if (
        disposed ||
        signal.aborted ||
        generation !== listGeneration ||
        owner !== identity.value
      ) {
        return;
      }

      const nextArticles: Record<string, ManagedPostDetail | null> = {};

      for (let index = 0; index < uniqueIds.length; index++) {
        const id = uniqueIds[index];
        const response = responses[index];

        if (!id || !response) {
          continue;
        }

        nextArticles[id] =
          response.status === "fulfilled" ? response.value.article : null;
      }

      articles.value = nextArticles;
    } finally {
      if (generation === listGeneration) {
        articlesLoading.value = false;
      }
    }
  }

  async function loadComments(): Promise<void> {
    if (import.meta.server || disposed || !canAccess.value) {
      return;
    }

    listController?.abort();

    const controller = new AbortController();

    listController = controller;

    const generation = ++listGeneration;
    const owner = identity.value;
    const current = { ...filters.value };

    loading.value = true;
    error.value = "";

    result.value = null;
    articles.value = {};
    articlesLoading.value = false;

    try {
      const response = await commentsApi.list(
        {
          page: current.page,
          perPage: MODERATION_PAGE_SIZE,
          sort: current.sort,

          status: current.status === "all" ? undefined : current.status,

          postId: current.postId || undefined,
          author: current.author || undefined,
        },
        controller.signal,
      );

      if (
        disposed ||
        controller.signal.aborted ||
        generation !== listGeneration ||
        owner !== identity.value
      ) {
        return;
      }

      const lastPage = Math.max(1, response.pagination.totalPages);

      if (current.page > lastPage) {
        await navigateTo(
          {
            path: "/admin/comments",
            query: buildModerationQuery({
              ...current,
              page: lastPage,
            }),
          },
          { replace: true },
        );

        return;
      }

      result.value = response;
      loading.value = false;

      const postIds = response.data.map((comment) => comment.postId);

      if (current.postId) {
        postIds.push(current.postId);
      }

      await loadArticleContext(postIds, controller.signal, generation, owner);
    } catch (requestError) {
      if (
        !disposed &&
        !controller.signal.aborted &&
        generation === listGeneration &&
        owner === identity.value
      ) {
        error.value = getModerationErrorMessage(requestError);
      }
    } finally {
      if (generation === listGeneration) {
        loading.value = false;
      }
    }
  }

  async function loadStats(): Promise<void> {
    if (import.meta.server || disposed || !canAccess.value) {
      return;
    }

    statsController?.abort();

    const controller = new AbortController();

    statsController = controller;

    const generation = ++statsGeneration;
    const owner = identity.value;

    statsLoading.value = true;
    statsError.value = "";

    const statuses = ["pending", "approved", "rejected"] as const;

    try {
      const responses = await Promise.allSettled(
        statuses.map((status) =>
          commentsApi.list(
            {
              status,
              page: 1,
              perPage: 1,
              sort: "newest",
            },
            controller.signal,
          ),
        ),
      );

      if (
        disposed ||
        controller.signal.aborted ||
        generation !== statsGeneration ||
        owner !== identity.value
      ) {
        return;
      }

      const nextCounts: Record<CommentStatus, number | null> = {
        pending: null,
        approved: null,
        rejected: null,
      };

      for (const [index, status] of statuses.entries()) {
        const response = responses[index];

        if (response?.status === "fulfilled") {
          nextCounts[status] = response.value.pagination.totalItems;
        }
      }

      counts.value = nextCounts;

      if (responses.some((response) => response.status === "rejected")) {
        statsError.value = "Some moderation statistics are unavailable.";
      }
    } finally {
      if (generation === statsGeneration) {
        statsLoading.value = false;
      }
    }
  }

  async function refreshAll(): Promise<void> {
    await Promise.all([loadComments(), loadStats()]);
  }

  async function updateFilters(
    changes: Partial<ModerationFilters>,
  ): Promise<void> {
    if (!canAccess.value || mutating.value) {
      return;
    }

    mutationError.value = "";
    successMessage.value = "";

    await navigateTo({
      path: "/admin/comments",
      query: buildModerationQuery({
        ...filters.value,
        page: 1,
        ...changes,
      }),
    });
  }

  async function moderateComment(
    id: string,
    action: ModerationAction,
    reason = "",
  ): Promise<boolean> {
    if (disposed || !canAccess.value || mutating.value) {
      return false;
    }

    const owner = identity.value;
    const generation = identityGeneration;

    busyId.value = id;
    mutationError.value = "";
    successMessage.value = "";

    try {
      if (action === "delete") {
        await commentsApi.remove(id);
      } else {
        await commentsApi.moderate(id, buildModerationPayload(action, reason));
      }

      if (
        disposed ||
        generation !== identityGeneration ||
        owner !== identity.value
      ) {
        return false;
      }

      successMessage.value = getModerationSuccessMessage(action);

      await refreshAll();

      return true;
    } catch (requestError) {
      if (
        !disposed &&
        generation === identityGeneration &&
        owner === identity.value
      ) {
        mutationError.value = getModerationErrorMessage(requestError);
      }

      return false;
    } finally {
      if (generation === identityGeneration) {
        busyId.value = null;
      }
    }
  }

  let stopIdentityWatch: (() => void) | undefined;
  let stopFilterWatch: (() => void) | undefined;

  onMounted(() => {
    stopIdentityWatch = watch(
      identity,
      (owner) => {
        clearData();

        if (owner) {
          void refreshAll();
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
          void loadComments();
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
    hasContextFilters,

    comments,
    pagination,
    articles,
    counts,

    loading,
    statsLoading,
    articlesLoading,

    busyId,
    mutating,

    error,
    statsError,
    mutationError,
    successMessage,

    loadComments,
    loadStats,
    refreshAll,
    updateFilters,
    moderateComment,
  };
}
