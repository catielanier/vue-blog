<script setup lang="ts">
import type { NuxtError } from "#app";

import SiteHeader from "./components/layout/SiteHeader.vue";
import SiteFooter from "./components/layout/SiteFooter.vue";
import SiteDivider from "./components/layout/SiteDivider.vue";
import BaseButton from "./components/ui/BaseButton.vue";

const props = defineProps<{
  error: NuxtError;
}>();

const isNotFound = computed(() => props.error.statusCode === 404);

const isForbidden = computed(() => props.error.statusCode === 403);

const title = computed(() => {
  if (isNotFound.value) {
    return "A little lost?";
  }

  if (isForbidden.value) {
    return "This space is private.";
  }

  return "Something went wrong.";
});

const description = computed(() => {
  if (isNotFound.value) {
    return "The page you're looking for may have moved, or it may no longer exist.";
  }

  if (isForbidden.value) {
    return "You don't have permission to access this page.";
  }

  return "The blog couldn't complete your request. Please try again.";
});

function returnHome() {
  return clearError({
    redirect: "/",
  });
}

function retry() {
  window.location.reload();
}
</script>

<template>
  <div class="error-page">
    <SiteHeader />

    <main class="error-main">
      <section class="error-content container">
        <p class="eyebrow">Error {{ error.statusCode }}</p>

        <h1>{{ title }}</h1>

        <p class="lede">
          {{ description }}
        </p>

        <div class="error-actions">
          <BaseButton @click="returnHome"> Back to writing </BaseButton>

          <BaseButton
            v-if="!isNotFound && !isForbidden"
            variant="secondary"
            @click="retry"
          >
            Try again
          </BaseButton>
        </div>
      </section>

      <SiteDivider />
    </main>

    <SiteFooter />
  </div>
</template>

<style scoped>
.error-page {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.error-main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
}

.error-content {
  padding-block: clamp(3rem, 8vw, 6rem);
  text-align: center;
}

.error-content .eyebrow {
  margin-bottom: var(--space-4);
}

.error-content h1 {
  margin-bottom: var(--space-5);
}

.error-content .lede {
  max-width: 600px;
  margin-inline: auto;
}

.error-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);

  margin-top: var(--space-8);
}
</style>
