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

  runtimeConfig: {
    public: {
      apiBase: "",
      siteUrl: "https://blog.catielanier.ca",
      portfolioUrl: "https://catielanier.ca",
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
      ],
    },
  },
});
