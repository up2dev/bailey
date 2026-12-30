<script setup>
import LanguageMenu from '@/components/menu/LanguageMenu.vue'
import ThemeMenu from "@/components/menu/ThemeMenu.vue"
import Logo from "@/components/base/Logo.vue"

const CONFIG = {
  hasOnlyOneLocale: import.meta.env.VITE_SUPPORTED_LOCALES.split(",").length === 1,
  version : APP_VERSION.app_version,
  appName : import.meta.env.VITE_APP_NAME,
}
</script>

<template>
  <div class="auth-menus">
    <LanguageMenu v-if="!CONFIG.hasOnlyOneLocale" />
    <ThemeMenu />
  </div>
  <Section>
    <Container>
      <div class="auth-form-container">
        <!-- HEADER -->
        <div class="auth-form-header">
          <Logo desktop always-visible no-link auth />
        </div>

        <!-- BODY -->
        <div class="auth-form-wrapper">
          <div class="auth-form-content">
            <slot name="content"></slot>
          </div>
          <div class="auth-form-image"></div>
        </div>

        <!-- FOOTER -->
        <div class="auth-form-footer">
          {{ CONFIG.appName }} v{{ CONFIG.version }}
        </div>
      </div>
    </Container>
  </Section>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";

.auth-menus {
  position: absolute;
  top: $gutter-quarter;
  right: $gutter-quarter;
  display: flex;
  gap: $gutter-quarter;

  @include bp('sm') {
    top: $gutter-half;
    right: $gutter-half;
  }
}

.auth-form-container {
  position: relative;

  @include bp('xs') {
    width: 44.4rem;
    @include tools.absolute-center();
  }

  @include bp('md') {
    width: 92.8rem;
  }
}

.auth-form-header {
  @include tools.v-padding($gutter);
  display: flex;
  justify-content: center;

  @include bp('xs') {
    width: 100%;
    position: absolute;
    top: 0;
    left: 0;
    transform: translateY(-100%);
  }
}

.auth-form-wrapper {
  background-color: var(--color-body-base-bg);
  @include shadows.shadow(5);

  @include bp('md') {
    display: flex;

    > * {
      flex-basis: 50%;
      width: 50%;
      flex-grow: 0;
      flex-shrink: 0;
    }
  }
}

.auth-form-content {
  padding: $gutter;

  @include bp('sm') {
    padding: $gutter-double;
  }

  h1 {
    margin-top: 0;
    margin-bottom: $gutter;
  }
}

.auth-form-footer {
  @include tools.v-padding($gutter-half);
  text-align: center;
}

.auth-form-image {
  background-color: var(--color-auth-form-image-bg);
  background-image: url("@/assets/img/static/login-bg.svg");
  background-position: 2.6rem 1.4rem;
  background-repeat: no-repeat;
}

:deep(.auth-form-links) {
  margin-top: $gutter;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: $gutter-half;
  line-height: $line-height-small;
}

:deep(.auth-form-methods) {
  display: grid;
  gap: $gutter-half;
}
</style>
