<script setup lang="ts">
import ArticleEditorWorkspace from "../../../../components/editor/ArticleEditorWorkspace.vue";

import { isLegacyArticleId } from "../../../../utils/article-route";

definePageMeta({
  middleware: "author",
  layout: "admin",
  key: (route) => route.path,
});

const route = useRoute();

const articleId = computed(() =>
  typeof route.params.id === "string" ? route.params.id : "",
);

if (!isLegacyArticleId(articleId.value)) {
  throw createError({
    statusCode: 404,
    statusMessage: "Article not found.",
  });
}

useSeoMeta({
  title: "Edit article | The Writing Desk",
  robots: "noindex, nofollow",
});
</script>

<template>
  <ArticleEditorWorkspace :key="articleId" :article-id="articleId" />
</template>
