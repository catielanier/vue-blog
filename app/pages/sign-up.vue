<script setup lang="ts">
import AuthPanel from "../components/layout/AuthPanel.vue";
import BaseAlert from "../components/ui/BaseAlert.vue";
import BaseButton from "../components/ui/BaseButton.vue";
import PasswordInput from "../components/ui/PasswordInput.vue";

import {
  validateEmail,
  validateUsername,
  validatePassword,
  validatePasswordConfirmation,
} from "../utils/auth-validation";

import { getAuthErrorMessage } from "../utils/auth-error";
import { safeRedirect } from "../utils/redirect";

definePageMeta({
  middleware: "guest",
});

useSeoMeta({
  title: "Create an account | Catie Lanier",
  robots: "noindex, nofollow",
});

const route = useRoute();
const auth = useAuth();

const { busy } = auth;

const username = ref("");
const email = ref("");
const password = ref("");
const confirmation = ref("");

const submitted = ref(false);
const submitting = ref(false);
const formError = ref("");

const usernameError = computed(() =>
  submitted.value ? validateUsername(username.value) : null,
);

const emailError = computed(() =>
  submitted.value ? validateEmail(email.value) : null,
);

const passwordError = computed(() =>
  submitted.value ? validatePassword(password.value) : null,
);

const confirmationError = computed(() =>
  submitted.value
    ? validatePasswordConfirmation(password.value, confirmation.value)
    : null,
);

const destination = computed(() => safeRedirect(route.query.redirect));

const loginDestination = computed(() => ({
  path: "/login",
  query: destination.value === "/" ? {} : { redirect: destination.value },
}));

async function submit(): Promise<void> {
  if (submitting.value || busy.value) {
    return;
  }

  submitted.value = true;
  formError.value = "";

  if (
    usernameError.value ||
    emailError.value ||
    passwordError.value ||
    confirmationError.value
  ) {
    return;
  }

  submitting.value = true;

  try {
    await auth.register({
      username: username.value.trim(),
      email: email.value.trim().toLowerCase(),
      password: password.value,
    });

    password.value = "";
    confirmation.value = "";

    await navigateTo(destination.value, {
      replace: true,
    });
  } catch (error) {
    formError.value = getAuthErrorMessage(error);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <AuthPanel
    title="Join the conversation."
    description="Create an account to leave comments and take part in discussions."
  >
    <form novalidate :aria-busy="submitting" @submit.prevent="submit">
      <BaseAlert v-if="formError" variant="danger" class="registration-alert">
        {{ formError }}
      </BaseAlert>

      <div class="form-field">
        <label for="registration-username"> Username </label>

        <input
          id="registration-username"
          v-model="username"
          type="text"
          autocomplete="username"
          maxlength="40"
          :aria-invalid="Boolean(usernameError)"
          aria-describedby="username-help"
          :disabled="submitting"
          required
        />

        <span
          id="username-help"
          :class="usernameError ? 'form-error' : 'form-help'"
        >
          {{
            usernameError ?? "This is the name displayed beside your comments."
          }}
        </span>
      </div>

      <div class="form-field">
        <label for="registration-email"> Email address </label>

        <input
          id="registration-email"
          v-model="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          :aria-invalid="Boolean(emailError)"
          aria-describedby="email-help"
          :disabled="submitting"
          required
        />

        <span id="email-help" :class="emailError ? 'form-error' : 'form-help'">
          {{ emailError ?? "Your email address is not displayed publicly." }}
        </span>
      </div>

      <div class="form-field">
        <label for="registration-password"> Password </label>

        <PasswordInput
          id="registration-password"
          v-model="password"
          autocomplete="new-password"
          :invalid="Boolean(passwordError)"
          described-by="password-help"
          :disabled="submitting"
        />

        <span
          id="password-help"
          :class="passwordError ? 'form-error' : 'form-help'"
        >
          {{ passwordError ?? "Use at least 12 characters." }}
        </span>
      </div>

      <div class="form-field">
        <label for="registration-confirmation"> Confirm password </label>

        <PasswordInput
          id="registration-confirmation"
          v-model="confirmation"
          autocomplete="new-password"
          :invalid="Boolean(confirmationError)"
          :described-by="confirmationError ? 'confirmation-error' : undefined"
          :disabled="submitting"
        />

        <span
          v-if="confirmationError"
          id="confirmation-error"
          class="form-error"
        >
          {{ confirmationError }}
        </span>
      </div>

      <BaseButton type="submit" block :loading="submitting" :disabled="busy">
        {{ submitting ? "Creating account..." : "Create account" }}
      </BaseButton>
    </form>

    <template #footer>
      <p>
        Already have an account?

        <NuxtLink :to="loginDestination"> Sign in </NuxtLink>
      </p>
    </template>
  </AuthPanel>
</template>

<style scoped>
.registration-alert {
  margin-bottom: var(--space-5);
}
</style>
