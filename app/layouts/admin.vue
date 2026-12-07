<script setup lang="ts">
import SiteHeader from "../components/layout/SiteHeader.vue";
import SiteFooter from "../components/layout/SiteFooter.vue";
import WritingDeskNav from "../components/admin/WritingDeskNav.vue";
</script>

<template>
  <div class="admin-layout">
    <a href="#main-content" class="skip-link"> Skip to content </a>

    <SiteHeader />

    <WritingDeskNav />

    <main id="main-content" class="admin-main">
      <slot />
    </main>

    <SiteFooter />
  </div>
</template>

<style scoped>
.admin-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.admin-main {
  flex: 1;
  min-width: 0;
}
</style>
