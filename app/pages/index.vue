<script setup lang="ts">
import SiteDivider from "../components/layout/SiteDivider.vue";

import FeaturedArticle from "../components/article/FeaturedArticle.vue";
import ArticleGrid from "../components/article/ArticleGrid.vue";
import ArticleSkeleton from "../components/article/ArticleSkeleton.vue";

import BaseAlert from "../components/ui/BaseAlert.vue";
import BaseButton from "../components/ui/BaseButton.vue";

useSeoMeta({
  title: "Blog | Catie Lanier",
  description:
    "Writing about software engineering, technology, creativity, and life.",
});

const postsApi = usePosts();

const { data, status, error, refresh } = await useAsyncData(
  "homepage-posts",
  () =>
    postsApi.list({
      page: 1,
      perPage: 7,
      sort: "newest",
    }),
);

const posts = computed(() => data.value?.data ?? []);

const featuredPost = computed(() => posts.value[0] ?? null);

const remainingPosts = computed(() => posts.value.slice(1));

const isLoading = computed(
  () => status.value === "pending" || status.value === "idle",
);

const hasError = computed(
  () => status.value === "error" || Boolean(error.value),
);
</script>

<template>
  <div class="blog-home">
    <section class="blog-hero">
      <div class="container">
        <div class="hero-copy">
          <p class="eyebrow">Software · Creativity · Life</p>

          <h1>
            Thoughts, projects
            <span>&amp; everything in between.</span>
          </h1>

          <p class="lede">
            A little corner of the internet for writing about building things,
            learning things, and occasionally breaking things.
          </p>
        </div>
      </div>
    </section>

    <SiteDivider />

    <section
      id="articles"
      class="section surface articles"
      :aria-busy="isLoading"
    >
      <div class="container">
        <header class="section-heading">
          <p class="eyebrow">The journal</p>

          <h2>Latest writing</h2>

          <p class="text-muted">
            Thoughts and stories, from the terminal and beyond.
          </p>
        </header>

        <ArticleSkeleton v-if="isLoading" />

        <div v-else-if="hasError" class="article-state">
          <BaseAlert variant="danger" title="Unable to load articles">
            Something went wrong while retrieving the latest articles. Please
            try again.
          </BaseAlert>

          <BaseButton variant="secondary" @click="refresh()">
            Try again
          </BaseButton>
        </div>

        <div v-else-if="!posts.length" class="empty-state">
          <h3>Nothing published just yet.</h3>

          <p class="text-muted">
            New writing will appear here when it's ready. Check back soon!
          </p>
        </div>

        <div v-else class="article-list">
          <FeaturedArticle v-if="featuredPost" :post="featuredPost" />

          <ArticleGrid v-if="remainingPosts.length" :posts="remainingPosts" />
        </div>
      </div>
    </section>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.blog-hero {
  padding-block: clamp(2.5rem, 5vw, 4.5rem);
  background: var(--color-blush);
}

.hero-copy {
  max-width: 900px;
  margin-inline: auto;
  text-align: center;
}

.hero-copy .eyebrow {
  margin-bottom: var(--space-5);
}

.hero-copy h1 {
  margin-bottom: var(--space-6);
}

.hero-copy h1 span {
  display: block;
  color: var(--color-primary);
  font-style: italic;
  font-weight: 500;
}

.hero-copy .lede {
  max-width: 600px;
  margin-inline: auto;
  margin-bottom: 0;
}

.section-heading {
  margin-bottom: var(--space-8);
}

.section-heading .eyebrow {
  margin-bottom: var(--space-2);
}

.section-heading h2 {
  margin-bottom: var(--space-3);
}

.articles {
  min-height: 240px;
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.article-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.article-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.article-state > :first-child {
  width: 100%;
}

.empty-state {
  text-align: center;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
  padding: var(--space-12) var(--space-6);
  background: var(--color-surface-raised);
}

.empty-state h3 {
  margin-bottom: var(--space-3);
}

.empty-state p {
  margin-bottom: 0;
}
</style>
