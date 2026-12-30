<script setup>
import List from "@/components/list/List.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"
import Select from "@/components/form/Select.vue"
import Modal from "@/components/layout/Modal.vue"
import Tag from "@/components/base/Tag.vue"
import UserID from "@/components/user/UserID.vue"
import ListActions from "@/components/list/ListActions.vue"

import { ref, inject } from "vue"
import { useDictionariesStore } from "@/stores/dictionaries"
import { getStates } from "@/helpers/dictionaries.helper"
import { useAuthStore } from "@/stores/auth"
import { useI18n } from "vue-i18n"
import { useRouter } from 'vue-router'

const { fetch, useList, emitter } = inject("helpers")

const dictionariesStore = useDictionariesStore()
const authStore = useAuthStore()
const { t } = useI18n()
const router = useRouter()

emitter.emit("loader-global", { status: "loading" })

const pwdRenewModal = ref({
  state: false,
  data: {},
})

const deleteModalData = ref({
  state: false,
  items: [],
})

const twoFactorResetModal = ref({
  state: false,
  data: {},
})

const canResetTwoFactor = authStore.hasAccess("user_2fa_reset", "read")

const headers = {
  id: {
    label: t("data.ID"),
    size: "shrink",
    align: "right",
    sortable: true,
    hidden: "sm",
  },
  name: {
    label: t("data.user"),
    sortable: true,
    searchable: true,
    searchableFields: ["surname", "name"],
  },
  login: {
    label: t("data.email"),
    sortable: true,
    searchable: true,
    hidden: "xs",
  },

  created_at: {
    label: t("data.createdAt"),
    sortable: true,
    hidden: "md",
  },
  is_active: {
    label: t("data.status"),
    sortable: true,
    filterable: true,
    filterData: {
      operator: "ISBOOL",
      valueField: "value",
      displayField: "name",
    },
    hidden: "sm",
  },
  roles: {
    label: t("data.roles"),
    sortable: true,
    sortableFields: ["roles.name"],
    filterable: true,
    filterData: {
      operator: "IN",
      valueField: "uid",
      displayField: "name",
      relation: "roles",
    },
    hidden: "sm",
  },
  actions: {
    label: t("data.actions"),
    size: "shrink",
  },
}

const list = useList(headers)
await list.apiWrapper("user")

emitter.emit("loader-global", { status: "loaded" })

async function pwdRenew(data) {
  list.isLoading.value = true
  pwdRenewModal.value.state = false
  try {
    await fetch.put("user/" + data.id + "/pwd/renew")
    emitter.emit("alert", {
      type: "success",
      content: t("user.views.pwdRenew"),
    })
    list.isLoading.value = false
  } catch {
    emitter.emit("alert", {
      type: "error",
      content: t("global.message.errorOccured"),
    })
    list.isLoading.value = false
  }
}

async function twoFactorReset(data) {
  list.isLoading.value = true
  twoFactorResetModal.value.state = false
  try {
    await fetch.remove("user/" + data.id + "/2fa")
    emitter.emit("alert", {
      type: "success",
      content: t("user.views.twoFactorReset"),
    })
  } catch {
    emitter.emit("alert", {
      type: "error",
      content: t("global.message.errorOccured"),
    })
  }
  list.isLoading.value = false
}

function getActions(item) {
  return [
    {
      type: 'view',
      access: 'user',
      route: { name: 'user_id', params: { user_id: item.id } },
    },
    {
      type: 'edit',
      access: 'user',
      route: { name: 'user_edit', params: { user_id: item.id } },
    },
    {
      type: 'delete',
      access: 'user',
      onClick: () => { deleteModalData.value.state = true; deleteModalData.value.items = [item] },
    },
    {
      type: 'custom',
      icon: 'password',
      label: t('auth.views.forgottenPassword.resetPassword'),
      access: 'user',
      method: 'update',
      onClick: () => { pwdRenewModal.value.state = true; pwdRenewModal.value.data = item },
    },
    {
      type: 'custom',
      icon: 'undo',
      label: t('user.views.twoFactorResetAction'),
      hidden: !canResetTwoFactor || item.id === authStore.user?.id,
      onClick: () => { twoFactorResetModal.value.state = true; twoFactorResetModal.value.data = item },
    },
  ]
}
</script>

<template>
  <!-- HEADER -->

  <teleport defer to="#teleport-content-header-title-text">
    {{ $t("user.router.list.title") }} <span class="title-counter">{{ list.meta?.value.count_over }}</span>
  </teleport>
  <teleport defer to="#teleport-content-header-actions">
    <Btn :text="$t('user.views.create')" :to="{ name: 'user_create' }" icon="plus" action="main" />
  </teleport>

  <!-- BODY -->

  <!-- List -->
  <List
    v-model="list.items.value"
    :headers="headers"
    :listHelper="list"
    :meta="list.meta.value"
    :isLoading="list.isLoading.value"
    hasClickOnRow
    @rowClick="(item) => router.push({ name: 'user_id', params: { user_id: item.id } })"
    :hasFilters="true"
    hasPerPage
  >
    <template v-slot:slot-filters="{ localFilters }">
      <div class="grid">
        <div class="col">
          <Select name="is_active" :options="getStates($t)" label="Actif" v-model="localFilters.is_active" />
        </div>
        <div class="col">
          <Select name="roles" multiple :options="dictionariesStore.get('role')" label="Roles" v-model="localFilters.roles"
            with-tags valueField="uid" />
        </div>
      </div>
    </template>

    <template #slot-row-name="{ item }">
        <UserID :userNameFirstName="item.name" :userNameLastName="item.surname" :userAvatarColor="1234"
          userNameSize="small" userAvatarSize="small" />
    </template>

    <template #slot-row-roles="{ item }">
      <template v-if="item?.roles && item.roles.length === 0">{{ null }}</template>
      <div class="tags tags--one-by-line">
        <template v-for="(role, index) in item.roles" :key="index">
          <Tag :text="role.name" />
        </template>
      </div>
    </template>

    <template #slot-row-is_active="{ item }">
      <template v-if="item.is_active">
        {{ $t("data.active") }}
      </template>
      <template v-else>
        {{ $t("data.inactive") }}
      </template>
    </template>

    <template #slot-row-created_at="{ item }">
      <span class="text-transform-capitalize">{{ $d(item.created_at, "long") }}</span>
    </template>

    <template #slot-row-actions="{ item }">
      <ListActions :actions="getActions(item)" />
    </template>
  </List>

  <!---PASSWORD RENEW MODAL----->
  <Modal :title="$t('auth.views.forgottenPassword.resetPassword')" :active="pwdRenewModal.state"
    :data="pwdRenewModal.data" @modal-close="pwdRenewModal.state = false">
    <template v-slot:modal-body="{ data }">
      <p v-html="$t('user.modals.resetPassword.confirm', { email: data.email })" />
    </template>
    <template v-slot:modal-footer="{ data }">
      <Btn :text="$t('actions.cancel')" action="alt" @click="pwdRenewModal.state = false" />
      <Btn :text="$t('actions.confirm')" action="main" @click="pwdRenew(data)" />
    </template>
  </Modal>

  <!-- TWO-FACTOR RESET MODAL -->
  <Modal :title="$t('user.views.twoFactorResetAction')" :active="twoFactorResetModal.state"
    :data="twoFactorResetModal.data" @modal-close="twoFactorResetModal.state = false">
    <template v-slot:modal-body="{ data }">
      <p v-html="$t('user.modals.twoFactorReset.confirm', { email: data.email })" />
    </template>
    <template v-slot:modal-footer="{ data }">
      <Btn :text="$t('actions.cancel')" action="alt" @click="twoFactorResetModal.state = false" />
      <Btn :text="$t('actions.confirm')" action="main" @click="twoFactorReset(data)" />
    </template>
  </Modal>

  <!-- DELETE USER(S) MODAL -->
  <DeleteModal endpoint="user" :data="deleteModalData" :to="{ name: 'user_list' }" :textItem="{
    title: 'user.modals.delete.title',
    alert: 'user.views.deleted',
  }">
    <template v-slot:slot-body="{ data }">
      <template v-if="data.length > 0">
        <p v-if="data.length === 1"
          v-html="$t('user.modals.delete.confirm', { firstName: data[0].name, lastName: data[0].surname })" />
        <template v-else>
          <p v-html="$t('user.modals.delete.confirm', data.length)" />
          <ul>
            <li v-for="user in data" :key="user.id">
              <UserID :userNameFirstName="user.name" :userNameLastName="user.surname" :userAvatarColor="9"
                userNameSize="small" userAvatarSize="small" />
            </li>
          </ul>
        </template>
        <p>{{ $t("global.message.irreversibleAction") }}</p>
      </template>
    </template>
  </DeleteModal>
</template>
