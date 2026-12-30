export const role = (t) => {
  return [
    {
      path: `${t("role.router.list.path")}`,
      name: "role_list",
      component: () => import("@/views/starter/role/RoleListView.vue"),
      meta: {
        title: `${t("role.router.list.title")}`,
        requiresAuth: true,
        layout: { content: "list" },
      },
    },
    {
      path: `${t("role.router.show.path")}`,
      name: "role_id",
      component: () => import("@/views/starter/role/RoleView.vue"),
      meta: {
        title: `${t("role.router.show.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("role.router.edit.path")}`,
      name: "role_edit",
      component: () => import("@/views/starter/role/RoleAddEditView.vue"),
      meta: {
        title: `${t("role.router.edit.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("role.router.create.path")}`,
      name: "role_create",
      component: () => import("@/views/starter/role/RoleAddEditView.vue"),
      meta: {
        title: `${t("role.router.create.title")}`,
        requiresAuth: true,
      },
    },
  ]
}
