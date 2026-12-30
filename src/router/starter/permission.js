export const permission = (t) => {
  return [
    {
      path: `${t("role.router.show.path")}/${t("permission.router.show.path")}`,
      name: "permission_id",
      component: () => import("@/views/starter/permission/PermissionView.vue"),
      meta: {
        title: `${t("permission.router.show.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("role.router.show.path")}/${t("permission.router.edit.path")}`,
      name: "permission_edit",
      component: () => import("@/views/starter/permission/PermissionEditView.vue"),
      meta: {
        title: `${t("permission.router.edit.title")}`,
        requiresAuth: true,
      },
    },
  ]
}
