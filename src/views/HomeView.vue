<template>
  <div class="dashboard">
    <div class="dashboard-card">
      <div class="dashboard-card-header">
        <h3>{{ $t("starter.views.home.componentsTitle") }}</h3>
      </div>
      <div class="dashboard-card-body">
        <p>{{ $t("starter.views.home.componentsText") }}</p>
      </div>
      <div class="dashboard-card-footer">
        <Btn :text="$t('starter.views.home.componentsLink')" :to="{ name: 'styleguide-home' }" action="main" icon="chevron-right" icon-after />
      </div>
    </div>

    <div class="dashboard-card">
      <div class="dashboard-card-header">
        <h3>{{ $t("starter.views.home.apiTitle") }}</h3>
      </div>
      <div class="dashboard-card-body">
        <p>{{ $t("starter.views.home.apiText") }}</p>
      </div>
      <div class="dashboard-card-footer">
        <Btn :text="$t('starter.views.home.apiLink')" href="https://github.com/up2dev/stronghold" target="_blank" action="main" />
      </div>
    </div>
  </div>
</template>
