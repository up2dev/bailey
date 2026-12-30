import { defineStore } from "pinia"
import { ref, inject } from "vue"
import { usePermissionsStore } from "@/stores/permissions"
import { useDictionariesStore } from "@/stores/dictionaries"

export const useAppStore = defineStore(
  "app",
  () => {
    const { emitter } = inject("helpers")

    const permissionsStore = usePermissionsStore()
    const dictionariesStore = useDictionariesStore()

    const appLoaded = ref(false)
    const appIsLoading = ref(true)
    const filters = ref({})
    const from = ref({})

    function setAppUnloaded() {
      appLoaded.value = false
    }

    async function load() {
      if (appLoaded.value) {
        return
      }

      try {
        emitter.emit("loader-global", { status: "loading" })
        appIsLoading.value = true

        filters.value = {}

        if (import.meta.env.VITE_USE_STRUCTURE_CONFIG == "true") {
          permissionsStore.buildPermissions()
          permissionsStore.buildStructure()
        }

        await dictionariesStore.load()

        appLoaded.value = true
      } finally {
        appIsLoading.value = false
        emitter.emit("loader-global", { status: "loaded" })
      }
    }

    async function refresh() {
      appLoaded.value = false
      await load()
    }

    return { appIsLoading, appLoaded, filters, from, load, refresh, setAppUnloaded }
  },
  { persist: true },
)
