import { safeRedirect } from "../utils/redirect";

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) {
    return;
  }

  const auth = useAuth();

  await auth.restore();

  if (auth.isAuthenticated.value) {
    return navigateTo(safeRedirect(to.query.redirect), {
      replace: true,
    });
  }
});
