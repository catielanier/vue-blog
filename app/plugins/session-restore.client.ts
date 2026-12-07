export default defineNuxtPlugin({
  name: "session-restore",

  dependsOn: ["auth-session"],

  setup(nuxtApp) {
    nuxtApp.hook("app:mounted", async () => {
      const auth = await nuxtApp.runWithContext(() => useAuth());

      await auth.restore();
    });
  },
});
