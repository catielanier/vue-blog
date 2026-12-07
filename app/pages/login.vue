<script setup lang="ts">
import AuthPanel from "../components/layout/AuthPanel.vue";
import BaseAlert from "../components/ui/BaseAlert.vue";
import BaseButton from "../components/ui/BaseButton.vue";
import PasswordInput from "../components/ui/PasswordInput.vue";

import { validateEmail, validateLoginPassword } from "../utils/auth-validation";

import { getAuthErrorMessage } from "../utils/auth-error";
import { safeRedirect } from "../utils/redirect";

definePageMeta({
  middleware: "guest",
});

useSeoMeta({
  title: "Sign in | Catie Lanier",
  robots: "noindex, nofollow",
});

const route = useRoute();
const auth = useAuth();

const { busy } = auth;

const email = ref("");
const password = ref("");

const submitted = ref(false);
const submitting = ref(false);
const formError = ref("");

const emailError = computed(() =>
  submitted.value ? validateEmail(email.value) : null,
);

const passwordError = computed(() =>
  submitted.value ? validateLoginPassword(password.value) : null,
);

const destination = computed(() => safeRedirect(route.query.redirect));

const registrationDestination = computed(() => ({
  path: "/sign-up",
  query: destination.value === "/" ? {} : { redirect: destination.value },
}));

const loginNotice = computed(() => {
  switch (route.query.reason) {
    case "email-changed":
      return "Your email address has been updated. Please sign in using your new email address.";

    case "password-changed":
      return "Your password has been updated. Please sign in using your new password.";

    case "session-expired":
      return "Your session has expired. Please sign in again.";

    default:
      return "";
  }
});

const loginNoticeVariant = computed(() =>
  route.query.reason === "session-expired" ? "warning" : "success",
);

async function submit(): Promise<void> {
  if (submitting.value || busy.value) {
    return;
  }

  submitted.value = true;
  formError.value = "";

  if (emailError.value || passwordError.value) {
    return;
  }

  submitting.value = true;

  try {
    await auth.login({
      email: email.value.trim().toLowerCase(),
      password: password.value,
    });

    password.value = "";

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
    title="Welcome back."
    description="Sign in to your account and join the conversation."
  >
    <form novalidate :aria-busy="submitting" @submit.prevent="submit">
      <BaseAlert
        v-if="loginNotice && !formError"
        :variant="loginNoticeVariant"
        class="login-alert"
      >
        {{ loginNotice }}
      </BaseAlert>

      <BaseAlert v-if="formError" variant="danger" class="login-alert">
        {{ formError }}
      </BaseAlert>

      <div class="form-field">
        <label for="login-email"> Email address </label>

        <input
          id="login-email"
          v-model="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          :aria-invalid="Boolean(emailError)"
          :aria-describedby="emailError ? 'login-email-error' : undefined"
          :disabled="submitting"
          required
        />

        <span v-if="emailError" id="login-email-error" class="form-error">
          {{ emailError }}
        </span>
      </div>

      <div class="form-field">
        <label for="login-password"> Password </label>

        <PasswordInput
          id="login-password"
          v-model="password"
          autocomplete="current-password"
          :invalid="Boolean(passwordError)"
          :described-by="passwordError ? 'login-password-error' : undefined"
          :disabled="submitting"
        />

        <span v-if="passwordError" id="login-password-error" class="form-error">
          {{ passwordError }}
        </span>
      </div>

      <BaseButton type="submit" block :loading="submitting" :disabled="busy">
        {{ submitting ? "Signing in..." : "Sign in" }}
      </BaseButton>
    </form>

    <template #footer>
      <p>
        New around here?

        <NuxtLink :to="registrationDestination"> Create an account </NuxtLink>
      </p>
    </template>
  </AuthPanel>
</template>

<style scoped>
.login-alert {
  margin-bottom: var(--space-5);
}
</style>
