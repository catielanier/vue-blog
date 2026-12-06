<script setup lang="ts">
import type { CurrentUser } from "../../types/user";

import SettingsPanel from "./SettingsPanel.vue";
import BaseAlert from "../ui/BaseAlert.vue";
import BaseButton from "../ui/BaseButton.vue";
import PasswordInput from "../ui/PasswordInput.vue";

import {
  validateEmail,
  validateLoginPassword,
} from "../../utils/auth-validation";

import { getAccountErrorMessage, hasEmailChanged } from "../../utils/account";

const props = defineProps<{
  user: CurrentUser;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  changed: [];
  busy: [value: boolean];
}>();

const usersApi = useUsers();

const email = ref("");
const currentPassword = ref("");

const submitting = ref(false);
const submitted = ref(false);
const errorMessage = ref("");

const emailError = computed(() => {
  if (!submitted.value) {
    return null;
  }

  const validation = validateEmail(email.value);

  if (validation) {
    return validation;
  }

  if (!hasEmailChanged(props.user.email, email.value)) {
    return "Enter a different email address.";
  }

  return null;
});

const passwordError = computed(() =>
  submitted.value ? validateLoginPassword(currentPassword.value) : null,
);

async function submit(): Promise<void> {
  if (submitting.value || props.disabled) {
    return;
  }

  submitted.value = true;
  errorMessage.value = "";

  if (emailError.value || passwordError.value) {
    return;
  }

  submitting.value = true;
  emit("busy", true);

  try {
    await usersApi.changeEmail({
      email: email.value.trim().toLowerCase(),
      currentPassword: currentPassword.value,
    });

    email.value = "";
    currentPassword.value = "";

    emit("changed");
  } catch (error) {
    errorMessage.value = getAccountErrorMessage(error);
  } finally {
    submitting.value = false;
    emit("busy", false);
  }
}
</script>

<template>
  <SettingsPanel
    title="Email address"
    description="Manage the email associated with your account."
  >
    <form
      class="settings-form"
      novalidate
      :aria-busy="submitting"
      @submit.prevent="submit"
    >
      <div class="current-value">
        <span>Current email</span>
        <strong>{{ user.email }}</strong>
      </div>

      <BaseAlert v-if="errorMessage" variant="danger">
        {{ errorMessage }}
      </BaseAlert>

      <div class="form-field">
        <label for="new-email"> New email address </label>

        <input
          id="new-email"
          v-model="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          :disabled="submitting || disabled"
          :aria-invalid="Boolean(emailError)"
          :aria-describedby="emailError ? 'new-email-error' : undefined"
          required
        />

        <span v-if="emailError" id="new-email-error" class="form-error">
          {{ emailError }}
        </span>
      </div>

      <div class="form-field">
        <label for="email-current-password"> Current password </label>

        <PasswordInput
          id="email-current-password"
          v-model="currentPassword"
          autocomplete="current-password"
          :invalid="Boolean(passwordError)"
          :disabled="submitting || disabled"
          :described-by="passwordError ? 'email-password-error' : undefined"
        />

        <span v-if="passwordError" id="email-password-error" class="form-error">
          {{ passwordError }}
        </span>
      </div>

      <BaseAlert variant="info">
        Changing your email will sign you out of all devices. You'll need to
        sign in using your new email address.
      </BaseAlert>

      <div class="settings-actions">
        <BaseButton type="submit" :loading="submitting" :disabled="disabled">
          Update email
        </BaseButton>
      </div>
    </form>
  </SettingsPanel>
</template>
