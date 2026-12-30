<script setup>
import KeyValue from '@/components/form/KeyValue.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const version = APP_VERSION
const userAgent = navigator.userAgent

function refreshApp() {
  appStore.refresh().then(() => {
    window.location.reload(true)
  })
}
</script>

<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('profile.router.about.title') }}
  </teleport>
  <teleport defer to="#teleport-content-header-actions">
    <Btn :text="$t('actions.reloadApp')" action="main" icon="refresh" @click="refreshApp()" />
  </teleport>

  <!-- BODY -->

  <!-- App and browser versions -->
  <section class="form-section form-section--no-separator">
    <div class="grid grid--form">
      <div class="col">
        <h3 class="form-section-title">Versions</h3>
      </div>
      <div class="col col--span-2">
        <div class="grid grid--gutter-form">
          <div class="col col--span-2">
            <KeyValue :label="$t('global.system.appVersion')" :value="`v${version.app_version}`" />
          </div>
          <div class="col col--span-2">
            <KeyValue :label="$t('global.system.browserVersion')" :value="userAgent" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
