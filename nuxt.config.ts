export default defineNuxtConfig({
  compatibilityDate: "2026-12-06",

  ssr: true,

  devtools: {
    enabled: true,
  },

  modules: ["@nuxt/eslint"],

  typescript: {
    strict: true,
  },

  css: [
    "~/assets/css/tokens.css",
    "~/assets/css/typography.css",
    "~/assets/css/main.css",
    "~/assets/css/markdown.css",
    "~/assets/css/account.css",
    "~/assets/css/editor.css",
  ],

  runtimeConfig: {
    public: {
      apiBase: "",
      siteUrl: "https://blog.catielanier.ca",
      portfolioUrl: "https://catielanier.ca",
    },
  },

  routeRules: {
    "/admin": {
      ssr: false,
    },

    "/admin/**": {
      ssr: false,
    },

    "/profile": {
      ssr: false,
    },

    "/login": {
      ssr: false,
    },

    "/sign-up": {
      ssr: false,
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: "en-CA",
      },

      title: "Blog | Catie Lanier",

      meta: [
        {
          name: "description",
          content:
            "Writing about software engineering, technology, creativity, and life.",
        },
        {
          name: "theme-color",
          content: "#6b4e5c",
        },
      ],

      link: [
        {
          rel: "icon",
          type: "image/x-icon",
          href: "/favicon.ico",
        },
        {
          rel: "preconnect",
          href: "https://fonts.googleapis.com",
        },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Work+Sans:ital,wght@0,100..900;1,100..900&display=swap",
        },
      ],
    },
  },
});
