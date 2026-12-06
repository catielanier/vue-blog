<script setup lang="ts">
import monogram from "../../assets/monogram.png";

withDefaults(
  defineProps<{
    inverse?: boolean;
  }>(),
  {
    inverse: false,
  },
);
</script>

<template>
  <div class="divider-section" :class="{ inverse }" aria-hidden="true">
    <div class="container">
      <div class="divider">
        <span class="divider-line" />

        <img :src="monogram" alt="" width="42" height="42" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.divider-section {
  background: linear-gradient(
    to bottom,
    var(--color-blush),
    var(--color-cream)
  );
}

.divider-section.inverse {
  background: linear-gradient(
    to bottom,
    var(--color-cream),
    var(--color-blush)
  );
}

.divider {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-block: clamp(1.5rem, 4vw, 3rem);
}

.divider-line {
  position: absolute;
  width: 100%;
  height: 1px;

  background: linear-gradient(
    to right,
    transparent,
    var(--color-pink),
    transparent,
    var(--color-pink),
    transparent
  );
}

.divider img {
  position: relative;
  width: 42px;
  height: 42px;
  object-fit: contain;
}
</style>
