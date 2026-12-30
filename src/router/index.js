import i18n from "../i18n"

import { createRouter, createWebHistory, RouterView } from "vue-router"
import { useAuthStore } from "@/stores/auth"
import { starter } from "./starter/starter.js"
import { auth } from "./starter/auth.js"
import { profile } from "./starter/profile.js"
import { administration } from "./administration/administration.js"
import { inject } from "vue"
import { localeTo, isMultiLocale, defaultLocale, supportedLocales } from "./utils.js"

const { t } = i18n.global

let router

export const createRoutes = (t) => [
  {
    // Pas de `name` ici : cette route est un simple conteneur pour /:locale?
    // Mettre un name ici déclenchait le warning Vue Router sur l'enfant path: ""
    path: isMultiLocale ? "/:locale?" : "/",
    name: "root",
    component: RouterView,
    children: [].concat(starter(t), administration(t), auth(t), profile(t)),
  },
]

export const initRouter = () => {
  router = createRouter({
    history: createWebHistory(),
    routes: createRoutes(t),
  })

  router.beforeEach((to, from) => {
    const { emitter } = inject("helpers")
    const authStore = useAuthStore()

    // Lancement du loader
    emitter.emit("loader-global", { status: "loading" })

    // Vérification du token
    authStore.checkToken()

    const isAuthenticated = authStore.isAuthenticated

    // Ajout du from dans la route de destination pour un éventuel retour
    to.meta.from = from

    // Gestion de la langue
    if (isMultiLocale) {
      // Locale invalide → redirection vers home avec locale par défaut
      if (to.params.locale && !supportedLocales.includes(to.params.locale)) {
        return localeTo("home", { locale: defaultLocale })
      }

      // Locale absent → on force le locale par défaut et on redirige
      if (!i18n.global?.locale?.value || !to.params?.locale) {
        i18n.global.locale.value = defaultLocale

        // Si locale déjà dans les params (même vide string), on évite la boucle
        if (to.params.locale === defaultLocale) return // ← laisser passer

        if (!to.name || to.name === "root") {
          return { name: "home", params: { locale: defaultLocale } }
        }
        return { name: to.name, params: { ...to.params, locale: defaultLocale } }
      }
    }

    // Si la route nécessite une authentification et qu'on n'est pas authentifié
    if (to.meta.requiresAuth && !isAuthenticated && to.name !== "login") {
      return localeTo("login")
    }

    // Si la gestion des droits est activée, on teste les permissions
    if (
      import.meta.env.VITE_USE_STRUCTURE_CONFIG == "true" &&
      import.meta.env.VITE_USE_STRUCTURE_ACCESSCHECK_ENABLED == "true"
    ) {
      if (!authStore.hasAccess(to.name)) {
        if (import.meta.env.VITE_USE_STRUCTURE_VERBOSE == "true") {
          console.log(">> Route to " + to.name + " : NOT ALLOWED")
        }
        if (!isAuthenticated) {
          return localeTo("403Anonymous")
        }
        return localeTo("forbidden")
      } else {
        if (import.meta.env.VITE_USE_STRUCTURE_VERBOSE == "true") {
          console.log(">> Route to " + to.name + " : GRANTED")
        }
      }
    } else {
      if (to.meta.roles !== undefined && !authStore.hasRoles(to.meta.roles, "OR")) {
        if (!isAuthenticated) {
          return localeTo("403Anonymous")
        }
        return localeTo("forbidden")
      }
    }
  })

  router.afterEach((to) => {
    const { emitter } = inject("helpers")

    const appName = import.meta.env.VITE_APP_NAME || "App"
    document.title = to.meta?.title ? `${to.meta.title} | ${appName}` : appName

    emitter.emit("init-breadcrumbs")
    emitter.emit("loader-global", { status: "loaded" })
  })

  return router
}
