export const styleguide = () => {
  return [
    {
      path: "styleguide",
      name: "styleguide",
      component: () => import("@/views/starter/styleguide/StyleguideView.vue"),
      children: [
        {
          path: "",
          name: "styleguide-home",
          meta: {
            title: "Styleguide - Home",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideHomeView.vue"),
        },
        {
          path: "colors",
          name: "colors",
          meta: {
            title: "Styleguide - Colors",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideColorsView.vue"),
        },
        {
          path: "typography",
          name: "typography",
          meta: {
            title: "Styleguide - Typography",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideTypographyView.vue"),
        },
        {
          path: "icons",
          name: "icons",
          meta: {
            title: "Styleguide - Icons",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideIconsView.vue"),
        },
        {
          path: "buttons",
          name: "buttons",
          meta: {
            title: "Styleguide - Buttons",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideButtonsView.vue"),
        },
        {
          path: "lists",
          name: "lists",
          meta: {
            title: "Styleguide - Lists",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideListsView.vue"),
        },
        {
          path: "layout",
          name: "layout",
          meta: {
            title: "Styleguide - Layout",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideLayoutView.vue"),
        },
        {
          path: "tabs",
          name: "tabs",
          meta: {
            title: "Styleguide - Tabs",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideTabsView.vue"),
          redirect: { name: "tab-child-1" },
          children: [
            {
              path: "tab-child-1",
              name: "tab-child-1",
              meta: {
                title: "Styleguide - Tabs Child 1",
                requiresAuth: true,
              },
              component: () => import("@/views/starter/styleguide/tabs/TabChild1View.vue"),
            },
            {
              path: "tab-child-2",
              name: "tab-child-2",
              meta: {
                title: "Styleguide - Tabs Child 2",
                requiresAuth: true,
              },
              component: () => import("@/views/starter/styleguide/tabs/TabChild2View.vue"),
            },
            {
              path: "tab-child-3",
              name: "tab-child-3",
              meta: {
                title: "Styleguide - Tabs Child 3",
                requiresAuth: true,
              },
              component: () => import("@/views/starter/styleguide/tabs/TabChild3View.vue"),
              redirect: { name: "tab-child-3-1" },
              children: [
                {
                  path: "tab-child-3-1",
                  name: "tab-child-3-1",
                  meta: {
                    title: "Styleguide - Tabs Child 3 Child 1",
                    requiresAuth: true,
                  },
                  component: () => import("@/views/starter/styleguide/tabs/TabChild3_1View.vue"),
                },
                {
                  path: "tab-child-3-2",
                  name: "tab-child-3-2",
                  meta: {
                    title: "Styleguide - Tabs Child 3 Child 2",
                    requiresAuth: true,
                  },
                  component: () => import("@/views/starter/styleguide/tabs/TabChild3_2View.vue"),
                },
              ],
            },
          ],
        },
        {
          path: "forms",
          name: "forms",
          meta: {
            title: "Styleguide - Forms",
            requiresAuth: true,
            breadcrumb: {
              label: "Forms",
            },
          },
          component: () => import("@/views/starter/styleguide/StyleguideFormsView.vue"),
        },
        {
          path: "dataimport",
          name: "dataimport",
          meta: {
            title: "Styleguide - <span>Data import</span>",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideDataImportView.vue"),
        },
        {
          path: "tables",
          name: "tables",
          meta: {
            title: "Styleguide - Tables",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideTablesView.vue"),
        },
        {
          path: "misc",
          name: "misc",
          meta: {
            title: "Styleguide - Misc",
            requiresAuth: true,
          },
          component: () => import("@/views/starter/styleguide/StyleguideMiscView.vue"),
        },
      ],
    },
  ]
}
