<template>
  <!-- HEADER -->

  <teleport defer to="#teleport-content-header-title-mode">
    {{ $t('auth.views.40x.oops') }}
  </teleport>
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('auth.views.40x.problem') }}
  </teleport>

  <!-- BODY -->

  <p class="font-size-big">{{ $t('auth.views.40x.403Message') }}</p>

  <!-- FOOTER -->

  <teleport defer to="#teleport-content-footer-actions">
    <Btn :text="$t('auth.views.40x.homepage')" action="main" :to="{ 'name': 'home' }" />
  </teleport>

</template>
