export const user = (t) => {
  return [
    {
      path: `${t("user.router.list.path")}`,
      name: "user_list",
      component: () => import("@/views/user/UserListView.vue"),
      meta: {
        title: `${t("user.router.list.title")}`,
        requiresAuth: true,
        layout: { content: "list" },
      },
    },
    {
      path: `${t("user.router.show.path")}`,
      name: "user_id",
      component: () => import("@/views/user/UserView.vue"),
      meta: {
        title: `${t("user.router.show.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("user.router.edit.path")}`,
      name: "user_edit",
      component: () => import("@/views/user/UserAddEditView.vue"),
      meta: {
        title: `${t("user.router.edit.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("user.router.create.path")}`,
      name: "user_create",
      component: () => import("@/views/user/UserAddEditView.vue"),
      meta: {
        title: `${t("user.router.create.title")}`,
        requiresAuth: true,
      },
    },
  ]
}
