import { defineStore } from "pinia"
import { reactive, inject } from "vue"
import { getAppDictionaries } from "@/helpers/dictionaries.helper"

export const useDictionariesStore = defineStore(
  "dictionaries",
  () => {
    const { fetch } = inject("helpers")

    // Indexé par endpoint : data.role, data.company...
    const data = reactive({})

    async function load() {
      await Promise.all(getAppDictionaries().map(loadAllowed))
    }

    // Dictionnaire interdit à l'utilisateur : il reste vide, sans bloquer la connexion
    async function loadAllowed(endpoint) {
      try {
        await refresh(endpoint)
      } catch (error) {
        if (error.meta?.status !== 403) throw error
      }
    }

    // À appeler après création, modification ou suppression d'un élément
    async function refresh(endpoint) {
      const response = await fetch.get(endpoint, { limit: 0 }, false)
      data[endpoint] = response.data
    }

    function get(endpoint) {
      return data[endpoint] ?? []
    }

    function reset() {
      Object.keys(data).forEach((key) => delete data[key])
    }

    return { data, load, refresh, get, reset }
  },
  { persist: true },
)
