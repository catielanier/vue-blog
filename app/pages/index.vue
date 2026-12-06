<script setup lang="ts">
import SiteDivider from "../components/layout/SiteDivider.vue";

useSeoMeta({
  title: "Blog | Catie Lanier",
  description:
    "Writing about software engineering, technology, creativity, and life.",
});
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

    <section id="articles" class="section surface articles">
      <div class="container">
        <header class="section-heading">
          <p class="eyebrow">The journal</p>

          <h2>Latest writing</h2>

          <p class="text-muted">
            Thoughts and stories, from the terminal and beyond.
          </p>
        </header>
      </div>
    </section>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.blog-hero {
  padding-block: clamp(3rem, 8vw, 7rem);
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
}
</style>
