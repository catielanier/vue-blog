<script setup lang="ts">
import type {
  ArticleEditorErrors,
  ArticleSaveAction,
  SavedArticle,
} from "../../../types/editor";

import ArticleEditorForm from "../../../components/editor/ArticleEditorForm.vue";
import EditorActions from "../../../components/editor/EditorActions.vue";
import PublishConfirmation from "../../../components/editor/PublishConfirmation.vue";

import PublicationBadge from "../../../components/ui/PublicationBadge.vue";
import BaseAlert from "../../../components/ui/BaseAlert.vue";
import SiteDivider from "../../../components/layout/SiteDivider.vue";

import { articlePath } from "../../../utils/article-route";

import { getManagedPostErrorMessage } from "../../../utils/writing-desk";

import {
  createArticleEditorState,
  validateArticle,
  buildArticlePayload,
  getEditorSnapshot,
  getArticleSaveMessage,
} from "../../../utils/article-editor";

definePageMeta({
  middleware: "author",
});

useSeoMeta({
  title: "New article | The Writing Desk",
  robots: "noindex, nofollow",
});

const auth = useAuth();
const postsApi = useManagedPosts();

const form = ref(createArticleEditorState());

const originalSnapshot = ref(getEditorSnapshot(form.value));

const errors = ref<ArticleEditorErrors>({});
const requestError = ref("");

const saving = ref<ArticleSaveAction | null>(null);
const confirmingPublication = ref(false);

const savedArticle = ref<SavedArticle | null>(null);

const errorSummary = ref<HTMLElement | null>(null);
const confirmationPanel = ref<HTMLElement | null>(null);

let disposed = false;
let identityGeneration = 0;

const canAccess = computed(
  () => auth.isAuthenticated.value && auth.isAuthor.value,
);

const identity = computed(() =>
  canAccess.value ? (auth.user.value?.id ?? null) : null,
);

const isSaving = computed(() => saving.value !== null);

const isDirty = computed(
  () =>
    !savedArticle.value &&
    getEditorSnapshot(form.value) !== originalSnapshot.value,
);

const errorMessages = computed(() =>
  Object.values(errors.value).filter((message): message is string =>
    Boolean(message),
  ),
);

useUnsavedChanges(isDirty, canAccess, isSaving);

watch(
  identity,
  () => {
    identityGeneration++;

    form.value = createArticleEditorState();

    originalSnapshot.value = getEditorSnapshot(form.value);

    errors.value = {};
    requestError.value = "";
    savedArticle.value = null;
    confirmingPublication.value = false;
    saving.value = null;
  },
  {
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

function validate(action: ArticleSaveAction): boolean {
  errors.value = validateArticle(form.value, action);

  return !Object.keys(errors.value).length;
}

async function requestSave(action: ArticleSaveAction): Promise<void> {
  if (!canAccess.value || isSaving.value || savedArticle.value) {
    return;
  }

  requestError.value = "";
  confirmingPublication.value = false;

  if (!validate(action)) {
    await focusErrors();
    return;
  }

  if (action === "draft") {
    await save("draft");
    return;
  }

  confirmingPublication.value = true;

  await nextTick();

  confirmationPanel.value?.focus();

  confirmationPanel.value?.scrollIntoView({
    block: "center",
  });
}

async function save(action: ArticleSaveAction): Promise<void> {
  if (!canAccess.value || isSaving.value || savedArticle.value) {
    return;
  }

  requestError.value = "";

  if (!validate(action)) {
    confirmingPublication.value = false;
    await focusErrors();
    return;
  }

  const payload = buildArticlePayload(form.value, action);

  const generation = identityGeneration;

  saving.value = action;

  try {
    const result = await postsApi.create(payload);

    if (disposed || generation !== identityGeneration || !canAccess.value) {
      return;
    }

    savedArticle.value = {
      id: result.id,
      slug: result.slug,
      title: result.title,
      status: result.status,
    };

    originalSnapshot.value = getEditorSnapshot(form.value);

    confirmingPublication.value = false;
    errors.value = {};

    await nextTick();

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  } catch (error) {
    if (!disposed && generation === identityGeneration) {
      requestError.value = getManagedPostErrorMessage(error);

      confirmingPublication.value = false;

      await focusErrors();
    }
  } finally {
    if (generation === identityGeneration) {
      saving.value = null;
    }
  }
}

onBeforeUnmount(() => {
  disposed = true;
  identityGeneration++;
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

        <h1>
          {{ savedArticle ? "Article saved" : "New article" }}
        </h1>

        <p class="lede">
          {{
            savedArticle
              ? "Another chapter in your journal."
              : "Every good story starts somewhere."
          }}
        </p>
      </div>
    </header>

    <SiteDivider />

    <section class="section surface editor-page-section">
      <div class="container">
        <div v-if="canAccess" class="article-editor-content">
          <section v-if="savedArticle" class="editor-success-panel">
            <BaseAlert variant="success">
              {{ getArticleSaveMessage(savedArticle.status) }}
            </BaseAlert>

            <div>
              <PublicationBadge :status="savedArticle.status" />

              <h2>{{ savedArticle.title }}</h2>
            </div>

            <p class="text-muted">Your article has been saved successfully.</p>

            <div class="editor-success-actions">
              <NuxtLink to="/admin"> Return to Writing Desk </NuxtLink>

              <NuxtLink
                v-if="savedArticle.status === 'published'"
                :to="articlePath(savedArticle.slug)"
              >
                View article
              </NuxtLink>
            </div>
          </section>

          <template v-else>
            <div class="sticky-editor-actions">
              <EditorActions
                :dirty="isDirty"
                :publication-timing="form.publicationTiming"
                :saving="saving"
                :disabled="confirmingPublication"
                @save="requestSave"
              />
            </div>

            <div
              v-if="errorMessages.length || requestError"
              ref="errorSummary"
              class="editor-error-summary"
              tabindex="-1"
            >
              <BaseAlert variant="danger" title="Unable to save article">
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

            <div
              v-if="confirmingPublication"
              ref="confirmationPanel"
              tabindex="-1"
            >
              <PublishConfirmation
                :title="form.title"
                :publication-timing="form.publicationTiming"
                :scheduled-at="form.scheduledAt"
                :busy="isSaving"
                @confirm="save('publish')"
                @cancel="confirmingPublication = false"
              />
            </div>

            <ArticleEditorForm
              :key="identity ?? 'anonymous'"
              v-model="form"
              :errors="errors"
              :disabled="isSaving || confirmingPublication"
            />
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
