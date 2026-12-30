<script setup>
import Input from "@/components/form/Input.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"
import { ref, inject } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useI18n } from "vue-i18n"
import { useAuthStore } from "@/stores/auth"
import { useDictionariesStore } from "@/stores/dictionaries"

// Ajout du helper yup pour la validation du formulaire
const { fetch, useForm, emitter, yup } = inject("helpers")
const route = useRoute()
// Ajout du router pour la navigation
const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()
const dictionariesStore = useDictionariesStore()

// Détermine si nous somme en Ajout ou Edition (voir le fichier de routes correspondant)
let isUpdate = (route.params?.role_id)

// schema de validation du model
const schema = yup.object({
  id: yup.number().optional().nullable(),
  name: yup.string().required(),
  uid: yup.string().required(),
  description: yup.string().optional().nullable(),
})

const deleteModalData = ref({
  state: false,
  items: [],
})

//on prepare le formulaire et l'objet qu'il va contenir
const form = useForm(schema, { resetValuesAfterSubmit: false })
const data = ref({})

/**
 * Chargement des données nécessaires.
 */
await loadData()
async function loadData() {
  // on lance le loader
  emitter.emit("loader-global", { status: "loading" })

  // On met des éventuelles valeurs par défaut.
  //form.setFieldValue('is_active', true)
  form.setFieldValue("description", "")

  // On cherche les données pour faire un form populate
  if (isUpdate) {
    const roleResponse = await fetch.get("role/" + route.params.role_id)
    data.value = roleResponse.data
    form.populate(data.value)
  }

  //on coupe le loader
  emitter.emit("loader-global", { status: "loaded" })
}

/**
 * Gesion des valeurs du formulaires et fait l 'appel à l api si formulaire valide (yup validation)
 */
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  try {
    // validate() rejette une ValidationError si le formulaire est invalide
    const formValues = await form.validate()

    // Attention de supprimer id si nous sommes en création sinon l'appel store plus loin fera un PUT
    if (!isUpdate) {
      delete formValues.id
    }

    // le fetch store determine seul s'il s'agit d'un PUT ou d'un POST
    const roleResponse = await fetch.store("role", formValues)

    if (roleResponse?.meta?.success) {
      await dictionariesStore.refresh("role")
      emitter.emit("alert", {
        type: "success",
        content: isUpdate ? t("role.views.updated") : t("role.views.created"),
      })
      if (!isUpdate) {
        router.push({ name: "role_list" })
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
      <BtnBack :route="{ name: 'role_list' }" />
    </teleport>
    <teleport defer to="#teleport-content-header-title-mode">
      <template v-if="isUpdate">{{ $t("role.router.edit.title") }}</template>
      <template v-else>{{ $t("role.router.create.title") }}</template>
    </teleport>
    <teleport defer to="#teleport-content-header-title-text">
      <template v-if="isUpdate">- {{ data.name }}</template>
    </teleport>
    <teleport defer to="#teleport-content-header-actions">
      <Btn
        v-if="authStore.hasAccess('role', 'delete') && isUpdate"
        :text="$t('role.views.delete')"
        action="important"
        icon="delete"
        @click="((deleteModalData.state = true), (deleteModalData.items = [data]))"
      />
    </teleport>

    <!-- BODY -->

    <!-- Role name and UID  -->
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">{{ $t("data.information", 2) }}</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col">
              <!-- Name -->
              <Input name="name" :label="$t('data.name')" useForm v-model="form" />
            </div>
            <div class="col col">
              <!-- UID -->
              <Input name="uid" :label="$t('data.uid')" useForm v-model="form" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <teleport defer to="#teleport-content-footer-actions">
      <Btn :text="$t('actions.cancel')" action="alt" :to="{ name: 'role_list' }" />
      <Btn :text="$t('role.views.save')" action="main" @click="handleSubmit()" />
    </teleport>
  </form>

  <!-- DELETE ROLE(S) MODAL -->
  <DeleteModal endpoint="role" :data="deleteModalData" :to="{ name: 'role_list' }" :textItem="{
    title: 'role.modal.delete.title',
    alert: 'role.views.deleted',
  }" @deleted="dictionariesStore.refresh('role')">
    <template v-slot:slot-body="{ data }">
      <template v-if="data.length > 0">
        <p v-if="data.length === 1" v-html="$t('role.modal.delete.confirm', { name: data[0].name })" />
        <p>{{ $t("global.message.irreversibleAction") }}</p>
      </template>
    </template>
  </DeleteModal>
</template>
