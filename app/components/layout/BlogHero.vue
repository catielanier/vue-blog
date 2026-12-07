<template>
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
</style>
