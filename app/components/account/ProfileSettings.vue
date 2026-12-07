<script setup lang="ts">
import type { CurrentUser } from "../../types/user";

import SettingsPanel from "./SettingsPanel.vue";
import BaseAlert from "../ui/BaseAlert.vue";
import BaseButton from "../ui/BaseButton.vue";

import { validateUsername } from "../../utils/auth-validation";

import { getAccountErrorMessage } from "../../utils/account";

const props = defineProps<{
  user: CurrentUser;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  updated: [user: CurrentUser];
  busy: [value: boolean];
}>();

const usersApi = useUsers();

const username = ref(props.user.username);

const submitting = ref(false);
const submitted = ref(false);

const errorMessage = ref("");
const successMessage = ref("");

watch(
  () => props.user.username,
  (value) => {
    username.value = value;
  },
);

const usernameError = computed(() =>
  submitted.value ? validateUsername(username.value) : null,
);

const hasChanges = computed(
  () => username.value.trim() !== props.user.username,
);

async function submit(): Promise<void> {
  if (submitting.value || props.disabled || !hasChanges.value) {
    return;
  }

  submitted.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  if (usernameError.value) {
    return;
  }

  submitting.value = true;
  emit("busy", true);

  try {
    const updatedUser = await usersApi.updateProfile({
      username: username.value.trim(),
    });

    emit("updated", updatedUser);

    username.value = updatedUser.username;
    submitted.value = false;

    successMessage.value = "Your profile has been updated.";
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
    title="Your profile"
    description="Choose how your name appears alongside your comments."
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

      <BaseAlert v-if="successMessage" variant="success">
        {{ successMessage }}
      </BaseAlert>

      <div class="form-field">
        <label for="profile-username"> Username </label>

        <input
          id="profile-username"
          v-model="username"
          type="text"
          autocomplete="username"
          maxlength="40"
          :disabled="submitting || disabled"
          :aria-invalid="Boolean(usernameError)"
          aria-describedby="profile-username-help"
          required
        />

        <span
          id="profile-username-help"
          :class="usernameError ? 'form-error' : 'form-help'"
        >
          {{
            usernameError ??
            "Use 3–40 letters, numbers, underscores, periods or hyphens."
          }}
        </span>
      </div>

      <div class="settings-actions">
        <BaseButton
          type="submit"
          :loading="submitting"
          :disabled="!hasChanges || disabled"
        >
          Save profile
        </BaseButton>
      </div>
    </form>
  </SettingsPanel>
</template>
