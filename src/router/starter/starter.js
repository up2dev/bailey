export const starter = (t) => {
  return [
    {
      path: "",
      name: "home",
      component: () => import("@/views/HomeView.vue"),
      meta: {
        title: `${t("global.misc.homepage")}`,
        requiresAuth: true,
        layout: {
          content: ["no-background", "only-body"],
        },
      },
    },
    {
      path: `${t("profile.router.about.path")}`,
      name: "about",
      component: () => import("@/views/starter/AboutView.vue"),
      meta: {
        title: `${t("profile.router.about.title")}`,
        requiresAuth: false,
        layout: { content: ["no-footer"] },
      },
    },
  ]
}
