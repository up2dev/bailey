import { defineStore } from "pinia"
import { ref, inject } from "vue"
import { useAuthStore } from "@/stores/auth"

export const usePermissionsStore = defineStore(
  "permissions",
  () => {
    // helpers
    const { useStructureHelper } = inject("helpers")
    const structureHelper = useStructureHelper()
    const authStore = useAuthStore()

    // state
    const permissions = ref({})
    const structure = ref([])

    // getters
    const getPermissions = function () {
      return permissions.value
    }

    const getStructure = function () {
      return structure.value
    }

    const getAllPermissions = function (permissionsData) {
      try {
        var api_prefix = import.meta.env.VITE_USE_STRUCTURE_API_PREFIX
        let outData = { routes: {}, permissions: {} }
        for (const perm of permissionsData.data) {
          let one = false
          for (const route of perm.routes) {
            one = true
            var uri = route.uri
            if (uri.slice(0, api_prefix.length) == api_prefix) {
              uri = uri.slice(api_prefix.length, uri.length)
            }
            for (const method of route.method) {
              if (method != "HEAD") {
                if (Object.keys(outData.routes).includes(uri + ":" + method)) {
                  outData.routes[uri + ":" + method].push(route.uid)
                } else {
                  outData.routes[uri + ":" + method] = []
                  outData.routes[uri + ":" + method].push(route.uid)
                }
                if (Object.keys(outData.permissions).includes(route.uid)) {
                  outData.permissions[route.uid].push({ route: uri + ":" + method, id: perm.id })
                } else {
                  outData.permissions[route.uid] = []
                  outData.permissions[route.uid].push({ route: uri + ":" + method, id: perm.id })
                }
              }
            }
          }
          if (!one) {
            outData.permissions[perm.uid] = []
            outData.permissions[perm.uid].push({ route: "", id: perm.id })
          }
        }

        return outData
      } catch (error) {
        console.error(error)
      }
    }

    // actions

    const buildPermissions = function (roles = null) {

      if(roles == null){
        roles = authStore.user.roles
      }

      const newPermissions = {}
      const api_prefix = import.meta.env.VITE_USE_STRUCTURE_API_PREFIX

      for (const role of roles) {
        for (const p of role.permissions) {
          if (p.routes.length == 0) {
            newPermissions[p.uid + ":PERMISSION"] = { api_perm: p.uid }
          }
          for (const r of p.routes) {
            for (const method of r.method) {
              let uri = r.uri
              if (uri.slice(0, api_prefix.length) == api_prefix) {
                uri = uri.slice(api_prefix.length)
              }
              if (method != "HEAD") {
                const key = `${uri}:${method}`
                if (!newPermissions[key]) {
                  newPermissions[key] = { api_perm: p.uid }
                }
              }
            }
          }
        }
      }

      structureHelper.log(">> Permissions :")
      structureHelper.log(newPermissions)

      permissions.value = newPermissions

      return newPermissions
    }

    const buildStructure = function () {
      structure.value = structureHelper.getCompiledStructure(permissions.value)
      structureHelper.log(">> Structure :")
      structureHelper.log(structure.value)
      return structure.value
    }

    const resetStore = function () {
      permissions.value = {}
      structure.value = {}
    }

    return {
      permissions,
      structure,
      getAllPermissions,
      getPermissions,
      getStructure,
      buildPermissions,
      buildStructure,
      resetStore
    }
  },
  { persist: true }
)
