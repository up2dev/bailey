<script setup>
import List from '@/components/list/List.vue'
import { ref, inject } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { usePermissionsStore } from "@/stores/permissions"
import Checkbox from '@/components/form/Checkbox.vue'

// Ajout des helpers que le starter offre voir src\helpers\helpers.js
const { emitter, fetch, useStructureHelper } = inject('helpers')
const route = useRoute()
const { role_id } = route.params
const { t } = useI18n()
const confData = ref({})

const permissionsStore = usePermissionsStore()
const structureHelper = useStructureHelper()

emitter.emit('loader-global', { status: 'loading' })

//Chargement des permissions
const permissionsResponse = await fetch.get('permission?limit=0')
const allPermissions = permissionsStore.getAllPermissions(permissionsResponse)


let permissions = null
let structure = null

//Data de ref pour la liste
let datas = ref([])

let uid = 0

//Chargement des données / MAJ de la liste
async function loadDatas() {
  const confResponse = await fetch.get('role/' + role_id, { "with": ["permissions"] })
  confData.value = confResponse.data

  permissions = permissionsStore.buildPermissions([confResponse.data], false)
  structure = structureHelper.getCompiledStructure(permissions, allPermissions)

  datas.value.splice(0)
  for (let key in structure.routes) {
    let item = structure.routes[key]
    let readItem = {
      'result': item.access.read,
      'disabled': false,
      'exists': true,
      'need': [],
      'computed': item.computed.read,
      'permissions': []
    }
    let found = false
    for (const c in item.computed.read) {
      if (item.computed.read[c].notexists) {
        readItem.exists = false
      }
      if (!item.computed.read[c].linked && item.computed.read[c].acces === false) {
        readItem.need.push(c)
        readItem.disabled = true
      }
      if (!item.api.linked) {
        readItem.disabled = true
      }
      if (item.computed.read[c].linked) {
        found = true
      }
    }
    if (!found) {
      readItem.disabled = true
    }
    let createItem = {
      'result': item.access.create,
      'disabled': false,
      'exists': true,
      'need': [],
      'computed': item.computed.create,
      'permissions': []
    }
    found = false
    for (const c in item.computed.create) {
      if (item.computed.create[c].notexists) {
        createItem.exists = false
      }
      if (!item.computed.create[c].linked && item.computed.create[c].acces === false) {
        createItem.need.push(c)
        createItem.disabled = true
      }
      if (!item.api.linked) {
        createItem.disabled = true
      }
      if (item.computed.create[c].linked) {
        found = true
      }
    }
    if (!found) {
      createItem.disabled = true
    }

    let updateItem = {
      'result': item.access.update,
      'disabled': false,
      'exists': true,
      'computed': item.computed.update,
      'need': [],
      'permissions': []
    }
    found = false
    for (const c in item.computed.update) {
      if (item.computed.update[c].notexists) {
        updateItem.exists = false
      }
      if (!item.computed.update[c].linked && item.computed.update[c].acces === false) {
        updateItem.need.push(c)
        updateItem.disabled = true
      }
      if (!item.api.linked) {
        updateItem.disabled = true
      }
      if (item.computed.update[c].linked) {
        found = true
      }
    }
    if (!found) {
      updateItem.disabled = true
    }
    let deleteItem = {
      'result': item.access.delete,
      'disabled': false,
      'exists': true,
      'computed': item.computed.delete,
      'need': [],
      'permissions': []
    }
    found = false
    for (const c in item.computed.delete) {
      if (item.computed.delete[c].notexists) {
        deleteItem.exists = false
      }
      if (!item.computed.delete[c].linked && item.computed.delete[c].acces === false) {
        deleteItem.need.push(c)
        deleteItem.disabled = true
      }
      if (!item.api.linked) {
        deleteItem.disabled = true
      }
      if (item.computed.delete[c].linked) {
        found = true
      }
    }
    if (!found) {
      deleteItem.disabled = true
    }
    //Cas particulier, si l'item n'est lié à rien (toujours accès)
    if (isEmpty(readItem.computed)) {
      readItem.disabled = true
    }
    //Autre cas particulier si l'item n'est lié à aucun computed avec linked = true

    if (readItem.disabled || !readItem.result) {
      createItem.disabled = true
      updateItem.disabled = true
      deleteItem.disabled = true
    }

    uid = uid+1
    datas.value.push({ "uid" : uid, "name": item?.menulabel ? t(`${item.menulabel}`) : key, "level": item.level, "read": readItem, "update": updateItem, "create": createItem, "delete": deleteItem })
  }

  emitter.emit('loader-global', { status: 'loaded' })

}

function isEmpty(obj) {
  return Object.keys(obj).length === 0;
}

loadDatas()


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


async function changePermission(item, method) {
  let permToGet = []
  for (const key in item[method].computed) {
    let parts = key.split(':')
    if (parts.length > 1 && parts[1] == 'PERMISSION') {
      if (item[method].computed[key].linked) {
        permToGet.push(parts[0])
      }
    } else {
      if (item[method].computed[key].linked) {
        permToGet.push(allPermissions.routes[key][0])
      }
    }

  }


  //Si on supprime, et si on supprime le droit de lecture, on supprime tous les autres droits

  if (!item[method].result && method == 'read') {
    for (const key in item['update'].computed) {
      if (item['update'].computed[key].linked) {
        permToGet.push(allPermissions.routes[key][0])
      }
    }
    for (const key in item['create'].computed) {
      if (item['create'].computed[key].linked) {
        permToGet.push(allPermissions.routes[key][0])
      }
    }
    for (const key in item['delete'].computed) {
      if (item['delete'].computed[key].linked) {
        permToGet.push(allPermissions.routes[key][0])
      }
    }
  }


  let permIds = []

  for (const permission of confData.value.permissions) {
    permIds.push(permission.id)
  }



  //On supprime ou on ajoute les permissions nécessaires
  if (item[method].result) {
    //On ajoute
    for (const perm of permToGet) {
      permIds.push(allPermissions.permissions[perm][0].id)
    }
  } else {
    //On supprime
    for (const perm of permToGet) {
      const index = permIds.indexOf(allPermissions.permissions[perm][0].id);
      if (index >= 0) {
        permIds.splice(index, 1);
      }
    }
  }

  //On prépare le tableau des permissions du rôle
  let formValues = {
    'name': confData.value.name,
    'permissions': []
  }
  for (const permId of permIds) {
    formValues.permissions.push({ "id": permId })
  }


  try {
    emitter.emit('loader-global', { status: 'loading' })
    await fetch.put('role/' + role_id, formValues)

    await loadDatas()
  } catch {
    emitter.emit('loader-global', { status: 'loaded' })
    emitter.emit('alert', { type: 'error', content: t('global.message.errorOccured') })
  }

}

</script>



<template>

  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-back-button">
    <Btn action="tool" icon="arrow-left" :aria-label="$t('actions.back')" :to="{ 'name': 'permission_id' }" />
  </teleport>
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('permission.router.edit.title') }}
  </teleport>


  <!-- List -->
  <List :headers="headers" :listHelper="list" :hasTotal="false" v-model="datas"
    :isLoading="false" :hasSearch="false">

    <template #slot-row-name="{ item }">
      <span :style="{ 'padding-left': (item.level * 20) + 'px' }">{{ item.name }}</span>
    </template>

    <template #slot-row-read="{ item }">
      <Checkbox @change="changePermission(item, 'read')"
        v-if="(item.read.result === true || item.read.result === false) && item.read.exists" :name="`read_` + item.uid"
        :disabled="item.read.disabled" :items="[true]" toggle exitBoolean inline v-model="item.read.result" />
      <template v-if="(item.read.result !== true && item.read.result !== false)">-</template>
      <template v-if="(!item.read.exists)">/!\</template>
    </template>

    <template #slot-row-update="{ item }">
      <Checkbox @change="changePermission(item, 'update')"
        v-if="(item.update.result === true || item.update.result === false) && item.update.exists"
        :name="`update_` + item.uid" :disabled="item.update.disabled" :items="[true]" toggle exitBoolean inline
        v-model="item.update.result" />
      <template v-if="(item.update.result !== true && item.update.result !== false)">-</template>
      <template v-if="(!item.update.exists)">/!\</template>
    </template>

    <template #slot-row-create="{ item }">
      <Checkbox @change="changePermission(item, 'create')"
        v-if="(item.create.result === true || item.create.result === false) && item.create.exists"
        :name="`create_` + item.uid" :disabled="item.create.disabled" :items="[true]" toggle exitBoolean inline
        v-model="item.create.result" />
      <template v-if="(item.create.result !== true && item.create.result !== false)">-</template>
      <template v-if="(!item.create.exists)">/!\</template>
    </template>

    <template #slot-row-delete="{ item }">
      <Checkbox @change="changePermission(item, 'delete')"
        v-if="(item.delete.result === true || item.delete.result === false) && item.delete.exists"
        :name="`delete_` + item.uid" :disabled="item.delete.disabled" :items="[true]" toggle exitBoolean inline
        v-model="item.delete.result" />
      <template v-if="(item.delete.result !== true && item.delete.result !== false)">-</template>
      <template v-if="(!item.delete.exists)">/!\</template>
    </template>
  </List>

</template>
