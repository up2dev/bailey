<script setup>
import { computed, inject, onBeforeUnmount, ref } from "vue"
import { useI18n } from 'vue-i18n'
import { clearPush, setBadge, subscribePush } from "@/helpers/push.helper"

const REFRESH_INTERVAL = 60 * 1000

const { t } = useI18n()
const { emitter, fetch } = inject("helpers")

const notifications = ref([])
const unreadCount = computed(() => notifications.value.filter(({ read_at }) => !read_at).length)

async function load() {
  const { data } = await fetch.get("auth/notification", null, false)
  notifications.value = data
  setBadge(unreadCount.value)
}

// En arrière-plan : une erreur ne dérange pas l'utilisateur, l'appel suivant réessaie
function refresh() {
  if (!document.hidden) load().catch(() => {})
}

async function open() {
  await fetch.put("auth/notification/read")
  await Promise.all([load(), clearPush()])
}

async function remove(id) {
  notifications.value = notifications.value.filter((notification) => notification.id !== id)
  await fetch.remove(`auth/notification/${id}`)
}

async function removeAll() {
  notifications.value = []
  await fetch.remove("auth/notification")
}

// NOTIFICATIONS SUR L'APPAREIL

const publicKey = ref(null)
const canEnablePush = ref(false)

async function initPush() {
  if (!("PushManager" in window)) return
  await navigator.serviceWorker.ready

  const { data } = await fetch.get("auth/notification/push", null, false)
  publicKey.value = data.public_key
  if (!publicKey.value) return

  if (Notification.permission === "granted") await subscribePush(fetch, publicKey.value)
  canEnablePush.value = Notification.permission === "default"
}

async function enablePush() {
  const permission = await Notification.requestPermission()
  canEnablePush.value = permission === "default"
  if (permission === "granted") await subscribePush(fetch, publicKey.value)
}

refresh()
initPush().catch((error) => console.error("push", error))

const interval = setInterval(refresh, REFRESH_INTERVAL)
document.addEventListener("visibilitychange", refresh)
navigator.serviceWorker?.addEventListener("message", refresh)

onBeforeUnmount(() => {
  clearInterval(interval)
  document.removeEventListener("visibilitychange", refresh)
  navigator.serviceWorker?.removeEventListener("message", refresh)
})
</script>

<template>
  <VDropdown placement="bottom-end" popper-class="header-menu-popper header-menu-popper--lg" @show="open">
    <Btn class="btn-notifications-menu"
      action="custom-2"
      @click=" emitter.emit('panel-global', {
        name: 'menu',
        action: 'close',
      })"
      v-tooltip="{ content: t('notificationsMenu.unread', unreadCount), html: true }"
    >
      <SvgIcon name="notifications" size="sm" />
      <div
        class="btn-notifications-menu-counter"
        :class="{ 'btn-notifications-menu-counter--active': unreadCount > 0 }"
      >{{ unreadCount }}</div>
    </Btn>
    <template #popper>
      <div class="notifications-menu-wrapper">
        <h3 class="menu-title" v-html="t('notificationsMenu.notifications', notifications.length)"></h3>
        <div class="notifications">
          <template v-for="notification in notifications" :key="notification.id">
            <div class="notification">
              <div class="notification-header">
                <div class="notification-title-zone">
                  <h4 class="notification-title">{{ notification.title }}</h4>
                  <div class="notification-date">
                    {{ $d(new Date(notification.created_at), 'short') }}
                  </div>
                </div>
                <div class="notification-actions">
                  <Btn class="notification-btn-delete"
                    action="tool"
                    icon="delete"
                    :aria-label="$t('actions.delete')"
                    @click="remove(notification.id)"
                  />
                </div>
              </div>
              <div class="notification-message">
                <p>{{ notification.message }}</p>
              </div>
            </div>
          </template>
        </div>
        <Btn
          v-if="canEnablePush"
          :text="$t('notificationsMenu.enablePush')"
          action="text"
          icon="notifications"
          block
          @click="enablePush"
        />
        <Btn
          :text="$t('notificationsMenu.deleteAll')"
          action="text"
          icon="delete"
          block
          @click="removeAll"
          :disabled="notifications.length === 0"
        />
      </div>
    </template>
  </VDropdown>
</template>

<style lang="scss" scoped>
/* NOTIFICATIONS MENU */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";

.btn-notifications-menu-counter {
  position: absolute;
  top: $gutter-eighth;
  right: $gutter-eighth;
  padding: 0.2rem 0.3rem;
  text-align: center;
  border-radius: $border-radius-base;
  background-color: var(--color-notifications-counter-bg);
  color: var(--color-white);
  font-size: $font-size-smaller;
  font-weight: $font-weight-fatter;
  transition: all 0.125s;

  &.btn-notifications-menu-counter--active {
    background-color: var(--color-notifications-accent);
    color: var(--color-always-white);
    @include shadows.shadow(1);
  }
}

.notifications-menu-wrapper {
  display: flex;
  flex-direction: column;
}

.menu-title {
  margin: 0;
  padding: 0;
  margin-bottom: $gutter-half;
  border-top: none;

  // Title counter
  > :deep(span) {
    background-color: var(--color-notifications-accent);
    color: var(--color-always-white);
    font-weight: $font-weight-fatter;
    padding: 0.2rem 0.6rem;
    border-radius: $border-radius-base;
  }
}

.notifications {
  max-height: 75dvh;
  overflow-y: auto;
  flex-grow: 1;
  @include tools.h-margin(- $gutter-half);
  margin-bottom: $gutter-half;
  display: flex;
  flex-direction: column;
}

.notification {
  position: relative;
  padding: $gutter-half;
  border-bottom: 1px solid var(--color-outline);
  transition: all 0.125s;

  &:first-child {
    border-top: 1px solid var(--color-outline);
  }

  @include tools.hocus() {
    background-color: var(--color-notifications-item-hover-bg);
  }
}

.notification-header {
  margin-right: - $gutter-quarter;
  display: flex;
  justify-content: space-between;
  margin-bottom: $gutter-quarter;
}

.notification-title {
  margin-bottom: $gutter-eighth;
  font-weight: $font-weight-fat;
  font-size: $font-size-base;
  line-height: $line-height-small;
}

.notification-date {
  font-size: $font-size-small;
  font-style: italic;
  color: var(--color-notifications-item-date);
}

.notification-message {
  // font-size: $font-size-small;
}

.notification-btn-delete {
  margin-top: -0.6rem;
  // margin-right: -0.6rem;

}
</style>
