import { useTotpLoginStore } from "@/stores/totpLogin"

export const auth = (t) => {
  return [
    {
      path: `${t("auth.router.login.path")}`,
      name: "login",
      component: () => import("@/views/starter/auth/LoginView.vue"),
      meta: {
        title: `${t("auth.router.login.title")}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body", "no-background"],
        },
      },
    },
    {
      path: `${t("auth.router.passwordForgotten.path")}`,
      name: "passwordForgottenStep1",
      component: () => import("@/views/starter/auth/PasswordForgottenStep1View.vue"),
      meta: {
        title: `${t("auth.router.passwordForgotten.title")}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body", "no-background"],
        },
      },
    },
    {
      path: `${t('auth.router.totpVerify.path')}`,
      name: 'totpVerify',
      component: () => import('@/views/starter/auth/TotpVerifyView.vue'),
      meta: {
        title: `${t('auth.router.totpVerify.title')}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body", "no-background"],
        },
      },
      // Sans connexion en attente (accès direct, page rechargée), retour à la connexion
      beforeEnter: (to) => {
        const totpLoginStore = useTotpLoginStore()
        if (!totpLoginStore.pendingToken || totpLoginStore.mode !== "verify") {
          return { name: "login", params: { locale: to.params.locale } }
        }
      },
    },
    {
      path: `${t('auth.router.totpEnroll.path')}`,
      name: 'totpEnroll',
      component: () => import('@/views/starter/auth/TotpEnrollView.vue'),
      meta: {
        title: `${t('auth.router.totpEnroll.title')}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body", "no-background"],
        },
      },
      beforeEnter: (to) => {
        const totpLoginStore = useTotpLoginStore()
        if (!totpLoginStore.pendingToken || totpLoginStore.mode !== "enroll") {
          return { name: "login", params: { locale: to.params.locale } }
        }
      },
    },
    {
      path: `${t("auth.router.passwordForgotten.path")}/:token`,
      name: "passwordForgottenStep2",
      component: () => import("@/views/starter/auth/PasswordForgottenStep2View.vue"),
      meta: {
        title: `${t("auth.router.passwordForgotten.title")}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body", "no-background"],
        },
      },
    },
    {
      path: `${t("auth.router.passwordCreation.path")}/:token`,
      name: "passwordCreation",
      component: () => import("@/views/starter/auth/PasswordForgottenStep2View.vue"),
      meta: {
        title: `${t("auth.router.passwordForgotten.title")}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body", "no-background"],
        },
      },
    },
    {
      path: `${t("auth.router.logout.path")}`,
      name: "logout",
      component: () => import("@/views/starter/auth/LogoutView.vue"),
      meta: {
        title: `${t("auth.router.logout.title")}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body", "no-background"],
        },
      },
    },
    {
      path: ":pathMatch(.*)*",
      name: "notFound",
      component: () => import("@/views/starter/auth/404View.vue"),
      meta: {
        title: `${t("auth.router.404Anonymous.title")}`,
        requiresAuth: true,
      },
    },
    {
      path: `${t("auth.router.404Anonymous.path")}`,
      name: "404Anonymous",
      component: () => import("@/views/starter/auth/404AnonymousView.vue"),
      meta: {
        title: `${t("auth.router.404Anonymous.title")}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
          content: ["only-body"],
        },
      },
    },
    {
      path: `${t("auth.router.forbidden.path")}`,
      name: "forbidden",
      component: () => import("@/views/starter/auth/403View.vue"),
      meta: {
        title: `${t("auth.router.forbidden.title")}`,
        requiresAuth: false,
      },
    },
    {
      path: `${t("auth.router.403Anonymous.path")}`,
      name: "403Anonymous",
      component: () => import("@/views/starter/auth/403AnonymousView.vue"),
      meta: {
        title: `${t("auth.router.forbidden.title")}`,
        requiresAuth: false,
        layout: {
          page: ["only-content"],
        },
      },
    },
  ]
}
