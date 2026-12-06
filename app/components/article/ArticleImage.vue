<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src: string | null;
    eager?: boolean;
  }>(),
  {
    eager: false,
  },
);

const emit = defineEmits<{
  unavailable: [];
}>();

const failed = ref(false);

watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);

function handleError(): void {
  failed.value = true;
  emit("unavailable");
}
</script>

<template>
  <div v-if="src && !failed" class="article-image">
    <img
      :src="src"
      alt=""
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
      @error="handleError"
    />
  </div>
</template>

<style scoped>
.article-image {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--color-blush);
}

.article-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
