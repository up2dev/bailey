<script setup>
import KeyValue from '@/components/form/KeyValue.vue'
import { ref, inject } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const { fetch } = inject('helpers')
const authStore = useAuthStore()
// route nous permet d'utiliser les parametres de la route ensuite
const route = useRoute()
const roleData = ref({})

const roleResponse = await fetch.get('role/' + route.params.role_id)

roleData.value = roleResponse.data

</script>

<template>
  <!-- HEADER -->

  <teleport defer to="#teleport-content-header-back-button">
    <BtnBack :route="{ 'name': 'role_list' }" />
  </teleport>
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('role.router.show.title') }}<span> - {{ roleData.name }}</span>
  </teleport>
  <teleport defer to="#teleport-content-header-actions">
    <Btn v-if="authStore.hasAccess('role', 'update')" :text="$t('actions.edit')" action="alt" icon="edit"
      :to="{ name: 'role_edit', param: { 'role_id': roleData.id } }" />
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
            <KeyValue :label="$t('data.name')" :value="roleData.name" />
          </div>
          <div class="col col">
            <!-- UID -->
            <KeyValue :label="$t('data.uid')" :value="roleData.uid" />
          </div>
        </div>
      </div>
    </div>
  </section>

</template>
