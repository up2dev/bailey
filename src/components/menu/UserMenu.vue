<script setup>
import { inject } from "vue"
import MenuItem from "@/components/menu/MenuItem.vue"
import UserID from "@/components/user/UserID.vue"
import UserAvatar from "@/components/user/UserAvatar.vue"
import { useAuthStore } from "@/stores/auth"
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const { emitter, tools } = inject("helpers")
const authStore = useAuthStore()

</script>

<template>
  <!-- User is logged in -->
  <template v-if="authStore.isAuthenticated">
    <VDropdown placement="bottom-end" popper-class="header-menu-popper">
      <Btn class="btn-user-menu btn-user-menu--logged-in"
        action="custom-2"
        @click=" emitter.emit('panel-global', {
          name: 'menu',
          action: 'close',
        })"
        v-tooltip="t('userMenu.userMenu')"
      >
        <UserID
          :userNameFirstName="authStore?.user?.name"
          :userNameLastName="authStore?.user?.surname"
          :userAvatarColor="authStore.user.id % 18" userNameSize="small" userAvatarSize="small"
        />
      </Btn>
      <template #popper>
        <div class="header-user-menu-popper-avatar">
          <UserAvatar
            :color="authStore.user.id % 18"
            :initials="tools.initials(`${authStore?.user?.name ?? ''} ${authStore?.user?.surname ?? ''}`)"
          />
          <div class="header-user-menu-popper-name"
            v-html="$t(
              'userMenu.hello',
              { name: `${authStore?.user?.name ?? ''} ${authStore?.user?.surname ?? ''}`, }
            )"
          />
          <div class="header-user-menu-popper-email">
            {{ authStore.user?.email }}
          </div>
        </div>
        <nav class="menu-nav menu-nav--user-menu">
          <ul class="menu">
            <li class="menu-separator"></li>
            <MenuItem :itemData="{
              label: $t('profile.router.show.title'),
              icon: 'user',
              route: { name: 'profile_view' },
            }" />
            <MenuItem :itemData="{
              label: $t('profile.router.password_edit.title'),
              icon: 'password',
              route: { name: 'profile_password_edit' },
            }" />
            <MenuItem :itemData="{
              label: $t('actions.logout'),
              icon: 'logout',
              route: { name: 'logout' },
            }" />
            <li class="menu-separator"></li>
            <MenuItem :itemData="{
              label: $t('profile.router.about.title'),
              icon: 'info',
              route: { name: 'about' },
            }" />
          </ul>
        </nav>
      </template>
    </VDropdown>
  </template>

  <!-- User is not logged in -->
  <template v-else>
    <Btn class="btn-user-menu" :text="$t('auth.views.login.title')" :to="{ name: 'login' }" icon="user" action="custom-2" />
  </template>
</template>

<style lang="scss" scoped>
/* USER MENU */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";

.btn-user-menu {
  // Hide anonymous user menu button label on mobile
  @include bp("xs", true) {
    :deep(> span) {
      display: none;
    }
  }

  :deep(.user-id) {
    max-width: 100%;
  }

  :deep(.user-name) {
    flex-wrap: nowrap;

    & {
      min-width: 0;
    }
    > * {
      @include tools.text-truncate();
    }
    > .user-first-name {
      flex-shrink: 0;
    }
  }

  &.btn-user-menu--logged-in {
    justify-content: flex-start;

    @include bp("xs", true) {
      :deep(.user-name) {
        display: none !important; // Ouch!
      }

      :deep(.user-avatar) {
        margin-right: 0 !important; // Ouch!
      }
    }
  }
}

.header-user-menu-popper-avatar {
  margin-top: $gutter-half;
  margin-bottom: $gutter;

  :deep(.user-avatar) {
    @include tools.h-margin(auto);
  }

  .header-user-menu-popper-name {
    margin-top: $gutter-quarter;
    text-align: center;
    font-size: $font-size-big;

    :deep(span) {
      font-weight: 500;
    }
  }

  .header-user-menu-popper-email {
    margin-top: $gutter-half;
    color: var(--color-user-menu-email);
    text-align: center;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
