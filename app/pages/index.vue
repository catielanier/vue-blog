<script setup lang="ts">
import BlogHero from "../components/layout/BlogHero.vue";
import SiteDivider from "../components/layout/SiteDivider.vue";
import ArticleListing from "../components/article/ArticleListing.vue";

useSeoMeta({
  title: "Blog | Catie Lanier",
  description:
    "Writing about software engineering, technology, creativity, and life.",
});
</script>

<template>
  <div class="blog-home">
    <BlogHero />

    <SiteDivider />

    <ArticleListing />

    <SiteDivider inverse />
  </div>
</template>
