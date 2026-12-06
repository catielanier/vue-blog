<template>
  <div class="article-skeleton" role="status" aria-label="Loading articles">
    <div class="skeleton-featured" aria-hidden="true">
      <div class="skeleton-image" />

      <div class="skeleton-content">
        <span class="skeleton-line short" />
        <span class="skeleton-line heading" />
        <span class="skeleton-line heading medium" />
        <span class="skeleton-line" />
        <span class="skeleton-line medium" />
      </div>
    </div>

    <div class="skeleton-grid" aria-hidden="true">
      <div v-for="index in 3" :key="index" class="skeleton-card">
        <div class="skeleton-image" />

        <div class="skeleton-content">
          <span class="skeleton-line short" />
          <span class="skeleton-line heading" />
          <span class="skeleton-line" />
          <span class="skeleton-line medium" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.article-skeleton {
  display: grid;
  gap: var(--space-8);
}

.skeleton-featured,
.skeleton-card {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface-raised);
}

.skeleton-featured {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.skeleton-image {
  min-height: 180px;
  background: var(--color-blush);
}

.skeleton-featured .skeleton-image {
  min-height: 320px;
}

.skeleton-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-8);
}

.skeleton-line {
  display: block;
  height: 14px;
  width: 100%;
  border-radius: var(--radius-full);
  background: var(--color-blush);
  animation: pulse 1.5s ease-in-out infinite alternate;
}

.skeleton-line.heading {
  height: 24px;
}

.skeleton-line.medium {
  width: 75%;
}

.skeleton-line.short {
  width: 35%;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1rem, 2.5vw, 2rem);
}

@keyframes pulse {
  from {
    opacity: 1;
  }

  to {
    opacity: 0.45;
  }
}

@media (max-width: 1024px) {
  .skeleton-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .skeleton-featured {
    grid-template-columns: 1fr;
  }

  .skeleton-featured .skeleton-image {
    min-height: 200px;
  }
}

@media (max-width: 640px) {
  .skeleton-grid {
    grid-template-columns: 1fr;
  }
}
</style>
