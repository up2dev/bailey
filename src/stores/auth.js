import Cookies from "js-cookie"
import { defineStore } from "pinia"
import { ref, inject } from "vue"
import { useRouter } from "vue-router"
import { useAppStore } from "@/stores/app"
import { usePermissionsStore } from "@/stores/permissions"
import { useDictionariesStore } from "@/stores/dictionaries"
import { useTotpLoginStore } from "@/stores/totpLogin"
import { unsubscribePush } from "@/helpers/push.helper"
import i18n from "@/i18n"

export const useAuthStore = defineStore(
  "auth",
  () => {
    // helpers

    const { fetch, useStructureHelper } = inject("helpers")
    const router = useRouter()
    const appStore = useAppStore()
    const permissionsStore = usePermissionsStore()
    const dictionariesStore = useDictionariesStore()
    const structureHelper = useStructureHelper()

    // state
    const user = ref({})
    const isAuthenticated = ref(false)

    // actions

    const setSessionCookie = function (data) {
      const expires = new Date(data.expires_at)

      Cookies.set(
        import.meta.env.VITE_COOKIES_NAME,
        JSON.stringify({ token: data.token, tokenExpireAt: expires.getTime(), tokenRefreshed: 0 }),
        { expires, sameSite: "strict", secure: window.location.protocol === "https:", path: "/" },
      )
    }

    const applyAuthSuccess = async function (data) {
      resetStore()
      setSessionCookie(data)
      isAuthenticated.value = true
      refreshUserData(data.user)
      await appStore.load()
    }

    const goTo = (name) => router.push({ name, params: { locale: i18n.global.locale.value } })

    // Les actions de connexion renvoient la réponse de l'API, erreur comprise : la vue affiche le message.
    const login = async function (formData) {
      try {
        const response = await fetch.post("auth/login", formData, { with: "roles.permissions" })
        const { data } = response

        if (data.token) {
          await applyAuthSuccess(data)
          await goTo("home")
        } else {
          useTotpLoginStore().setChallenge(data.pending_token, data.methods, data.intent)
          await goTo(data.intent === "verify" ? "totpVerify" : "totpEnroll")
        }
        return response
      } catch (error) {
        return error
      }
    }

    // Deuxième étape de la connexion : code d'une méthode active, ou code de secours (méthode `recovery`).
    const verifyTotp = async function (method, code) {
      const totpLoginStore = useTotpLoginStore()
      try {
        const response = await fetch.post(
          "auth/2fa/verify",
          { pending_token: totpLoginStore.pendingToken, method, code },
          { with: "roles.permissions" },
        )
        await applyAuthSuccess(response.data)
        totpLoginStore.reset()
        await goTo("home")
        return response
      } catch (error) {
        return error
      }
    }

    // Envoie le code d'une méthode active (email)
    const challengeTotp = async function (method) {
      try {
        return await fetch.post(`auth/2fa/${method}/challenge`, { pending_token: useTotpLoginStore().pendingToken })
      } catch (error) {
        return error
      }
    }

    // Activation obligatoire à la connexion : prépare la méthode, puis la confirme et ouvre la session.
    const enrollSetup = async function (method) {
      try {
        return await fetch.post(`auth/2fa/${method}/setup`, { pending_token: useTotpLoginStore().pendingToken })
      } catch (error) {
        return error
      }
    }

    const enrollConfirm = async function (method, code) {
      const totpLoginStore = useTotpLoginStore()
      try {
        const response = await fetch.post(
          `auth/2fa/${method}/confirm`,
          { pending_token: totpLoginStore.pendingToken, code },
          { with: "roles.permissions" },
        )
        await applyAuthSuccess(response.data)
        totpLoginStore.reset()
        return response
      } catch (error) {
        return error
      }
    }

    // Les rôles de la connexion sont gardés : ceux renvoyés après une modification n'ont pas leurs permissions.
    const refreshUserData = function (userData) {
      user.value = { ...user.value, ...userData, roles: user.value.roles ?? userData.roles }
    }

    //check de la durée de vie du token
    const checkToken = function () {
      const localCookies = Cookies.get(import.meta.env.VITE_COOKIES_NAME)
      if (localCookies) {
        let cookie = JSON.parse(localCookies)
        let now = new Date()
        let expires_at = new Date(cookie.tokenExpireAt)
        if (now >= expires_at) {
          isAuthenticated.value = false
          logout()
        } else {
          isAuthenticated.value = true
        }
      } else {
        isAuthenticated.value = false
      }
    }

    const logout = async function () {
      resetStore()
      await unsubscribePush().catch(() => {})
      //rechargement de l'app
      window.location = "/"
    }

    const refreshToken = async function () {
      try {
        const response = await fetch.get("auth/refresh")
        setSessionCookie(response.data)
      } catch {
        logout()
      }
    }

    const resetStore = function () {
      //reinit du state & store
      user.value = {}
      Cookies.remove(import.meta.env.VITE_COOKIES_NAME)
      appStore.setAppUnloaded()
      permissionsStore.resetStore()
      dictionariesStore.reset()
      sessionStorage.removeItem("ai-chat")
    }

    const hasAccess = function (route, method = null) {
      if (import.meta.env.VITE_USE_STRUCTURE_CONFIG == "false") {
        return true
      }

      let allwaysallowedRoutes = import.meta.env.VITE_USE_STRUCTURE_ROUTES_ALLWAYSALLOWED.split(",")

      if (allwaysallowedRoutes.includes(route)) {
        structureHelper.log("access to " + route + " : ALLOWED (allways allowed route)")
        return true
      }

      //chargement de la strucutre
      const structure = permissionsStore.getStructure()

      let obj = null

      if (structure.routes && structure.routes[route]) {
        obj = structure.routes[route]
        if (!method) {
          method = "read"
        }
      } else if (structure.childrenRoutes && structure.childrenRoutes[route]) {
        obj = structure.routes[structure.childrenRoutes[route].route]
        if (!method) {
          method = structure.childrenRoutes[route].method
        }
      } else {
        structureHelper.log("access to " + route + " : DECLINED (route not found)")
        return false
      }

      if (obj && obj.access[method]) {
        structureHelper.log(
          "access to " + route + ":" + method + " : ALLOWED (route found and method allowed)"
        )
        return true
      }

      structureHelper.log(
        "access to " + route + ":" + method + " : DECLINED (route found but method not allowed)"
      )
      return false
    }

    const hasRoles = function (roles, method = "OR") {
      const localRole = []
      for (const userRole of user.value?.roles ?? []) {
        for (const role of roles) {
          if (userRole.uid === role) {
            localRole.push(role)
            if (method == "OR") {
              return true
            }
          }
        }
      }
      if (method == "AND" && localRole.length == roles.length) {
        return true
      }
      return false
    }

    return {
      user,
      isAuthenticated,
      login,
      verifyTotp,
      challengeTotp,
      enrollSetup,
      enrollConfirm,
      logout,
      checkToken,
      refreshToken,
      refreshUserData,
      hasAccess,
      hasRoles,
    }
  },
  { persist: true }
)
