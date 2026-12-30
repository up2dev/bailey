export const tools = (t) => {
  return [
    {
      path: `${t("tools.router.list.path")}`,
      name: "tools_list",
      component: () => import("@/views/starter/tools/ToolsView.vue"),
      meta: {
        title: `${t("tools.router.list.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("tools.router.api_permissions.path")}`,
      name: "api_permissions",
      redirect: { name: "api_permissions_list" },

      children: [
        {
          path: "",
          name: "api_permissions_list",
          component: () => import("@/views/starter/tools/api_permissions/ApiPermissionsView.vue"),
          meta: {
            title: `${t("tools.router.api_permissions.title")}`,
            requiresAuth: true,
          },
        },
      ],
    },
    {
      path: `${t("tools.router.structure.path")}`,
      name: "structure",
      redirect: { name: "structure_list" },
      children: [
        {
          path: "",
          name: "structure_list",
          component: () => import("@/views/starter/tools/structure/StructureView.vue"),
          meta: {
            title: `${t("tools.router.structure.title")}`,
            requiresAuth: true,
          },
        },
      ],
    },
  ]
}
