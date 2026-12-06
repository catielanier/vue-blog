<script setup lang="ts">
import AccountMenu from "./AccountMenu.vue";
const config = useRuntimeConfig();
</script>

<template>
  <header class="site-header">
    <div class="container">
      <div class="navigation">
        <NuxtLink to="/" class="brand" aria-label="Catie Lanier Blog home">
          <span class="brand-name"> Catie Lanier </span>

          <span class="brand-label"> Blog </span>
        </NuxtLink>

        <nav class="nav-links" aria-label="Main navigation">
          <NuxtLink to="/"> Writing </NuxtLink>

          <a :href="config.public.portfolioUrl"> Portfolio </a>

          <AccountMenu />
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  padding-block: var(--space-4);
  background: var(--color-blush);
}

.navigation {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-6);
  background: var(--color-mauve);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.brand {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  color: var(--color-cream);
  text-decoration: none;
}

.brand-name {
  font-family: var(--font-heading);
  font-size: 1.875rem;
  font-weight: 700;
  line-height: 1;
}

.brand-label {
  color: var(--color-gold);
  font-size: var(--font-size-xs);
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.nav-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-5);
}

.nav-links > a {
  color: var(--color-gold);
  font-size: var(--font-size-sm);
  font-weight: 600;
  text-decoration: none;
}

.nav-links > a:hover,
.brand:hover {
  color: var(--color-pink);
}

.nav-links .router-link-exact-active {
  text-decoration: underline;
  text-underline-offset: 5px;
}

.navigation a:focus-visible {
  outline-color: var(--color-gold);
}

@media (max-width: 640px) {
  .site-header {
    position: static;
  }

  .navigation {
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-5);
  }

  .nav-links {
    justify-content: center;
  }
}
</style>
