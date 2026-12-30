export const profile = (t) => {
  return [
    {
      path: `${t("profile.router.show.path")}`,
      name: "profile_view",
      component: () => import("@/views/starter/profile/MyProfileView.vue"),
      meta: {
        title: `${t("profile.router.show.title")}`,
        requiresAuth: true,
        layout: { content: ["no-footer"] },
      },
    },
    {
      path: `${t("profile.router.edit.path")}`,
      name: "profile_edit",
      component: () => import("@/views/starter/profile/MyProfileEditView.vue"),
      meta: {
        title: `${t("profile.router.edit.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("profile.router.password_edit.path")}`,
      name: "profile_password_edit",
      component: () => import("@/views/starter/profile/MyProfilePasswordEditView.vue"),
      meta: {
        title: `${t("profile.router.password_edit.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("profile.router.totp_edit.path")}`,
      name: "profile_2fa",
      component: () => import("@/views/starter/profile/MyProfile2FAView.vue"),
      meta: {
        title: `${t("profile.router.totp_edit.title")}`,
        requiresAuth: true,
      },
    },
  ]
}
