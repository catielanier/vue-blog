<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    autocomplete?: "current-password" | "new-password";
    invalid?: boolean;
    describedBy?: string;
    disabled?: boolean;
  }>(),
  {
    autocomplete: "current-password",
    invalid: false,
    describedBy: undefined,
    disabled: false,
  },
);

const model = defineModel<string>({
  required: true,
});

const visible = ref(false);
</script>

<template>
  <div class="password-input">
    <input
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      :autocomplete="autocomplete"
      :aria-invalid="invalid"
      :aria-describedby="describedBy"
      :disabled="disabled"
      required
    />

    <button
      type="button"
      class="visibility-toggle"
      :aria-pressed="visible"
      :aria-label="visible ? 'Hide password' : 'Show password'"
      :disabled="disabled"
      @click="visible = !visible"
    >
      <svg
        v-if="!visible"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>

      <svg
        v-else
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m3 3 18 18" />
        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
        <path d="M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 4" />
        <path d="M6.4 6.4C3.5 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.6-1.6" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.password-input {
  position: relative;
}

.password-input input {
  padding-inline-end: 3rem;
}

.visibility-toggle {
  position: absolute;
  top: 50%;
  right: var(--space-2);

  transform: translateY(-50%);

  display: grid;
  place-items: center;

  width: 36px;
  height: 36px;
  padding: 0;

  border: 0;
  border-radius: var(--radius-sm);

  color: var(--color-primary);
  background: transparent;
}

.visibility-toggle:hover {
  background: var(--color-blush);
}

.visibility-toggle svg {
  width: 19px;
  height: 19px;
}
</style>
