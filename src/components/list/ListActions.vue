<script setup>
import MenuItem from "@/components/menu/MenuItem.vue"
import { useAuthStore } from "@/stores/auth"
import { useI18n } from "vue-i18n"
import { computed } from "vue"

const authStore = useAuthStore()
const { t } = useI18n()

const props = defineProps({
  // MODE AVANCÉ — tableau d'actions custom
  actions: {
    type: Array,
    default: null,
    // Each action:
    // {
    //   icon: String,
    //   label: String,
    //   access: String (permission key),
    //   method: String (default: inferred from type),
    //   type: String ('view' | 'edit' | 'delete' | 'custom'),
    //   route: Object (router-link to),
    //   onClick: Function,
    //   disabled: Boolean,
    //   tooltip: String (override default tooltip),
    //   disabledTooltip: String,
    //   hidden: Boolean (hide this action entirely),
    // }
  },

  // MODE SIMPLE — props raccourcies pour le cas classique view/edit/delete
  accessKey: {
    type: String,
    default: null,
  },
  routeView: {
    type: Object,
    default: null,
  },
  routeEdit: {
    type: Object,
    default: null,
  },
  onDelete: {
    type: Function,
    default: null,
  },

  // COMMUN
  maxInline: {
    type: Number,
    default: 3,
  },
})

const defaultMeta = {
  view: { icon: 'view', method: 'read', label: t('actions.view') },
  edit: { icon: 'edit', method: 'update', label: t('actions.edit') },
  delete: { icon: 'delete', method: 'delete', label: t('actions.delete') },
}

function resolveAction(action) {
  const defaults = defaultMeta[action.type] ?? {}
  return {
    icon: action.icon ?? defaults.icon,
    label: action.label ?? defaults.label,
    method: action.method ?? defaults.method ?? 'read',
    access: action.access,
    route: action.route,
    onClick: action.onClick,
    disabled: action.disabled ?? false,
    tooltip: action.tooltip ?? action.label ?? defaults.label,
    disabledTooltip: action.disabledTooltip,
    hidden: action.hidden ?? false,
  }
}

function isVisible(action) {
  if (action.hidden) return false
  if (!action.access) return true
  return authStore.hasAccess(action.access, action.method)
}

function getTooltip(action) {
  if (action.disabled && action.disabledTooltip) return action.disabledTooltip
  return action.tooltip
}

function handleClick(action) {
  if (action.disabled) return
  if (action.onClick) action.onClick()
}

const resolvedActions = computed(() => {
  if (props.actions) {
    return props.actions.map(resolveAction).filter(isVisible)
  }

  const simple = []

  if (props.routeView) {
    simple.push(resolveAction({
      type: 'view',
      access: props.accessKey,
      route: props.routeView,
    }))
  }

  if (props.routeEdit) {
    simple.push(resolveAction({
      type: 'edit',
      access: props.accessKey,
      route: props.routeEdit,
    }))
  }

  if (props.onDelete) {
    simple.push(resolveAction({
      type: 'delete',
      access: props.accessKey,
      onClick: props.onDelete,
    }))
  }

  return simple.filter(isVisible)
})

const hasOverflow = computed(() => resolvedActions.value.length > props.maxInline)

const inlineActions = computed(() =>
  hasOverflow.value
    ? resolvedActions.value.slice(0, props.maxInline - 1)
    : resolvedActions.value
)

const overflowActions = computed(() =>
  hasOverflow.value
    ? resolvedActions.value.slice(props.maxInline - 1)
    : []
)
</script>

<template>
  <div class="list-actions">

    <!-- DESKTOP : boutons inline -->
    <Btn v-for="action in inlineActions" :key="action.icon + action.label" v-tooltip="getTooltip(action)"
      :icon="action.icon" :aria-label="action.label" action="tool" :to="!action.disabled ? action.route : undefined" :disabled="action.disabled"
      @click="handleClick(action)" class="hidden-collapsed" />

    <!-- DESKTOP : kefta pour les actions en surplus -->
    <VDropdown v-if="hasOverflow" class="hidden-collapsed" style="display: inline-block" placement="bottom-end">
      <Btn v-tooltip="$t('actions.otherActions')" :aria-label="$t('actions.otherActions')" icon="kefta" action="tool" />
      <template #popper>
        <nav class="menu-nav">
          <ul class="menu">
            <MenuItem v-for="action in overflowActions" :key="action.icon + action.label" :itemData="{
              label: action.label,
              icon: action.icon,
              route: !action.disabled ? action.route : undefined,
              disabled: action.disabled,
            }" @click="handleClick(action)" />
          </ul>
        </nav>
      </template>
    </VDropdown>

    <!-- MOBILE : tout dans le kefta -->
    <VDropdown class="hidden-expanded" style="display: inline-block" placement="bottom-end">
      <Btn v-tooltip="$t('actions.otherActions')" :aria-label="$t('actions.otherActions')" icon="kefta" action="tool" />
      <template #popper>
        <nav class="menu-nav">
          <ul class="menu">
            <MenuItem v-for="action in resolvedActions" :key="action.icon + action.label" :itemData="{
              label: action.label,
              icon: action.icon,
              route: !action.disabled ? action.route : undefined,
              disabled: action.disabled,
            }" @click="handleClick(action)" />
          </ul>
        </nav>
      </template>
    </VDropdown>

  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;

.list-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: $gutter-eighth;
}
</style>
