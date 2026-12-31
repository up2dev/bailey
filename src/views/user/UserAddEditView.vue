<script setup>
import Checkbox from "@/components/form/Checkbox.vue"
import Select from "@/components/form/Select.vue"
import Input from "@/components/form/Input.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"
import UserAvatar from "@/components/user/UserAvatar.vue"

import { ref, inject, reactive } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useDictionariesStore } from "@/stores/dictionaries"
import { useI18n } from "vue-i18n"
import { useAuthStore } from "@/stores/auth"
import BtnBack from "@/components/base/BtnBack.vue"

const { fetch, tools, useForm, emitter, yup } = inject("helpers")

const route = useRoute()
const router = useRouter()
const dictionariesStore = useDictionariesStore()
const authStore = useAuthStore()
const { t } = useI18n()

// la différence entre la route add et edit
let isUpdate = route.params?.user_id

// schema de validation du model
const schema = yup.object({
  id: yup.number().optional(),
  name: yup.string().required(),
  surname: yup.string().required(),
  email: yup.string().email().required(),
  roles: yup.array().of(
    yup.object().shape({
      id: yup.number().required(),
    }),
  ),
  is_active: yup.boolean().required(),
})

const deleteModalData = reactive({
  state: false,
  items: [],
})

// On prepare le formulaire et l'objet qui va contenir
const form = useForm(schema)
const data = ref({})

/**
 * Chargement des données nécessaires.
 */
await loadData()
async function loadData() {
  // on lance le loader
  emitter.emit("loader-global", { status: "loading" })

  // On met des éventuelles valeurs par défaut.
  form.setFieldValue("is_active", true)

  // On cherche les données pour faire un form populate
  if (isUpdate) {
    const dataResponse = await fetch.get("user/" + route.params.user_id)
    data.value = dataResponse.data
    form.populate(data.value)
  }

  //on coupe le loader
  emitter.emit("loader-global", { status: "loaded" })
}

/**
 * Gesion des valeurs du formulaires et fait l 'appel à l api
 */
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  try {
    // validate() rejette une ValidationError si le formulaire est invalide
    const formValues = await form.validate()

    formValues.login = formValues.email
    const authStoreResponse = await fetch.store("user", formValues)

    if (authStoreResponse?.meta?.success) {
      if (isUpdate) {
        data.value = authStoreResponse.data
        if (data.value.id === authStore.user.id) {
          authStore.refreshUserData(data.value)
        }
      }
      emitter.emit("alert", {
        type: "success",
        content: isUpdate ? t("user.views.updated") : t("user.views.created"),
      })
      if (!isUpdate) {
        form.resetValues()
        router.push({ name: "user_list" })
      }
    }
  } catch (error) {
    // validation : l'alerte et form.errors sont déjà gérées par le form helper.
    // sinon : erreur API (400, 422, ...) rejetée par le fetch helper
    if (!(error instanceof yup.ValidationError)) {
      form.handleApiError(error)
    }
  } finally {
    emitter.emit("loader-global", { status: "loaded" })
  }
}
</script>

<template>
  <form>
    <!-- HEADER -->

    <teleport defer to="#teleport-content-header-back-button">
      <BtnBack :route="{ name: 'user_list' }" />
    </teleport>
    <teleport defer to="#teleport-content-header-title-mode">
      <template v-if="isUpdate">{{ $t("user.router.edit.title") }}</template>
      <template v-else>{{ $t("user.router.create.title") }}</template>
    </teleport>
    <teleport defer to="#teleport-content-header-title-text">
      <template v-if="isUpdate">- {{ data.name }} {{ data.surname }}</template>
    </teleport>
    <teleport defer to="#teleport-content-header-actions">
      <Btn
        v-if="authStore.hasAccess('user', 'delete') && isUpdate"
        :text="$t('user.views.delete')"
        action="important"
        icon="delete"
        @click="tools.openModal(deleteModalData, { items: [data] })"
      />
    </teleport>

    <!-- BODY -->

    <!-- Avatar -->
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col"></div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <UserAvatar
                :initials="tools.initials(`${data.name} ${data.surname}`)"
                size="large"
                :color="data.id ? data.id % 18 : 14"
                class="margin-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Identity -->
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">{{ $t("data.identity") }}</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col">
              <Input name="name" :label="$t('data.firstName')" required useForm v-model="form" />
            </div>
            <div class="col col">
              <Input name="surname" :label="$t('data.lastName')" required useForm v-model="form" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Email -->
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">{{ $t("data.email") }}</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <Input name="email" :label="$t('data.email')" required useForm v-model="form" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Roles and is-active -->
    <section class="form-section form-section--no-separator">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">{{ $t("data.status") }}</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <Select
                name="roles"
                :label="$t('data.roles')"
                required
                :options="dictionariesStore.get('role')"
                multiple
                with-tags
                useForm
                v-model="form"
              />
            </div>
            <div class="col col--span-2">
              <Checkbox
                name="is_active"
                :label="$t('data.isActive')"
                required
                :items="[true]"
                toggle
                exitBoolean
                useForm
                v-model="form"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->

    <teleport defer to="#teleport-content-footer-actions">
      <Btn :text="$t('actions.cancel')" action="alt" :to="{ name: 'user_list' }" />
      <Btn :text="$t('user.views.save')" action="main" @click="handleSubmit()" />
    </teleport>
  </form>

  <!-- DELETE USER(S) MODAL -->

  <DeleteModal
    endpoint="user"
    :data="deleteModalData"
    :to="{ name: 'user_list' }"
    :textItem="{
      title: 'user.modals.delete.title',
      alert: 'user.views.deleted',
    }"
  >
    <template v-slot:slot-body="{ data }">
      <template v-if="data.length > 0">
        <p
          v-if="data.length === 1"
          v-html="
            $t('user.modals.delete.confirm', { firstName: data[0].name, lastName: data[0].surname })
          "
        />
        <p>{{ $t("global.message.irreversibleAction") }}</p>
      </template>
    </template>
  </DeleteModal>
</template>
