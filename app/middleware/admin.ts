export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) {
    return;
  }

  const auth = useAuth();

  await auth.restore();

  if (auth.status.value === "unavailable") {
    return abortNavigation(
      createError({
        statusCode: 503,
        statusMessage: "Authentication is temporarily unavailable.",
      }),
    );
  }

  if (!auth.isAuthenticated.value) {
    return navigateTo({
      path: "/login",
      query: {
        redirect: to.fullPath,
      },
    });
  }

  if (!auth.isAdmin.value) {
    return abortNavigation(
      createError({
        statusCode: 403,
        statusMessage: "Administrator access required.",
      }),
    );
  }
});
