<script setup lang="ts">
import SiteDivider from "../../components/layout/SiteDivider.vue";
import ArticleListing from "../../components/article/ArticleListing.vue";
import BlogHero from "../../components/layout/BlogHero.vue";

import { normalizeApiError } from "../../utils/api-error";

definePageMeta({
  key: (route) => route.path,
});

const route = useRoute();
const tagsApi = useTags();

const slug = String(route.params.slug);

const { data: tag, error } = await useAsyncData(
  `tag-detail:${slug}`,
  (_nuxtApp, { signal }) => tagsApi.getBySlug(slug, signal),
);

if (error.value) {
  const statusCode = error.value.statusCode;

  if (statusCode === 404) {
    throw createError({
      statusCode: 404,
      statusMessage: "Tag not found",
      fatal: true,
    });
  }

  const normalized = normalizeApiError(error.value);

  throw createError({
    statusCode: statusCode && statusCode >= 400 ? statusCode : 503,
    statusMessage:
      normalized.statusCode === 404 ? "Tag not found" : "Unable to load tag",
    fatal: true,
  });
}

if (!tag.value) {
  throw createError({
    statusCode: 503,
    statusMessage: "Unable to load tag",
    fatal: true,
  });
}

useSeoMeta({
  title: () => `${tag.value?.name ?? "Tag"} | Blog | Catie Lanier`,

  description: () =>
    `Explore articles about ${tag.value?.name ?? "this topic"} on Catie Lanier's blog.`,
});
</script>

<template>
  <div class="tag-page">
    <BlogHero />

    <SiteDivider />

    <ArticleListing v-if="tag" :active-tag="tag" />

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.tag-hero {
  padding-block: clamp(2rem, 5vw, 4rem);
  background: var(--color-blush);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  margin-bottom: var(--space-6);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.tag-hero .eyebrow {
  margin-bottom: var(--space-3);
}

.tag-hero h1 {
  margin-bottom: var(--space-3);
  color: var(--color-primary);
}

.tag-hero .lede {
  margin-bottom: 0;
}
</style>
