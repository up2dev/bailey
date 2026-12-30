<script setup>
import { inject } from "vue"
import { useAuthStore } from "@/stores/auth"
import { usePermissionsStore } from "@/stores/permissions"

const {  emitter, fetch, useStructureHelper } = inject("helpers")

emitter.emit("loader-global", { status: "loading" })

const authStore = useAuthStore()
const permissionsStore = usePermissionsStore()
const structureHelper = useStructureHelper()

const permissionsResponse = await fetch.get("permission?limit=0")
const allPermissions = permissionsStore.getAllPermissions(permissionsResponse)
const structure = structureHelper.getCompiledStructure([], allPermissions)

emitter.emit("loader-global", { status: "loaded" })
</script>

<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('tools.router.list.title') }}
  </teleport>

  <!-- Dashboard -->
  <div class="dashboard">
    <template v-for="item in structure.routes.tools.children" :key="item.route">
      <div v-if="authStore.hasAccess(item.route, 'read')"  class="dashboard-card">
        <div class="dashboard-card-header">
          <h2 class="dashboad-card-title h3">{{ $t(`tools.router.${item.route}.menu`) }}</h2>
        </div>
        <div class="dashboard-card-body"></div>
        <div class="dashboard-card-footer">
          <Btn :text="$t('actions.view')" :to="{ name: item.route}" action="main" icon="chevron-right" icon-after />
        </div>
      </div>
    </template>
  </div>
</template>
