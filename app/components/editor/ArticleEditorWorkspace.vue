<script setup lang="ts">
import type {
  ArticleEditorErrors,
  ArticleSaveAction,
} from "../../types/editor";

import type { ManagedPostDetail } from "../../types/post";

import ArticleEditorForm from "./ArticleEditorForm.vue";
import EditorActions from "./EditorActions.vue";
import PublishConfirmation from "./PublishConfirmation.vue";

import PublicationBadge from "../ui/PublicationBadge.vue";
import BaseAlert from "../ui/BaseAlert.vue";
import BaseButton from "../ui/BaseButton.vue";
import SiteDivider from "../layout/SiteDivider.vue";

import { articlePath, articleEditPath } from "../../utils/article-route";

import { getManagedPostErrorMessage } from "../../utils/writing-desk";

import {
  articleToEditorState,
  createArticleEditorState,
  validateArticle,
  validateArticleUpdate,
  buildArticlePayload,
  buildArticleUpdatePayload,
  getEditorSnapshot,
  getArticleSaveMessage,
} from "../../utils/article-editor";

const props = defineProps<{
  articleId?: string;
}>();

const auth = useAuth();
const postsApi = useManagedPosts();

const form = ref(createArticleEditorState());

const article = shallowRef<ManagedPostDetail | null>(null);

const originalSnapshot = ref(getEditorSnapshot(form.value));

const loading = ref(Boolean(props.articleId));
const loadError = ref("");

const tagBusy = ref(false);

const errors = ref<ArticleEditorErrors>({});
const requestError = ref("");
const successMessage = ref("");

const saving = ref<ArticleSaveAction | null>(null);

const confirmingPublication = ref(false);
const confirmingUnpublish = ref(false);
const confirmingDelete = ref(false);

const deleting = ref(false);
const transitioning = ref(false);

const errorSummary = ref<HTMLElement | null>(null);
const confirmationPanel = ref<HTMLElement | null>(null);

let generation = 0;
let disposed = false;

let controller: AbortController | null = null;

const canAccess = computed(
  () => auth.isAuthenticated.value && auth.isAuthor.value,
);

const editorHasUnsavedChanges = useState<boolean>(
  "editor:unsaved",
  () => false,
);

const editorOperationPending = useState<boolean>("editor:pending", () => false);

const identity = computed(() =>
  canAccess.value && auth.user.value
    ? `${auth.user.value.id}:${auth.user.value.role}`
    : null,
);

const ready = computed(
  () =>
    canAccess.value &&
    !loading.value &&
    !loadError.value &&
    (!props.articleId || Boolean(article.value)),
);

const isSaving = computed(
  () => saving.value !== null || deleting.value || tagBusy.value,
);

const hasConfirmation = computed(
  () =>
    confirmingPublication.value ||
    confirmingUnpublish.value ||
    confirmingDelete.value,
);

const isDirty = computed(
  () => ready.value && getEditorSnapshot(form.value) !== originalSnapshot.value,
);

watch(
  isDirty,
  (value) => {
    editorHasUnsavedChanges.value = value;
  },
  { immediate: true, flush: "sync" },
);

watch(
  isSaving,
  (value) => {
    editorOperationPending.value = value;
  },
  { immediate: true, flush: "sync" },
);

const guardEnabled = computed(() => canAccess.value && !transitioning.value);

const editorDisabled = computed(
  () =>
    !ready.value ||
    isSaving.value ||
    hasConfirmation.value ||
    transitioning.value,
);

const errorMessages = computed(() =>
  Object.values(errors.value).filter((message): message is string =>
    Boolean(message),
  ),
);

const publicUrl = computed(() =>
  article.value?.status === "published"
    ? articlePath(article.value.slug)
    : null,
);

const heading = computed(() =>
  article.value ? "Edit article" : "New article",
);

useUnsavedChanges(isDirty, guardEnabled, isSaving);

function resetConfirmations(): void {
  confirmingPublication.value = false;
  confirmingUnpublish.value = false;
  confirmingDelete.value = false;
}

function resetWorkspace(): void {
  generation++;

  controller?.abort();
  controller = null;

  article.value = null;
  form.value = createArticleEditorState();

  originalSnapshot.value = getEditorSnapshot(form.value);

  tagBusy.value = false;

  errors.value = {};
  requestError.value = "";
  successMessage.value = "";
  loadError.value = "";

  saving.value = null;
  deleting.value = false;
  transitioning.value = false;

  resetConfirmations();

  loading.value = Boolean(props.articleId);
}

function applySavedArticle(result: ManagedPostDetail): void {
  article.value = result;
  form.value = articleToEditorState(result);

  originalSnapshot.value = getEditorSnapshot(form.value);

  errors.value = {};
}

async function loadArticle(): Promise<void> {
  if (!canAccess.value || disposed) {
    return;
  }

  if (!props.articleId) {
    loading.value = false;
    return;
  }

  controller?.abort();

  const requestController = new AbortController();

  controller = requestController;

  const currentGeneration = ++generation;
  const currentIdentity = identity.value;

  loading.value = true;
  loadError.value = "";

  try {
    const result = await postsApi.getById(
      props.articleId,
      requestController.signal,
    );

    if (
      disposed ||
      currentGeneration !== generation ||
      currentIdentity !== identity.value
    ) {
      return;
    }

    applySavedArticle(result);
  } catch (error) {
    if (
      !requestController.signal.aborted &&
      currentGeneration === generation &&
      currentIdentity === identity.value
    ) {
      loadError.value = getManagedPostErrorMessage(error);
    }
  } finally {
    if (currentGeneration === generation) {
      loading.value = false;
    }
  }
}

watch(
  [identity, () => props.articleId],
  () => {
    resetWorkspace();

    if (canAccess.value) {
      void loadArticle();
    }
  },
  {
    immediate: true,
    flush: "sync",
  },
);

async function focusErrors(): Promise<void> {
  await nextTick();

  errorSummary.value?.focus();

  errorSummary.value?.scrollIntoView({
    block: "center",
  });
}

async function focusConfirmation(): Promise<void> {
  await nextTick();

  confirmationPanel.value?.focus();

  confirmationPanel.value?.scrollIntoView({
    block: "center",
  });
}

function validate(action: ArticleSaveAction, now: Date): boolean {
  errors.value = article.value
    ? validateArticleUpdate(form.value, article.value, action, now)
    : validateArticle(form.value, action, now);

  return !Object.keys(errors.value).length;
}

function requiresPublicationConfirmation(): boolean {
  const original = article.value;

  if (!original || original.status === "draft") {
    return true;
  }

  const originalState = articleToEditorState(original);

  if (form.value.publicationTiming !== originalState.publicationTiming) {
    return true;
  }

  return (
    form.value.publicationTiming === "scheduled" &&
    form.value.scheduledAt !== originalState.scheduledAt
  );
}

async function requestSave(action: ArticleSaveAction): Promise<void> {
  if (editorDisabled.value) {
    return;
  }

  requestError.value = "";
  successMessage.value = "";

  resetConfirmations();

  if (!validate(action, new Date())) {
    await focusErrors();
    return;
  }

  if (action === "draft" && article.value && article.value.status !== "draft") {
    confirmingUnpublish.value = true;

    await focusConfirmation();

    return;
  }

  if (action === "publish" && requiresPublicationConfirmation()) {
    confirmingPublication.value = true;

    await focusConfirmation();

    return;
  }

  await save(action);
}

async function save(action: ArticleSaveAction): Promise<void> {
  if (!ready.value || isSaving.value || transitioning.value) {
    return;
  }

  requestError.value = "";
  successMessage.value = "";

  const now = new Date();

  if (!validate(action, now)) {
    resetConfirmations();

    await focusErrors();

    return;
  }

  const currentGeneration = generation;
  const currentIdentity = identity.value;
  const original = article.value;

  let createdId: string | null = null;

  saving.value = action;

  try {
    const result = original
      ? await postsApi.update(
          original.id,
          buildArticleUpdatePayload(form.value, original, action, now),
        )
      : await postsApi.create(buildArticlePayload(form.value, action, now));

    if (
      disposed ||
      currentGeneration !== generation ||
      currentIdentity !== identity.value
    ) {
      return;
    }

    applySavedArticle(result);
    resetConfirmations();

    successMessage.value =
      original?.status === result.status
        ? "Your changes have been saved."
        : getArticleSaveMessage(result.status);

    if (original && original.status !== "draft" && result.status === "draft") {
      successMessage.value =
        "Your article has been unpublished and saved as a draft.";
    }

    if (!original) {
      createdId = result.id;
    }
  } catch (error) {
    if (
      !disposed &&
      currentGeneration === generation &&
      currentIdentity === identity.value
    ) {
      requestError.value = getManagedPostErrorMessage(error);

      resetConfirmations();

      await focusErrors();
    }
  } finally {
    if (currentGeneration === generation) {
      saving.value = null;
    }
  }

  if (
    createdId &&
    !disposed &&
    currentGeneration === generation &&
    currentIdentity === identity.value
  ) {
    transitioning.value = true;

    try {
      await navigateTo(articleEditPath(createdId), { replace: true });
    } catch {
      // The article was already created. Retain its
      // ID so subsequent saves update it instead
      // of creating a second article.
      successMessage.value = "Article saved. You can continue editing here.";
    } finally {
      transitioning.value = false;
    }
  }
}

async function requestDelete(): Promise<void> {
  if (!article.value || editorDisabled.value) {
    return;
  }

  requestError.value = "";
  successMessage.value = "";

  resetConfirmations();

  confirmingDelete.value = true;

  await focusConfirmation();
}

async function deleteArticle(): Promise<void> {
  if (
    !article.value ||
    !canAccess.value ||
    !confirmingDelete.value ||
    isSaving.value
  ) {
    return;
  }

  deleting.value = true;
  requestError.value = "";

  const currentGeneration = generation;
  const currentIdentity = identity.value;

  try {
    await postsApi.remove(article.value.id);

    if (
      disposed ||
      currentGeneration !== generation ||
      currentIdentity !== identity.value
    ) {
      return;
    }

    article.value = null;
    form.value = createArticleEditorState();

    originalSnapshot.value = getEditorSnapshot(form.value);

    resetConfirmations();

    transitioning.value = true;
    deleting.value = false;

    await navigateTo("/admin", {
      replace: true,
    });
  } catch (error) {
    if (
      !disposed &&
      currentGeneration === generation &&
      currentIdentity === identity.value
    ) {
      requestError.value = getManagedPostErrorMessage(error);

      resetConfirmations();

      await focusErrors();
    }
  } finally {
    if (currentGeneration === generation) {
      deleting.value = false;
      transitioning.value = false;
    }
  }
}

function handleSaveShortcut(event: KeyboardEvent): void {
  if (
    event.isComposing ||
    event.altKey ||
    event.shiftKey ||
    (!event.ctrlKey && !event.metaKey) ||
    event.key.toLowerCase() !== "s"
  ) {
    return;
  }

  event.preventDefault();

  if (event.repeat || editorDisabled.value || !isDirty.value) {
    return;
  }

  // Ctrl+S must never implicitly publish a draft
  // or unpublish a public article.
  const action: ArticleSaveAction =
    article.value && article.value.status !== "draft" ? "publish" : "draft";

  void requestSave(action);
}

onMounted(() => {
  window.addEventListener("keydown", handleSaveShortcut);
});

onBeforeUnmount(() => {
  disposed = true;
  generation++;

  controller?.abort();

  window.removeEventListener("keydown", handleSaveShortcut);

  editorHasUnsavedChanges.value = false;
  editorOperationPending.value = false;
});
</script>

<template>
  <div class="article-editor-page">
    <header class="editor-page-hero">
      <div class="container">
        <NuxtLink to="/admin" class="editor-back-link">
          <span aria-hidden="true">←</span>
          Back to the Writing Desk
        </NuxtLink>

        <p class="eyebrow">The Writing Desk</p>

        <h1>{{ heading }}</h1>

        <p class="lede">
          {{
            article
              ? "Refine your writing and manage its publication."
              : "Every good story starts somewhere."
          }}
        </p>
      </div>
    </header>

    <SiteDivider />

    <section class="section surface editor-page-section">
      <div class="container">
        <div v-if="canAccess" class="article-editor-content">
          <p v-if="loading" role="status">Loading article...</p>

          <template v-else-if="loadError">
            <BaseAlert variant="danger" title="Unable to load article">
              {{ loadError }}
            </BaseAlert>

            <div>
              <BaseButton variant="secondary" @click="loadArticle">
                Try again
              </BaseButton>
            </div>
          </template>

          <template v-else-if="ready">
            <div v-if="article" class="article-management-info">
              <div class="article-management-meta">
                <PublicationBadge :status="article.status" />

                <span class="saved-article-url">
                  {{ articlePath(article.slug) }}
                </span>
              </div>

              <div class="article-management-actions">
                <NuxtLink
                  v-if="publicUrl"
                  :to="publicUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="editor-public-link"
                >
                  View published article ↗
                </NuxtLink>

                <NuxtLink
                  v-if="auth.isAdmin.value"
                  :to="{
                    path: '/admin/comments',
                    query: {
                      postId: article.id,
                      status: 'all',
                    },
                  }"
                  class="editor-public-link"
                >
                  Manage comments
                </NuxtLink>
              </div>
            </div>

            <div class="sticky-editor-actions">
              <EditorActions
                :dirty="isDirty"
                :status="article?.status"
                :publication-timing="form.publicationTiming"
                :saving="saving"
                :disabled="editorDisabled"
                @save="requestSave"
              />
            </div>

            <BaseAlert v-if="successMessage" variant="success">
              {{ successMessage }}
            </BaseAlert>

            <div
              v-if="errorMessages.length || requestError"
              ref="errorSummary"
              class="editor-error-summary"
              tabindex="-1"
            >
              <BaseAlert variant="danger" title="Unable to complete operation">
                <p v-if="requestError">
                  {{ requestError }}
                </p>

                <ul v-if="errorMessages.length">
                  <li v-for="message in errorMessages" :key="message">
                    {{ message }}
                  </li>
                </ul>
              </BaseAlert>
            </div>

            <div v-if="hasConfirmation" ref="confirmationPanel" tabindex="-1">
              <PublishConfirmation
                v-if="confirmingPublication"
                :title="form.title"
                :publication-timing="form.publicationTiming"
                :scheduled-at="form.scheduledAt"
                :busy="isSaving"
                @confirm="save('publish')"
                @cancel="resetConfirmations"
              />

              <section
                v-else-if="confirmingUnpublish"
                class="destructive-confirmation"
              >
                <h2>Unpublish this article?</h2>

                <p>
                  The article will no longer be publicly available. Its content,
                  tags and URL will be retained.
                </p>

                <p>
                  You can publish it again from your drafts whenever you are
                  ready.
                </p>

                <div class="confirmation-actions">
                  <BaseButton
                    variant="secondary"
                    :disabled="isSaving"
                    @click="resetConfirmations"
                  >
                    Keep editing
                  </BaseButton>

                  <BaseButton
                    variant="danger"
                    :loading="isSaving"
                    @click="save('draft')"
                  >
                    Unpublish article
                  </BaseButton>
                </div>
              </section>

              <section
                v-else-if="confirmingDelete"
                class="destructive-confirmation"
              >
                <h2>Delete this article?</h2>

                <strong>
                  {{ article?.title }}
                </strong>

                <p>
                  This article will be removed from the blog and the Writing
                  Desk. Unsaved changes will also be lost.
                </p>

                <p>This operation cannot be undone through the Writing Desk.</p>

                <div class="confirmation-actions">
                  <BaseButton
                    variant="secondary"
                    :disabled="deleting"
                    @click="resetConfirmations"
                  >
                    Cancel
                  </BaseButton>

                  <BaseButton
                    variant="danger"
                    :loading="deleting"
                    @click="deleteArticle"
                  >
                    Delete article
                  </BaseButton>
                </div>
              </section>
            </div>

            <ArticleEditorForm
              :key="identity ?? 'anonymous'"
              v-model="form"
              :errors="errors"
              :disabled="
                saving !== null || deleting || hasConfirmation || transitioning
              "
              :article="article"
              @busy="tagBusy = $event"
            />

            <section v-if="article" class="article-danger-zone">
              <div>
                <h2>Delete article</h2>

                <p>Remove this article from the blog and the Writing Desk.</p>
              </div>

              <BaseButton
                variant="danger"
                :disabled="editorDisabled"
                @click="requestDelete"
              >
                Delete article
              </BaseButton>
            </section>

            <p class="editor-shortcut-help">
              Tip: Ctrl+S or Cmd+S saves your changes.
            </p>
          </template>
        </div>

        <BaseAlert v-else variant="warning">
          The Writing Desk requires an author account.
        </BaseAlert>
      </div>
    </section>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.article-management-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);

  padding: var(--space-4);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.article-management-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);

  min-width: 0;
}

.saved-article-url {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  overflow-wrap: anywhere;
}

.editor-public-link {
  color: var(--color-link);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.destructive-confirmation {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  padding: var(--space-6);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-danger);
  border-top: 3px solid var(--color-danger);
  border-radius: var(--radius-lg);
}

.destructive-confirmation h2 {
  color: var(--color-danger);
  font-size: 2rem;
  margin: 0;
}

.destructive-confirmation p {
  margin: 0;
}

.confirmation-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-3);

  margin-top: var(--space-3);
}

.article-danger-zone {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);

  padding: var(--space-5);

  background: var(--color-surface-raised);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-lg);
}

.article-danger-zone h2 {
  color: var(--color-danger);
  font-size: 1.75rem;
  margin-bottom: var(--space-2);
}

.article-danger-zone p {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  margin: 0;
}

.editor-shortcut-help {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.article-management-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>
