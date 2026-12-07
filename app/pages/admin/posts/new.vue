<script setup lang="ts">
import ArticleEditorWorkspace from "../../../components/editor/ArticleEditorWorkspace.vue";

definePageMeta({
  middleware: "author",
  layout: "admin",
});

useSeoMeta({
  title: "New article | The Writing Desk",
  robots: "noindex, nofollow",
});
</script>

<template>
  <ArticleEditorWorkspace />
</template>
