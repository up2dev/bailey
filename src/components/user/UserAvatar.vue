<script setup>
defineProps({
  image: {
    type: [String, Object],
  },
  initials: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    default: 'normal',
  },
  color: {
    type: [String, Number],
    default: '18',
  },
  isDisabled: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div class="user-avatar" :class="{
    [`bg-material-${Number(color) + 1}`]: true,
    'user-avatar--small': size === 'small',
    'user-avatar--large': size === 'large',
    'user-avatar--disabled': isDisabled,
  }" :style="image ? `background-image: url('${image}');` : ''">
    <span class="avatar-initials" v-if="!image">
      {{ initials }}
    </span>
  </div>
</template>

<style lang="scss" scoped>
/* USER AVATAR */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.user-avatar {
  display: flex;
  justify-content: center;
  align-items: center;
  @include tools.size($user-avatar-size);
  border-radius: 50%;
  background-position: 50% 50%;
  background-size: cover;
  border: 0.4rem solid var(--color-always-white);
  background-color: var(--color-avatar-bg) !important;
  filter: $shadow-filter-light;
}

.user-avatar--small {
  @include tools.size($user-avatar-size-small);
  border-width: 0.2rem;
}

.user-avatar--large {
  @include tools.size($user-avatar-size-large);
  border-width: 0.8rem;
}

.user-avatar--disabled {
  opacity: 0.5;
  filter: saturate(0);
}

// AVATAR INITIALS

.avatar-initials {
  font-size: $font-size-large;
  text-transform: uppercase;
  color: var(--color-always-white);
  font-weight: $font-weight-fat;

  .user-avatar--small & {
    font-size: $font-size-smaller;
  }

  .user-avatar--large & {
    font-size: $font-size-display;
  }
}
</style>
