<script setup>
import List from "@/components/list/List.vue"
import ListActions from "@/components/list/ListActions.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"

import { ref, inject } from "vue"
import { useI18n } from "vue-i18n"
import { useRouter } from 'vue-router'
import { useDictionariesStore } from "@/stores/dictionaries"

const { useList, emitter } = inject("helpers")
const dictionariesStore = useDictionariesStore()
const { t } = useI18n()
const router = useRouter()

emitter.emit("loader-global", { status: "loading" })

const deleteModalData = ref({
  state: false,
  items: [],
})

const headers = {
  id: {
    label: t("data.ID"),
    size: "shrink",
    align: "center",
    sortable: true,
    hidden: "sm",
  },
  name: {
    label: t("data.name"),
    sortable: true,
    searchable: true,
  },
  uid: {
    label: t("data.uid"),
    sortable: true,
    searchable: true,
    hidden: "xs",
  },
  actions: {
    label: t("actions.actions"),
    size: "shrink",
  },
}

const list = useList(headers)
await list.apiWrapper("role")

emitter.emit("loader-global", { status: "loaded" })

function getActions(item) {
  return [
    {
      type: "view",
      access: "role",
      route: { name: "role_id", params: { role_id: item.id } },
    },
    {
      type: "edit",
      access: "role",
      route: { name: "role_edit", params: { role_id: item.id } },
    },
    {
      type: "custom",
      icon: "password",
      label: t("permission.views.see"),
      access: "permission",
      method: "read",
      route: { name: "permission_id", params: { role_id: item.id } },
    },
    {
      type: "delete",
      access: "role",
      onClick: () => {
        deleteModalData.value.state = true
        deleteModalData.value.items = [item]
      },
    },
  ]
}
</script>

<template>
  <!-- HEADER -->

  <teleport defer to="#teleport-content-header-title-text">
    {{ $t("role.router.list.title") }} <span class="title-counter">{{ list.meta?.value.count_over }}</span>
  </teleport>
  <teleport defer to="#teleport-content-header-actions">
    <Btn :text="$t('role.views.create')" :to="{ name: 'role_create' }" icon="plus" action="main" />
  </teleport>

  <!-- BODY -->

  <!-- List -->
  <List
    v-model="list.items.value"
    :headers="headers"
    :listHelper="list"
    :meta="list.meta.value"
    :isLoading="list.isLoading.value"
    hasPerPage
    hasClickOnRow
    @rowClick="(item) => router.push({ name: 'role_id', params: { role_id: item.id } })"
  >
    <template #slot-row-name="{ item }">
      {{ item.name }}
    </template>

    <template #slot-row-actions="{ item }">
      <ListActions :actions="getActions(item)" />
    </template>
  </List>

  <!-- DELETE MODAL -->
  <DeleteModal
    endpoint="role"
    :data="deleteModalData"
    :to="{ name: 'role_list' }"
    :textItem="{
      title: 'role.modal.delete.title',
      alert: 'role.views.deleted',
    }"
    @deleted="dictionariesStore.refresh('role')"
  >
    <template v-slot:slot-body="{ data }">
      <template v-if="data.length > 0">
        <p v-if="data.length === 1" v-html="$t('role.modal.delete.confirm', { name: data[0].name })" />
        <p v-else v-html="$t('role.modal.delete.confirm', data.length)" />
        <p>{{ $t("global.message.irreversibleAction") }}</p>
      </template>
    </template>
  </DeleteModal>
</template>
