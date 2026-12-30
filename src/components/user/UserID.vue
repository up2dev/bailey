<script setup>
import UserName from '@/components/user/UserName.vue'
import UserAvatar from '@/components/user/UserAvatar.vue'
import { inject } from 'vue'
const { tools } = inject('helpers')

defineProps({
  // Avatar
  userAvatarImage: {
    type: [String, Object],
  },
  userAvatarSize: {
    type: String,
    default: 'normal',
  },
  userAvatarColor: {
    type: [String, Number],
    default: '18',
  },
  // User name
  userNameFirstName: {
    type: String,
  },
  userNameLastName: {
    type: String,
  },
  userNameSize: {
    type: String,
    default: 'normal',
  },
  userNameLayout: {
    type: String,
    default: 'inline',
  },
  userNameOrder: {
    type: String,
    default: 'normal',
  },
  userDisabled: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div class="user-id" :class="{
    'user-id--disabled': userDisabled,
  }">
    <UserAvatar :image="userAvatarImage ?? null" :initials="tools.initials(`${userNameFirstName ?? ''} ${userNameLastName ?? ''}`)"
      :size="userAvatarSize" :color="userAvatarColor" :isDisabled="userDisabled" />
    <UserName :firstName="userNameFirstName" :lastName="userNameLastName" :size="userNameSize" :layout="userNameLayout"
      :order="userNameOrder" :isDisabled="userDisabled" />
  </div>
</template>

<style lang="scss" scoped>
/* USER ID */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.user-id {
  display: flex;
  align-items: center;

  > .user-avatar {
    margin-right: $gutter-quarter;
    flex-shrink: 0;
  }

  a > & {

    > .user-name {
      color: var(--color-body-base);
    }

    @include tools.hocus() {
      > .user-name {
        text-decoration: underline;
      }
    }
  }
}
</style>
