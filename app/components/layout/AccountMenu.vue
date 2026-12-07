<script setup lang="ts">
import { getAuthErrorMessage } from "../../utils/auth-error";

const auth = useAuth();
const route = useRoute();

const { user, status, busy, isAuthenticated, isAuthor, isAdmin } = auth;

const menu = ref<HTMLDetailsElement | null>(null);
const logoutError = ref("");

const loginDestination = computed(() => ({
  path: "/login",

  query:
    route.path === "/login" ||
    route.path === "/sign-up" ||
    route.fullPath === "/"
      ? {}
      : {
          redirect: route.fullPath,
        },
}));

function closeMenu(): void {
  if (menu.value) {
    menu.value.open = false;
  }
}

function handleOutsideClick(event: MouseEvent): void {
  if (
    event.target instanceof Node &&
    menu.value &&
    !menu.value.contains(event.target)
  ) {
    closeMenu();
  }
}

const editorHasUnsavedChanges = useState<boolean>(
  "editor:unsaved",
  () => false,
);

const editorOperationPending = useState<boolean>("editor:pending", () => false);

function handleEscape(event: KeyboardEvent): void {
  if (event.key !== "Escape" || !menu.value?.open) {
    return;
  }

  closeMenu();

  menu.value?.querySelector("summary")?.focus();
}

async function signOut(): Promise<void> {
  if (editorOperationPending.value) {
    return;
  }

  if (
    editorHasUnsavedChanges.value &&
    !window.confirm("You have unsaved article changes. Sign out anyway?")
  ) {
    return;
  }

  logoutError.value = "";

  try {
    await auth.logout();

    closeMenu();

    if (
      route.path === "/profile" ||
      route.path === "/admin" ||
      route.path.startsWith("/admin/")
    ) {
      await navigateTo("/");
    }
  } catch (error) {
    logoutError.value = getAuthErrorMessage(error);
  }
}

async function retrySession(): Promise<void> {
  try {
    await auth.refresh();
  } catch {
    // The session state is managed by useAuth.
  }
}

watch(
  () => route.fullPath,
  () => {
    closeMenu();
    logoutError.value = "";
  },
);

onMounted(() => {
  document.addEventListener("click", handleOutsideClick);
  document.addEventListener("keydown", handleEscape);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleOutsideClick);
  document.removeEventListener("keydown", handleEscape);
});
</script>

<template>
  <div class="account-navigation">
    <div v-if="status === 'unknown'" class="account-placeholder" role="status">
      <span class="sr-only"> Checking session </span>
    </div>

    <details
      v-else-if="isAuthenticated && user"
      ref="menu"
      class="account-menu"
    >
      <summary class="account-trigger">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </svg>

        <span class="account-name">
          {{ user.username }}
        </span>

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class="chevron"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>

      <div class="account-dropdown">
        <div class="account-details">
          <strong>{{ user.username }}</strong>
          <span>{{ user.email }}</span>
        </div>

        <div class="account-actions">
          <NuxtLink to="/profile" class="account-link" @click="closeMenu">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="3.5" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>

            My account
          </NuxtLink>

          <NuxtLink
            v-if="isAuthor"
            to="/admin"
            class="account-link"
            @click="closeMenu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="9" rx="1" />
              <rect x="14" y="3" width="7" height="5" rx="1" />
              <rect x="14" y="12" width="7" height="9" rx="1" />
              <rect x="3" y="16" width="7" height="5" rx="1" />
            </svg>

            Writing Desk
          </NuxtLink>

          <NuxtLink
            v-if="isAuthor"
            to="/admin/posts/new"
            class="account-link"
            @click="closeMenu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>

            New article
          </NuxtLink>

          <NuxtLink
            v-if="isAdmin"
            to="/admin/comments"
            class="account-link"
            @click="closeMenu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z" />
              <path d="M9 10h6M9 14h4" />
            </svg>

            Moderate comments
          </NuxtLink>

          <NuxtLink
            v-if="isAdmin"
            to="/admin/tags"
            class="account-link"
            @click="closeMenu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M20 13.5 13.5 20a2 2 0 0 1-2.8 0L3 12.3V3h9.3L20 10.7a2 2 0 0 1 0 2.8Z"
              />
              <circle cx="7.5" cy="7.5" r="1" />
            </svg>

            Manage tags
          </NuxtLink>

          <div class="account-separator" />

          <button
            type="button"
            class="logout-button"
            :disabled="busy || editorOperationPending"
            @click="signOut"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
              <path d="M15 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5" />
            </svg>

            {{ busy ? "Signing out..." : "Sign out" }}
          </button>

          <p v-if="logoutError" class="form-error" role="alert">
            {{ logoutError }}
          </p>
        </div>
      </div>
    </details>

    <button
      v-else-if="status === 'unavailable'"
      type="button"
      class="sign-in-link"
      @click="retrySession"
    >
      Reconnect
    </button>

    <NuxtLink v-else :to="loginDestination" class="sign-in-link">
      Sign in
    </NuxtLink>
  </div>
</template>

<style scoped>
.account-navigation {
  position: relative;
  min-width: 80px;
}

.account-placeholder {
  width: 80px;
  height: 34px;
  border-radius: var(--radius-sm);
  background: rgba(255, 249, 245, 0.12);
}

.sign-in-link,
.account-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);

  min-height: 34px;
  padding: var(--space-2) var(--space-3);

  border: 1px solid #a98c9a;
  border-radius: var(--radius-sm);

  background: transparent;
  color: var(--color-cream);

  font-size: var(--font-size-sm);
  font-weight: 500;
  line-height: 1.4;
  text-decoration: none;

  transition: background var(--transition-fast);
}

.sign-in-link:hover,
.account-trigger:hover {
  background: var(--color-primary-hover);
  color: var(--color-cream);
}

.account-trigger {
  cursor: pointer;
  list-style: none;
}

.account-trigger::-webkit-details-marker {
  display: none;
}

.account-trigger::marker {
  content: "";
}

.account-trigger svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.account-name {
  max-width: 120px;

  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.account-menu[open] .account-trigger {
  color: var(--color-primary);
  background: var(--color-surface);
}

.account-menu[open] .chevron {
  transform: rotate(180deg);
}

.account-dropdown {
  position: absolute;
  top: calc(100% + var(--space-3));
  right: 0;
  z-index: 100;

  min-width: 240px;
  max-width: min(300px, 80vw);

  padding: var(--space-2);

  background: var(--color-surface-raised);
  color: var(--color-text);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  box-shadow: var(--shadow-lg);
}

.account-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  padding: var(--space-3);

  border-bottom: 1px solid var(--color-border);
}

.account-details strong {
  overflow-wrap: anywhere;
  font-size: var(--font-size-sm);
}

.account-details span {
  overflow-wrap: anywhere;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.account-actions {
  display: grid;
  gap: var(--space-1);
  padding-top: var(--space-2);
}

.account-link {
  display: flex;
  align-items: center;
  gap: var(--space-3);

  padding: var(--space-2) var(--space-3);

  border-radius: var(--radius-sm);

  color: var(--color-primary);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}

.account-link:hover {
  background: var(--color-blush);
  color: var(--color-primary-hover);
}

.account-link svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.account-separator {
  height: 1px;
  margin-block: var(--space-1);
  background: var(--color-border);
}

.logout-button {
  width: 100%;
  padding: var(--space-2) var(--space-3);

  background: transparent;
  color: var(--color-danger);

  border: 0;
  border-radius: var(--radius-sm);

  text-align: left;
  font-size: var(--font-size-sm);
}

.logout-button:hover {
  background: var(--color-danger-bg);
}

.logout-button {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.logout-button svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.account-actions .form-error {
  padding: var(--space-2);
  margin: 0;
}

@media (max-width: 640px) {
  .account-dropdown {
    right: 50%;
    transform: translateX(50%);
  }
}
</style>
