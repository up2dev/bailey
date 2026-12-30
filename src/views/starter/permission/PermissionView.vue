<script setup>
import List from '@/components/list/List.vue'
import { ref, inject } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePermissionsStore } from "@/stores/permissions"
import { useRoute } from 'vue-router'

// Ajout des helpers que le starter offre voir src\helpers\helpers.js
const { emitter, fetch, useStructureHelper } = inject('helpers')
const route = useRoute()
const { role_id } = route.params
const { t } = useI18n()
const confData = ref({})
const permissionsStore = usePermissionsStore()
const structureHelper = useStructureHelper()

// Initialiser le loader
emitter.emit('loader-global', { status: 'loading' })

const confResponse = await fetch.get('role/' + role_id, { "with": ["permissions"] })
confData.value = confResponse.data

//Calcul des permissions
//let resultat = structureHelper.getCompiledStructure())
let permissions = permissionsStore.buildPermissions([confResponse.data], false)
let structure = structureHelper.getCompiledStructure(permissions)
// Ajout de t pour les traduction des chaines dans la partie setup
// d'autres sont disponibles voir la doc https://vue-i18n.intlify.dev/guide/advanced/composition
// inutile de l'importer s'il n'y a rien dans le setup, la partie template utilise une
// une variable globale: $t qu'il n'est pas nécessaire d'importer



// Définition des constantes dont on a besoin


// Les headers de la liste, de manière générale nommer les clé comme les chmaps de la bdd
// c'est plus facile ensuite
// noter que les labels sont traduits (utilisation de t())
const headers = {
  'name': {
    label: t('data.name')
  },
  'read': {
    label: t('actions.read')
  },
  'update': {
    label: t('actions.update')
  },
  'create': {
    label: t('actions.create')
  },
  'delete': {
    label: t('actions.delete')
  }
}


const datas = ref([])
for (let key in structure.routes) {
  let item = structure.routes[key]
  datas.value.push({ "name": t(item?.menulabel) , "level": item.level, "read": item.access.read, "update": item.access.update, "create": item.access.create, "delete": item.access.delete })
}

// On coupe le loader et on update la breadcrumb
emitter.emit('loader-global', { status: 'loaded' })

</script>
<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('permission.router.show.title') }}
  </teleport>
  <teleport defer to="#teleport-content-header-actions">
    <Btn :text="$t('permission.router.edit.title')" action="main" :to="{ 'name': 'permission_edit' }" icon="plus" />
  </teleport>

  <!-- BODY -->
  <List :headers="headers" :hasTotal="false" v-model="datas" :hasSearch="false"  :isLoading="false">
    <template #slot-row-name="{ item }">
      <span :style="{ 'padding-left': (item.level * 20) + 'px' }">{{ item.name }}</span>
    </template>
  </List>
</template>
