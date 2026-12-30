<script setup>
import { computed, ref, inject, onBeforeUnmount } from "vue"
import { useRoute, useRouter } from "vue-router"

const { emitter } = inject("helpers")

const route = useRoute()
const router = useRouter()

const props = defineProps({
  displayOnHome: {
    type: Boolean,
    default: false,
  },
  // Fil personnalisé, à la place de celui de la route : [{ label, to }]
  crumbs: {
    type: Array,
    default: null,
  },
})

const routeCrumbs = ref([])
const crumbs = computed(() => props.crumbs ?? routeCrumbs.value)

// Reconstruit le fil à partir du chemin de la route courante, un segment après l'autre.
function findRouteHierarchy() {
  const routes = router.getRoutes()
  routeCrumbs.value = []

  const matchedRoute = routes.find((r) => r.name === route.name)
  if (!matchedRoute) return

  let accumulatedPath = ""

  matchedRoute.path.split("/").filter(Boolean).forEach((segment) => {
    accumulatedPath += `/${segment}`

    // Plusieurs routes peuvent partager un chemin (un parent et sa liste enfant) : on garde la route finale (sans enfants),
    // sinon le lien mène au parent, qui n'affiche aucune page.
    const matching = routes.filter((r) => r.path === accumulatedPath)
    if (matching.length === 0) return

    const leaves = matching.filter((r) => !r.children?.length)
    const localRoute = (leaves.length > 0 ? leaves : matching).pop()

    // Copie : les libellés posés par les vues ne doivent pas rester sur la route d'une navigation à l'autre.
    if (!localRoute.meta?.breadcrumb?.exclude) {
      routeCrumbs.value.push({ name: localRoute.name, meta: localRoute.meta, hasChildren: !!localRoute.children?.length })
    }
  })
}

// Une route conteneur (avec enfants, ex. « Administration ») n'a pas de page : pas de lien.
const isLink = (crumb) => !crumb.meta?.breadcrumb?.noLink && !crumb.hasChildren

// Libellé : celui de la route, ou `designation` posé par la vue (ex. le nom d'un rôle).
function crumbLabel(crumb) {
  return crumb.label ?? crumb.designation ?? crumb.meta?.breadcrumb?.label ?? crumb.meta?.title ?? crumb.name
}

// Émis par une vue : [{ name: "nom_de_route", designation: "…" }].
function updateCrumbs(items) {
  items.forEach((item) => {
    const crumb = routeCrumbs.value.find((c) => c.name === item.name)
    if (crumb) crumb.designation = item.designation
  })
}

findRouteHierarchy() // Fil affiché après la navigation, l'événement est déjà passé
emitter.on("init-breadcrumbs", findRouteHierarchy)
emitter.on("update-breadcrumbs", updateCrumbs)

onBeforeUnmount(() => {
  emitter.off("init-breadcrumbs", findRouteHierarchy)
  emitter.off("update-breadcrumbs", updateCrumbs)
})
</script>

<template>
  <div class="breadcrumbs">
    <template v-if="(crumbs.length > 0 && props.displayOnHome) || (crumbs.length > 1 && !props.displayOnHome)">
      <div class="breadcrumb breadcrumb--link breadcrumb--home">
        <router-link :to="{ name: 'home' }">
          <SvgIcon name="home" size="xxs" />
          <span>{{ $t("breadcrumbs.home") }}</span>
        </router-link>
      </div>

      <template v-for="(crumb, index) in crumbs" :key="index">
        <template v-if="!['root', 'home'].includes(crumb.name)">
          <div class="breadcrumb-separator">
            <SvgIcon name="angle-right" size="xs" />
          </div>
          <div v-if="index === crumbs.length - 1" class="breadcrumb breadcrumb--current">
            <span>{{ crumbLabel(crumb) }}</span>
          </div>
          <div v-else-if="!isLink(crumb)" :id="`crumb-${crumb.name}`" class="breadcrumb breadcrumb--no-link">
            <span>{{ crumbLabel(crumb) }}</span>
          </div>
          <div v-else :id="`crumb-${crumb.name}`" class="breadcrumb breadcrumb--link">
            <router-link :to="crumb.to ?? { name: crumb.name }">
              <span>{{ crumbLabel(crumb) }}</span>
            </router-link>
          </div>
        </template>
      </template>
    </template>
  </div>
</template>

<style lang="scss" scoped>
/* BREADCRUMBS */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: $gutter-eighth $gutter-quarter;
  flex-wrap: wrap;
}

.breadcrumb {
  display: inline-block;
  max-width: 40rem;
  @include tools.text-truncate();
}

.breadcrumb > a {
  color: var(--color-breadcrumbs-link);
  text-decoration: underline;
  transition: all 0.125s;

  @include tools.hocus() {
    color: var(--color-breadcrumbs-link-hover);
  }
}

.breadcrumb--home > a {
  display: flex;
  gap: $gutter-quarter;
  align-items: center;
}

.breadcrumb--current {
  color: var(--color-breadcrumbs-link-current);
}

.breadcrumb-separator {
  color: var(--color-breadcrumbs-separator);
}
</style>
