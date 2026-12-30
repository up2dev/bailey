<script setup>
import MenuItem from "@/components/menu/MenuItem.vue"
import { useAuthStore } from "@/stores/auth"
const authStore = useAuthStore()
</script>

<template>
  <template v-if="authStore.hasAccess('administration')">
    <h3 class="menu-title">{{ $t("administration.router.menu") }}</h3>
    <nav class="menu-nav menu-nav--main-menu">
      <ul class="menu">
        <li>
          <h4 class="menu-subtitle">{{ $t("administration.router.menu") }}</h4>
        </li>
        <MenuItem
          v-if="authStore.hasAccess('user')"
          :itemData="{
            label: $t('user.router.list.menu'),
            icon: 'user-group',
            route: { name: 'user_list' },
          }"
        />
        <MenuItem
          v-if="authStore.hasAccess('tools')"
          :itemData="{
            label: $t('role.router.list.menu'),
            icon: 'password',
            route: { name: 'role_list' },
          }"
        />
        <MenuItem
          v-if="authStore.hasAccess('tools')"
          :itemData="{
            label: $t('tools.router.list.menu'),
            icon: 'settings',
            route: { name: 'tools_list' },
          }"
        />
        <MenuItem
          v-if="authStore.hasAccess('styleguide-home')"
          :itemData="{
            label: $t('styleguide.router.home.menu'),
            icon: 'info',
            isDropdown: true,
            dropdownId: 'styleguide-alt',
          }"
        >
          <ul class="menu">
            <li>
              <h4 class="menu-subtitle">{{ $t("styleguide.router.home.menu") }}</h4>
            </li>
            <MenuItem :itemData="{ label: $t('actions.back'), isBack: true, dropdownId: 'styleguide-alt' }" />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.colors.menu'),
                icon: 'dot',
                route: { name: 'colors' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.typography.menu'),
                icon: 'dot',
                route: { name: 'typography' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.icons.menu'),
                icon: 'dot',
                route: { name: 'icons' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.buttons.menu'),
                icon: 'dot',
                route: { name: 'buttons' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.lists.menu'),
                icon: 'dot',
                route: { name: 'lists' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.layout.menu'),
                icon: 'dot',
                route: { name: 'layout' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.tabs.menu'),
                icon: 'dot',
                route: { name: 'tabs' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.forms.menu'),
                icon: 'dot',
                route: { name: 'forms' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.dataimport.menu'),
                icon: 'dot',
                route: { name: 'dataimport' },
              }"
            />
            <MenuItem
              :itemData="{
                label: $t('styleguide.router.misc.menu'),
                icon: 'dot',
                route: { name: 'misc' },
              }"
            />
          </ul>
        </MenuItem>
      </ul>
    </nav>
  </template>
</template>
