<script setup lang="ts">
const config = useRuntimeConfig();
const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-inner">
        <div class="copyright">
          © 2020–{{ currentYear }} Catie Lanier. All rights reserved.
        </div>

        <div class="footer-links">
          <a :href="config.public.portfolioUrl"> Portfolio </a>

          <span aria-hidden="true">·</span>

          <a
            href="https://github.com/catielanier"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>

          <span aria-hidden="true">·</span>

          <a href="https://nuxt.com" target="_blank" rel="noopener noreferrer">
            Built with Nuxt
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding-block: var(--space-6);
  background: var(--color-blush);
}

.footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-6);
  background: var(--color-mauve);
  color: var(--color-cream);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
}

.footer-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.footer-links a {
  color: var(--color-gold);
  text-decoration: none;
}

.footer-links a:hover {
  color: var(--color-pink);
  text-decoration: underline;
}

.footer-links a:focus-visible {
  outline-color: var(--color-gold);
}

@media (max-width: 768px) {
  .footer-inner {
    flex-direction: column;
    text-align: center;
  }

  .footer-links {
    justify-content: center;
  }
}
</style>
