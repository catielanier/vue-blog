<script setup lang="ts">
const props = defineProps<{
  src: string | null;
  alt: string;
}>();

const failed = ref(false);

watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);
</script>

<template>
  <figure v-if="src && !failed" class="article-header-image">
    <img
      :src="src"
      :alt="alt"
      loading="eager"
      fetchpriority="high"
      decoding="async"
      @error="failed = true"
    />
  </figure>
</template>

<style scoped>
.article-header-image {
  max-width: 1000px;
  margin: var(--space-8) auto 0;

  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);

  background: var(--color-surface-raised);
  overflow: hidden;

  box-shadow: var(--shadow-sm);
}

.article-header-image img {
  width: 100%;
  max-height: 600px;
  height: auto;
  object-fit: contain;
}
</style>
