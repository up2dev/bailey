<script setup>
defineProps({
  firstName: {
    type: String,
  },
  lastName: {
    type: String,
  },
  size: {
    type: String,
    default: 'normal',
  },
  layout: {
    type: String,
    default: 'inline',
  },
  order: {
    type: String,
    default: 'normal',
  },
  isDisabled: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div
    class="user-name"
    :class="{
      'user-name--small': size === 'small',
      'user-name--block': layout === 'block',
      'user-name--reverse': order === 'reverse',
      'user-name--disabled': isDisabled,
    }"
  >
    <div class="user-first-name">{{ firstName }}</div>
    <div class="user-last-name">{{ lastName }}</div>
  </div>
</template>

<style lang="scss" scoped>
/* USER NAME */

@use "/src/assets/scss/variables" as *;

.user-name {
  text-align: left; // In buttons
  text-transform: uppercase;
  display: flex;
  flex-wrap: wrap;
  font-size: $font-size-big;
  line-height: $line-height-small;
  transition: all 0.25s;
}

.user-name--small {
  font-size: $font-size-base;
}

.user-name--block {
  flex-wrap: wrap;

  > * {
    flex-basis: 100%;
  }
}

.user-name--reverse {}

.user-name--disabled {
  opacity: 0.5;
  text-decoration: line-through;
}

// USER FIRST AND LAST NAME

.user-first-name {
  margin-right: $gutter-eighth;

  .user-name--reverse & {
    order: +100;
  }

  .user-name--reverse:not(.user-name--block) & {
    margin-right: 0;
    margin-left: $gutter-eighth;
  }
}

.user-last-name {
  .user-name--reverse & {
    &::after {
      content: ",";
    }
  }
}
</style>
