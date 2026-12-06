<script setup lang="ts">
import type { CurrentUser } from "../types/user";

import AccountIdentity from "../components/account/AccountIdentity.vue";
import ProfileSettings from "../components/account/ProfileSettings.vue";
import EmailSettings from "../components/account/EmailSettings.vue";
import PasswordSettings from "../components/account/PasswordSettings.vue";

import SiteDivider from "../components/layout/SiteDivider.vue";
import BaseAlert from "../components/ui/BaseAlert.vue";
import BaseButton from "../components/ui/BaseButton.vue";

definePageMeta({
  middleware: "auth",
});

useSeoMeta({
  title: "Account settings | Catie Lanier",
  robots: "noindex, nofollow",
});

const auth = useAuth();

const { user, status, isAuthenticated } = auth;

const activeOperation = ref<"profile" | "email" | "password" | null>(null);

const signingOut = ref(false);

function setOperation(
  operation: "profile" | "email" | "password",
  busy: boolean,
): void {
  if (busy) {
    activeOperation.value = operation;
  } else if (activeOperation.value === operation) {
    activeOperation.value = null;
  }
}

function handleProfileUpdate(updatedUser: CurrentUser): void {
  auth.updateCurrentUser(updatedUser);
}

async function handleSecurityChange(
  reason: "email-changed" | "password-changed",
): Promise<void> {
  signingOut.value = true;

  try {
    await auth.logout();
  } catch {
    // The successful account mutation has already
    // revoked all server-side sessions.
    // Cookie cleanup is best-effort here.
  } finally {
    auth.clearSession();
  }

  await navigateTo(
    {
      path: "/login",
      query: {
        reason,
        redirect: "/profile",
      },
    },
    {
      replace: true,
    },
  );
}

watch(isAuthenticated, (authenticated) => {
  if (!authenticated && status.value === "anonymous" && !signingOut.value) {
    return navigateTo({
      path: "/login",
      query: {
        reason: "session-expired",
        redirect: "/profile",
      },
    });
  }
});

async function signInAgain(): Promise<void> {
  await navigateTo({
    path: "/login",
    query: {
      redirect: "/profile",
    },
  });
}
</script>

<template>
  <div class="profile-page">
    <header class="profile-hero">
      <div class="container">
        <NuxtLink to="/#articles" class="back-link">
          <span aria-hidden="true">←</span>
          All writing
        </NuxtLink>

        <p class="eyebrow">Your account</p>

        <h1>Account settings</h1>

        <p class="lede">Manage your profile, email address and password.</p>
      </div>
    </header>

    <SiteDivider />

    <section class="section surface profile-section">
      <div class="container">
        <div class="settings-container">
          <div v-if="signingOut" class="account-state" role="status">
            <p>Your account has been updated. Returning to sign in...</p>
          </div>

          <template v-else-if="isAuthenticated && user">
            <AccountIdentity :user="user" />

            <ProfileSettings
              :user="user"
              :disabled="
                activeOperation !== null && activeOperation !== 'profile'
              "
              @updated="handleProfileUpdate"
              @busy="setOperation('profile', $event)"
            />

            <div class="security-grid">
              <EmailSettings
                :user="user"
                :disabled="
                  activeOperation !== null && activeOperation !== 'email'
                "
                @changed="handleSecurityChange('email-changed')"
                @busy="setOperation('email', $event)"
              />

              <PasswordSettings
                :disabled="
                  activeOperation !== null && activeOperation !== 'password'
                "
                @changed="handleSecurityChange('password-changed')"
                @busy="setOperation('password', $event)"
              />
            </div>
          </template>

          <div
            v-else-if="status === 'unknown'"
            class="account-state"
            role="status"
          >
            Loading your account...
          </div>

          <div v-else class="account-state">
            <BaseAlert variant="warning">
              Please sign in to manage your account.
            </BaseAlert>

            <BaseButton @click="signInAgain"> Sign in </BaseButton>
          </div>
        </div>
      </div>
    </section>

    <SiteDivider inverse />
  </div>
</template>

<style scoped>
.profile-hero {
  padding-block: clamp(1.5rem, 4vw, 3rem);
  background: var(--color-blush);
}

.profile-hero .eyebrow {
  margin-bottom: var(--space-3);
}

.profile-hero h1 {
  margin-bottom: var(--space-4);
}

.profile-hero .lede {
  margin-bottom: 0;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  margin-bottom: var(--space-6);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.profile-section {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.settings-container {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  max-width: 1000px;
  margin-inline: auto;
}

.security-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  gap: var(--space-6);
  align-items: stretch;
}

.account-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);

  padding: var(--space-8);
  text-align: center;
}

.account-state p {
  margin-bottom: 0;
}

@media (max-width: 768px) {
  .security-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
