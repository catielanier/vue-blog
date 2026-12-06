<script setup lang="ts">
import SiteHeader from "../components/layout/SiteHeader.vue";
import SiteFooter from "../components/layout/SiteFooter.vue";
</script>

<template>
  <div class="site">
    <a href="#main-content" class="skip-link"> Skip to content </a>

    <SiteHeader />

    <main id="main-content" tabindex="-1" class="site-main">
      <slot />
    </main>

    <SiteFooter />
  </div>
</template>

<style scoped>
.site {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
}

.site-main {
  flex: 1;
  min-width: 0;
}

.site-main:focus {
  outline: none;
}
</style>
