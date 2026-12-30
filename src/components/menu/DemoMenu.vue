<script setup>
import MenuItem from '@/components/menu/MenuItem.vue'
</script>

<template>
  <h3 class="menu-title">Demo menu</h3>
  <nav class="menu-nav menu-nav--main-menu">
    <ul class="menu">
      <MenuItem :itemData="{ label: 'Demo menu item', icon: 'loader' }" />
      <MenuItem :itemData="{ label: 'Lorem ipsum dolor sit amet consectetur adipisicing', icon: 'success' }" />
      <li class="menu-separator"></li>
      <MenuItem
        :itemData="{ label: 'Menu item with sub-menu', icon: 'logs', isDropdown: true, dropdownId: 'dropdown-1' }">
      <ul class="menu">
        <li>
          <h4 class="menu-subtitle">Dropdown-1</h4>
        </li>
        <MenuItem :itemData="{ label: $t('actions.back'), isBack: true, dropdownId: 'dropdown-1' }" />
        <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Nested sub-menus', icon: 'dot', isDropdown: true, dropdownId: 'dropdown-1-1' }">
        <ul class="menu">
          <li>
            <h4 class="menu-subtitle">Dropdown-1-1</h4>
          </li>
          <MenuItem :itemData="{ label: $t('actions.back'), isBack: true, dropdownId: 'dropdown-1-1' }" />
          <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
          <MenuItem
            :itemData="{ label: 'In quibusdam porro laboriosam ducimus vitae aliquam quam illo!', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
          <MenuItem
            :itemData="{ label: 'Nested sub-menus', icon: 'dot', isDropdown: true, dropdownId: 'dropdown-1-1-1' }">
          <ul class="menu">
            <li>
              <h4 class="menu-subtitle">Dropdown-1-1-1</h4>
            </li>
            <MenuItem :itemData="{ label: $t('actions.back'), isBack: true, dropdownId: 'dropdown-1-1-1' }" />
            <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
            <MenuItem
              :itemData="{ label: 'In quibusdam porro laboriosam ducimus vitae aliquam quam illo!', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Dolor sit amet sub-menu', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
            <MenuItem
              :itemData="{ label: 'Beatae, rem reiciendis eius tempore, itaque, quos numquam magnam eveniet doloribus vero laudantium voluptates nemo?', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
            <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
          </ul>
          </MenuItem>
          <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
          <MenuItem
            :itemData="{ label: 'Beatae, rem reiciendis eius tempore, itaque, quos numquam magnam eveniet doloribus vero laudantium voluptates nemo?', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
          <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
        </ul>
        </MenuItem>
        <MenuItem
          :itemData="{ label: 'Beatae, rem reiciendis eius tempore, itaque, quos numquam magnam eveniet doloribus vero laudantium voluptates nemo?', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Lorem', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Ipsum', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
        <MenuItem :itemData="{ label: 'Dolor sit amet', icon: 'dot' }" />
      </ul>
      </MenuItem>
      <!-- <li class="menu-separator"></li> -->
    </ul>
  </nav>
</template>
