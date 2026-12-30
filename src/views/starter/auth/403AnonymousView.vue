<template>
  <!-- HEADER -->

  <teleport defer to="#teleport-content-header-title-mode">
    {{ $t('auth.views.40x.oops') }}
  </teleport>
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('auth.views.40x.problem') }}
  </teleport>

  <!-- BODY -->

  <p class="font-size-big">{{ $t('auth.views.40x.403AnonymousMessage') }}</p>

  <!-- FOOTER -->

  <teleport defer to="#teleport-content-footer-actions">
    <Btn :text="$t('auth.views.global.logIn')" action="main" />
  </teleport>

</template>
