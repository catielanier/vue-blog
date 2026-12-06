import { createAuthSession } from "../utils/auth-session";

export default defineNuxtPlugin({
  name: "auth-session",

  setup() {
    return {
      provide: {
        authSession: createAuthSession(),
      },
    };
  },
});
