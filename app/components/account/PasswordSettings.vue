<script setup lang="ts">
import SettingsPanel from "./SettingsPanel.vue";
import BaseAlert from "../ui/BaseAlert.vue";
import BaseButton from "../ui/BaseButton.vue";
import PasswordInput from "../ui/PasswordInput.vue";

import {
  validatePassword,
  validateLoginPassword,
  validatePasswordConfirmation,
} from "../../utils/auth-validation";

import { getAccountErrorMessage } from "../../utils/account";

const props = defineProps<{
  disabled?: boolean;
}>();

const emit = defineEmits<{
  changed: [];
  busy: [value: boolean];
}>();

const usersApi = useUsers();

const currentPassword = ref("");
const newPassword = ref("");
const confirmation = ref("");

const submitting = ref(false);
const submitted = ref(false);
const errorMessage = ref("");

const currentPasswordError = computed(() =>
  submitted.value ? validateLoginPassword(currentPassword.value) : null,
);

const newPasswordError = computed(() => {
  if (!submitted.value) {
    return null;
  }

  const validation = validatePassword(newPassword.value);

  if (validation) {
    return validation;
  }

  if (newPassword.value === currentPassword.value) {
    return "Choose a different password.";
  }

  return null;
});

const confirmationError = computed(() =>
  submitted.value
    ? validatePasswordConfirmation(newPassword.value, confirmation.value)
    : null,
);

async function submit(): Promise<void> {
  if (submitting.value || props.disabled) {
    return;
  }

  submitted.value = true;
  errorMessage.value = "";

  if (
    currentPasswordError.value ||
    newPasswordError.value ||
    confirmationError.value
  ) {
    return;
  }

  submitting.value = true;
  emit("busy", true);

  try {
    await usersApi.changePassword({
      currentPassword: currentPassword.value,
      newPassword: newPassword.value,
    });

    currentPassword.value = "";
    newPassword.value = "";
    confirmation.value = "";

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
    title="Password"
    description="Keep your account secure with a strong, unique password."
  >
    <form
      class="settings-form"
      novalidate
      :aria-busy="submitting"
      @submit.prevent="submit"
    >
      <BaseAlert v-if="errorMessage" variant="danger">
        {{ errorMessage }}
      </BaseAlert>

      <div class="form-field">
        <label for="security-current-password"> Current password </label>

        <PasswordInput
          id="security-current-password"
          v-model="currentPassword"
          autocomplete="current-password"
          :disabled="submitting || disabled"
          :invalid="Boolean(currentPasswordError)"
          :described-by="
            currentPasswordError ? 'security-current-error' : undefined
          "
        />

        <span
          v-if="currentPasswordError"
          id="security-current-error"
          class="form-error"
        >
          {{ currentPasswordError }}
        </span>
      </div>

      <div class="form-field">
        <label for="security-new-password"> New password </label>

        <PasswordInput
          id="security-new-password"
          v-model="newPassword"
          autocomplete="new-password"
          :disabled="submitting || disabled"
          :invalid="Boolean(newPasswordError)"
          described-by="security-password-help"
        />

        <span
          id="security-password-help"
          :class="newPasswordError ? 'form-error' : 'form-help'"
        >
          {{ newPasswordError ?? "Use at least 12 characters." }}
        </span>
      </div>

      <div class="form-field">
        <label for="security-confirmation"> Confirm new password </label>

        <PasswordInput
          id="security-confirmation"
          v-model="confirmation"
          autocomplete="new-password"
          :disabled="submitting || disabled"
          :invalid="Boolean(confirmationError)"
          :described-by="
            confirmationError ? 'security-confirmation-error' : undefined
          "
        />

        <span
          v-if="confirmationError"
          id="security-confirmation-error"
          class="form-error"
        >
          {{ confirmationError }}
        </span>
      </div>

      <BaseAlert variant="info">
        Changing your password will sign you out of all devices. You'll need to
        sign in again using your new password.
      </BaseAlert>

      <div class="settings-actions">
        <BaseButton type="submit" :loading="submitting" :disabled="disabled">
          Change password
        </BaseButton>
      </div>
    </form>
  </SettingsPanel>
</template>
