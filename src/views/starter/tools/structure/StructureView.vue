<script setup>
import List from "@/components/list/List.vue"
import { ref, inject, computed, onMounted } from "vue"
import { useI18n } from "vue-i18n"
import { usePermissionsStore } from "@/stores/permissions"
// Destructuration des helpers
const { emitter, fetch, useStructureHelper } = inject("helpers")

const { t } = useI18n()
const structureHelper = useStructureHelper()
const permissionsStore = usePermissionsStore()

emitter.emit("loader-global", { status: "loading" })

// Données réactives
const datas = ref([])
const isLoading = ref(true)

// En-têtes du tableau
const headers = computed(() => ({
  name: {
    label: 'Menu',
  },
  apiRoute: {
    label: 'Enpoint',
  },
  apiRouteExists: {
    label: t("tools.views.apiRouteExists"),
  },
  permission: {
    label: t("tools.views.permission"),
  },
  permissionExists: {
    label: t("tools.views.permissionExists"),
  },
}))

onMounted(async () => {

  await loadDatas()
})

/**
 * Charge les données nécessaires et initialise la liste
 */
async function loadDatas() {
  emitter.emit("loader-global", { status: "loading" })
  try {
    // Récupération des permissions
    const permissionsResponse = await fetch.get("permission?limit=0")
    const allPermissions = permissionsStore.getAllPermissions(permissionsResponse)

    // Récupération des routes API
    const routesAPIResponse = await fetch.get("route")

    // Compilation de la structure
    const structure = structureHelper.getCompiledStructure([], allPermissions)

    // Préparation des données
    const preList = generateRoutesList(structure.routes)

    // Vérification de l'existence des routes dans l'API
    datas.value = verifyAPIRoutes(preList, routesAPIResponse.data, permissionsResponse.data)

    // Mise à jour des composants d'UI
    emitter.emit("loader-global", { status: "loaded" })
    isLoading.value = false
  } catch (error) {
    console.error("Erreur lors du chargement des données:", error)
    emitter.emit("loader-global", { status: "error" })
    isLoading.value = false
  }
}

/**
 * Génère la liste des routes à partir de la structure des menus
 * @param {Object} routes Les routes définies dans la structure
 * @returns {Array} La liste préliminaire des routes
 */
function generateRoutesList(routes) {
  let preList = []

  for (const key in routes) {
    const item = routes[key]
    const menuLabel = t(item.menulabel)
    let apiLinked = false

    if (item.api) {
      if (processApiEndpoint(item.api.read, preList, item)) apiLinked = true
      if (processApiEndpoint(item.api.create, preList, item)) apiLinked = true
      if (processApiEndpoint(item.api.update, preList, item)) apiLinked = true
      if (processApiEndpoint(item.api.delete, preList, item)) apiLinked = true
      if (item.api.crud) {
        apiLinked = true
        addCrudRoutes(preList, [item.api.crud], item)
      }
    }

    if (!apiLinked) {
      preList.push({
        name: menuLabel,
        initialName: menuLabel,
        apiRouteExists: false,
        apiLinked: false,
        apiRoute: "",
        level: item.level,
      })
    }
  }

  return preList
}

/**
 * Traite un point d'entrée API spécifique
 * @param {Array} endpoint Point d'entrée API
 * @param {Array} preList Liste des routes
 * @param {Object} item Élément de structure
 * @returns {Boolean} True si des routes ont été ajoutées
 */
function processApiEndpoint(endpoint, preList, item) {
  if (!endpoint || endpoint.length === 0) return false

  addCrudRoutes(preList, endpoint, item)
  return true
}

/**
 * Ajoute les routes CRUD à la liste préliminaire
 * @param {Array} preList Liste des routes
 * @param {Array} routes Routes à ajouter
 * @param {Object} item Élément de structure
 * @returns {Array} Liste mise à jour
 */
function addCrudRoutes(preList, routes, item) {
  let label = t(item.menulabel)
  if (preList.length > 0 && preList[preList.length - 1].name === label) {
    label = ""
  }

  for (const r in routes) {
    const route = routes[r]
    const parts = route.split(":")

    if (parts.length === 1) {
      // CRUD complet

      let setlabel = label
      if (preList.length > 0 && preList[preList.length - 1].initialName === label) {
        setlabel = ""
      }
      preList.push({
        name: setlabel,
        initialName: label,
        apiRouteExists: false,
        apiLinked: true,
        apiRoute: route + ":GET",
        level: item.level,
      })
      preList.push({
        name: "",
        initialName: label,
        apiRouteExists: false,
        apiLinked: true,
        apiRoute: route + "/{uid}:GET",
        level: item.level,
      })
      preList.push({
        name: "",
        initialName: label,
        apiRouteExists: false,
        apiLinked: true,
        apiRoute: route + ":POST",
        level: item.level,
      })
      preList.push({
        name: "",
        initialName: label,
        apiRouteExists: false,
        apiLinked: true,
        apiRoute: route + "/{uid}:PUT",
        level: item.level,
      })
      preList.push({
        name: "",
        initialName: label,
        apiRouteExists: false,
        apiLinked: true,
        apiRoute: route + "/{uid}:DELETE",
        level: item.level,
      })
    } else if (parts[1] == "PERMISSION") {
      //Cas d'une permission
      let setlabel = label
      if (preList.length > 0 && preList[preList.length - 1].initialName === label) {
        setlabel = ""
      }
      preList.push({
        name: setlabel,
        initialName: label,
        apiRouteExists: undefined,
        apiLinked: true,
        apiRoute: "",
        level: item.level,
        permission: parts[0],
      })
    } else {
      // Route unique
      let setlabel = label
      if (preList.length > 0 && preList[preList.length - 1].initialName === label) {
        setlabel = ""
      }
      preList.push({
        name: setlabel,
        initialName: label,
        apiRouteExists: false,
        apiLinked: true,
        apiRoute: route,
        level: item.level,
      })
    }
  }

  return preList
}

/**
 * Vérifie l'existence des routes dans l'API et les permissions associées
 * @param {Array} preList Liste préliminaire des routes
 * @param {Array} apiRoutes Routes API disponibles
 * @param {Array} permissions Permissions disponibles
 * @returns {Array} Liste vérifiée et complétée
 */
function verifyAPIRoutes(preList, apiRoutes, permissions) {
  const apiPrefix = import.meta.env.VITE_USE_STRUCTURE_API_PREFIX
  return preList.map((item) => {
    if (!item.apiLinked) return item

    const parts = item.apiRoute.split(":")
    const uri = apiPrefix + parts[0]
    let method = parts[1]
    if (method === "XGET") {
      method = "GET"
    }

    //const apiRoute = apiRoutes.find(route => route.uri === uri, methods[0] == method)
    let apiRoute = null
    for (const c in apiRoutes) {
      let ar = apiRoutes[c]
      for (const m in ar.methods) {
        let am = ar.methods[m]
        if (ar.uri == uri && am == method) {
          apiRoute = ar
        }
      }
    }

    if (apiRoute) {
      if (apiRoute.methods.includes(method)) {
        item.apiRouteExists = true
        item.permission = apiRoute.uid
        item.permissionExists = checkPermissionExists(apiRoute.uid, permissions)
      }
    } else if (!apiRoute && item.permission) {
      item.permissionExists = checkPermissionExists(item.permission, permissions)
    }

    return item
  })
}

/**
 * Vérifie si une permission existe
 * @param {String} uid Identifiant de la permission
 * @param {Array} permissions Liste des permissions
 * @returns {Boolean} True si la permission existe
 */
function checkPermissionExists(uid, permissions) {
  return permissions.some((permission) => permission.uid === uid)
}
</script>

<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-back-button">
    <BtnBack :route="{ 'name': 'tools_list' }" />
  </teleport>
  <teleport defer to="#teleport-content-header-title-mode">{{ $t("tools.router.structure.title") }}</teleport>
  <teleport defer to="#teleport-content-header-title-text"></teleport>
  <List :headers="headers" :hasTotal="false" v-model="datas" :hasMainAction="false" :isLoading="isLoading"
    :hasTitle="true" :hasSearch="false">
    <template #slot-row-name="{ item }">
      <span :style="{ 'padding-left': item.level * 20 + 'px' }">{{ item.name }}</span>
    </template>

    <template #slot-row-apiRouteExists="{ item }">
      <template v-if="item.apiRouteExists === undefined">
        <span class="color-error">&nbsp;</span>
      </template>
      <template v-if="item.apiRouteExists === false && item.apiLinked">
        <span class="color-error"><b>NON</b></span>
      </template>
      <template v-if="item.apiRouteExists && item.apiLinked">
        <span class="color-success">OUI</span>
      </template>
      <template v-if="!item.apiLinked">&nbsp;</template>
    </template>

    <template #slot-row-permissionExists="{ item }">
      <template v-if="!item.permissionExists && item.permission">
        <span class="color-error"><b>NON</b></span>
      </template>
      <template v-if="item.permissionExists && item.permission">
        <span class="color-success">OUI</span>
      </template>
    </template>
  </List>
</template>
