<script setup>
import List from '@/components/list/List.vue'
import { ref, inject } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePermissionsStore } from "@/stores/permissions"

// Ajout des helpers que le starter offre voir src\helpers\helpers.js
const { emitter, fetch } = inject('helpers')
const { t } = useI18n()
const datas = ref([])

// Initialiser le loader
emitter.emit('loader-global', { status: 'loading' })

const permissionsStore = usePermissionsStore()
const permissionsResponse = await fetch.get('permission?limit=0')
const allPermissions = permissionsStore.getAllPermissions(permissionsResponse)

// Définition des constantes dont on a besoin

// Les headers de la liste, de manière générale nommer les clé comme les chmaps de la bdd
// c'est plus facile ensuite
// noter que les labels sont traduits (utilisation de t())
const headers = {
  'id': {
    label: t('data.ID'),
    size: 'shrink',
    hidden: 'sm',
    align: 'left'
  },
  'uid': {
    label: t('data.uid'),
  },
  'route': {
    label: t('data.route'),
  }
}

// Création de la list en soit
for (const key in allPermissions.permissions) {
  datas.value.push({
    "id": allPermissions.permissions[key][0]['id'],
    "uid": key,
    "route": allPermissions.permissions[key][0]['route']
  })
}

// On coupe le loader et on update la breadcrumb
emitter.emit('loader-global', { status: 'loaded' })

</script>

<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-back-button">
    <BtnBack :route="{ 'name': 'tools_list' }" />
  </teleport>
  <teleport defer to="#teleport-content-header-title-text">{{ $t('tools.router.api_permissions.title') }}</teleport>

  <!-- List -->
  <List :headers="headers" :hasTotal="false" :listHelper="list" v-model="datas" :isLoading="false" :hasSearch="false">
  </List>
</template>
