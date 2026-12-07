<script setup lang="ts">
import type { PostSummary } from "../../types/post";
import ArticleCard from "./ArticleCard.vue";

defineProps<{
  posts: PostSummary[];
}>();
</script>

<template>
  <div class="article-grid">
    <ArticleCard v-for="post in posts" :key="post.id" :post="post" />
  </div>
</template>

<style scoped>
.article-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1rem, 2.5vw, 2rem);
  align-items: start;
}

@media (max-width: 1024px) {
  .article-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .article-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
