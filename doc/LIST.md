# Listes — Documentation complète

Le système de listes repose sur trois éléments : le composant `List.vue`, le helper `useList` (qui instancie `listHelper`), et le composant `ListActions.vue` pour les actions par ligne.

---

## Sommaire

1. [Liste simple](#1-liste-simple)
2. [Headers — configuration des colonnes](#2-headers--configuration-des-colonnes)
3. [Tri](#3-tri)
4. [Recherche](#4-recherche)
5. [Filtres](#5-filtres)
6. [Filtres actifs](#6-filtres-actifs)
7. [Actions par ligne — ListActions](#7-actions-par-ligne--listactions)
8. [Liste arborescente](#8-liste-arborescente)
9. [Liste sans pagination](#9-liste-sans-pagination)
10. [Drag and drop](#10-drag-and-drop)
11. [Rechargement manuel](#11-rechargement-manuel)
12. [Référence complète — Props de List.vue](#12-référence-complète--props-de-listvue)

---

## 1. Liste simple

Cas minimal — une liste paginée avec tri et recherche.
```vue
<script setup>
import List from "@/components/list/List.vue"
import ListActions from "@/components/list/ListActions.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"
import { ref, inject } from "vue"
import { useI18n } from "vue-i18n"

const { useList, emitter } = inject("helpers")
const { t } = useI18n()

emitter.emit("loader-global", { status: "loading" })

const deleteModalData = ref({ state: false, items: [] })

const headers = {
  id: {
    label: t("data.ID"),
    size: "shrink",
    hidden: "sm",
    align: "right",
    sortable: true,
  },
  name: {
    label: t("data.name"),
    sortable: true,
    searchable: true,
  },
  actions: {
    label: t("data.actions"),
    size: "shrink",
  },
}

const list = useList(headers)
await list.apiWrapper("my_endpoint")

emitter.emit("loader-global", { status: "loaded" })
</script>

<template>
  <teleport to="#teleport-content-header-title-text">
    Mon titre <span class="title-counter">{{ list.meta?.value.count_over }}</span>
  </teleport>
  <teleport to="#teleport-content-header-actions">
    <Btn text="Ajouter" :to="{ name: 'my_create' }" icon="plus" action="main" />
  </teleport>

  <List
    :headers="headers"
    :listHelper="list"
    v-model="list.items.value"
    :meta="list.meta.value"
    :isLoading="list.isLoading.value"
  >
    <template #slot-row-actions="{ item }">
      <ListActions
        accessKey="my_resource"
        :routeView="{ name: 'my_id', params: { my_id: item.id } }"
        :routeEdit="{ name: 'my_edit', params: { my_id: item.id } }"
        :onDelete="() => { deleteModalData.state = true; deleteModalData.items = [item] }"
      />
    </template>
  </List>

  <DeleteModal
    endpoint="my_endpoint"
    :data="deleteModalData"
    :to="{ name: 'my_list' }"
    :textItem="{
      title: 'my.modals.delete.title',
      alert: 'my.views.deleted',
    }"
  >
    <template v-slot:slot-body="{ data }">
      <template v-if="data.length > 0">
        <p v-if="data.length === 1" v-html="$t('my.modals.delete.confirm')" />
        <p v-else v-html="$t('my.modals.delete.confirm', data.length)" />
        <p>{{ $t("global.message.irreversibleAction") }}</p>
      </template>
    </template>
  </DeleteModal>
</template>
```

---

## 2. Headers — configuration des colonnes

Chaque clé du header correspond à un champ de la réponse API (ou un nom logique pour les colonnes custom).
```js
const headers = {
  my_field: {
    // AFFICHAGE
    label: t("data.myField"),       // Libellé de la colonne (obligatoire)
    source: "other_field",          // Si le champ API diffère de la clé (optionnel)

    // TAILLE
    size: "shrink",                 // "shrink" (largeur minimale) ou "grow" (prend tout l'espace)
    width: "24",                    // Largeur min en rem : "16", "24", "32", "48", "64"

    // VISIBILITÉ RESPONSIVE
    hidden: "sm",                   // Masqué sous ce breakpoint : "xxs", "xs", "sm", "md", "lg", "xl"

    // MASQUAGE TOTAL DE LA COLONNE
    hidden: "allways",               // Masque la colonne tout en gardant la possibilité de filtrer dessus

    // ALIGNEMENT
    align: "right",                 // "left", "center", "right"

    // TRI
    sortable: true,                 // Active le tri sur cette colonne
    sortableFields: ["rel.field"],  // Si le tri doit se faire sur un champ de relation

    // RECHERCHE
    searchable: true,               // Inclus dans la recherche globale
    searchableFields: ["rel.name"], // Si la recherche doit porter sur un champ de relation

    // FILTRE
    filterable: true,               // Active le filtre sur cette colonne
    filterData: { ... },            // Configuration du filtre (voir section Filtres)
  },
}
```

### Colonnes avec slot custom

Si la clé du header ne correspond pas directement à un champ API, utiliser un slot :
```vue
<template #slot-row-my_field="{ item }">
  {{ item.relation?.name }}
</template>
```

---

## 3. Tri

Le tri est géré automatiquement par `listHelper` via les boutons dans les headers de colonne. Il suffit de marquer les colonnes comme `sortable: true`.

### Tri par défaut

Par défaut le tri est `id.DESC`. Pour le changer à l'initialisation du `useList` :
```js
const list = useList(headers, { defaultSorting: "name.ASC" })

// Désactiver le tri par défaut
const list = useList(headers, { defaultSorting: null })
```

### Tri sur un champ de relation
```js
grape_variety: {
  sortable: true,
  sortableFields: ["grape_variety.name"], // tri sur la relation
},
```

---

## 4. Recherche

La recherche globale est activée par défaut (`hasSearch: true`). Elle porte sur toutes les colonnes marquées `searchable: true`.
```js
const headers = {
  name: {
    searchable: true,                        // recherche sur "name"
  },
  station: {
    searchable: true,
    searchableFields: ["station.name"],      // recherche sur la relation
  },
}
```

Pour désactiver la recherche :
```vue
<List :hasSearch="false" ... />
```

---

## 5. Filtres

Activer les filtres sur la liste :
```vue
<List :hasFilters="true" ... />
```

Puis déclarer un slot `slot-filters` avec les composants de filtre :
```vue
<template v-slot:slot-filters="{ localFilters }">
  <div class="grid">
    <div class="col">
      <Select name="my_field" :options="myOptions" label="Mon filtre" v-model="localFilters.my_field" />
    </div>
  </div>
</template>
```

### Types de filtres disponibles

#### IN — filtre multi-valeurs (le plus courant)

Filtre sur une liste de valeurs, typiquement une relation.
```js
grape_variety: {
  filterable: true,
  filterData: {
    operator: "IN",
    valueField: "uid",          // champ utilisé pour filtrer côté API
    displayField: "name",       // champ affiché dans le tag de filtre actif
    relation: "grape_variety",  // relation API (optionnel, si différent de la clé)
  },
},
```
```vue
<Select
  name="grape_variety"
  :options="dictionariesStore.get('grape_variety')"
  :label="t('data.grapeVariety')"
  multiple
  v-model="localFilters.grape_variety"
/>
```

#### ILK — filtre texte (LIKE)
```js
name: {
  filterable: true,
  filterData: {
    operator: "ILK",
    valueField: "name",
    displayField: "name",
  },
},
```

#### ISBOOL — filtre booléen
```js
is_active: {
  filterable: true,
  filterData: {
    operator: "ISBOOL",
    valueField: "value",
    displayField: "name",
  },
},
```
```vue
<Select name="is_active" :options="getStates($t)" label="Actif" v-model="localFilters.is_active" />
```

#### RANGE — filtre plage de dates
```js
noted_at: {
  filterable: true,
  filterData: {
    operator: "RANGE",
    valueField: "noted_at",
    isDate: true,
    deleteAll: true,           // supprime tout le filtre d'un coup (obligatoire pour RANGE)
  },
},
```
```vue
<DatePicker name="noted_at" :label="t('data.period')" v-model="localFilters.noted_at" range :required="false" />
```

#### YEAR — filtre par année

Filtre sur une année entière, génère deux filtres `gte` et `lte` côté API.
```js
sampled_at: {
  filterable: true,
  filterData: {
    operator: "YEAR",
    valueField: "id",               // champ de l'objet year dans le select
    displayField: "name",
    fieldName: "sample.sampled_at", // champ réel dans l'API (avec relation si besoin)
    deleteAll: true,
  },
},
```
```vue
<Select name="sampled_at" :options="years" :label="t('data.year')" v-model="localFilters.sampled_at" />
```

#### GTE & LTE — filtre plus petit ou plus grand que

```js
  bandwidth_min: {
    filterable: true,
    filterData: {
      operator: "GTE",
      valueField: "value",
      displayField: "value",
    },
  },
  bandwidth_max: {
    filterable: true,
    filterData: {
      operator: "LTE",
      valueField: "value",
      displayField: "value",
    },
  },
```
```vue
  <Input name="bandwidth_min" :label="$t('price.data.bandwidthMin')" type="number"
    v-model="localFilters.bandwidth_min" />

  <Input name="bandwidth_max" :label="$t('price.data.bandwidthMax')" type="number"
    v-model="localFilters.bandwidth_max" />
```

### Filtres forcés

Pour forcer un filtre côté API indépendamment des filtres utilisateur (ex: filtrer par tenant, par statut) :
```js
const list = useList(headers)

// Avant apiWrapper
list.setForcedFilters(["is_active:ist()"])

await list.apiWrapper("my_endpoint")
```

---

## 6. Filtres actifs

Les filtres actifs sont affichés automatiquement sous la barre de recherche sous forme de tags cliquables. Ils sont gérés automatiquement par `List.vue` pour les opérateurs standards.

Le tag RANGE affiche les deux dates avec une flèche :
```
Période : 01/03/26 → 17/03/26  ✕
```

---

## 7. Actions par ligne — ListActions

Voir la documentation dédiée `ListActions.md`.

### Mode simple
```vue
<template #slot-row-actions="{ item }">
  <ListActions
    accessKey="my_resource"
    :routeView="{ name: 'my_id', params: { my_id: item.id } }"
    :routeEdit="{ name: 'my_edit', params: { my_id: item.id } }"
    :onDelete="() => { deleteModalData.state = true; deleteModalData.items = [item] }"
  />
</template>
```

### Mode avancé
```js
function getActions(item) {
  return [
    {
      type: 'view',
      access: 'my_resource',
      route: { name: 'my_id', params: { my_id: item.id } },
    },
    {
      type: 'edit',
      access: 'my_resource',
      route: { name: 'my_edit', params: { my_id: item.id } },
    },
    {
      type: 'custom',
      icon: 'plus',
      label: t('my.addChild'),
      access: 'my_resource',
      method: 'create',
      route: { name: 'my_create', query: { parent_id: item.id } },
      hidden: item._level >= 3,
    },
    {
      type: 'delete',
      access: 'my_resource',
      disabled: !!item._children?.length,
      disabledTooltip: t('my.deleteDisabled'),
      onClick: () => { deleteModalData.value.state = true; deleteModalData.value.items = [item] },
    },
  ]
}
```
```vue
<template #slot-row-actions="{ item }">
  <ListActions :actions="getActions(item)" />
</template>
```

---

## 8. Liste arborescente

Pour une liste avec hiérarchie (arbre), on n'utilise pas `useList` mais un fetch direct avec reconstruction de l'arbre côté client.
```js
const rawItems = ref([])

function buildTree(items, parentId = null) {
  return items
    .filter(item => (item.type?.id ?? null) === parentId)
    .sort((a, b) => a.order - b.order)
    .map(item => ({
      ...item,
      _children: buildTree(items, item.id),
    }))
}

function flattenTree(nodes, level = 0) {
  const result = []
  for (const node of nodes) {
    result.push({ ...node, _level: level })
    if (node._children?.length) {
      result.push(...flattenTree(node._children, level + 1))
    }
  }
  return result
}

const flatItems = computed(() => flattenTree(buildTree(rawItems.value)))

async function loadData() {
  emitter.emit("loader-global", { status: "loading" })
  const response = await fetch.get("my_endpoint", {
    with: ["type:relation"],
    limit: 0,
  })
  rawItems.value = response.data
  emitter.emit("loader-global", { status: "loaded" })
}

await loadData()

// Recharger après suppression
emitter.on("list-refresh", loadData)
```

Le composant `List` accepte `flatItems` directement en `v-model` :
```vue
<List :headers="headers" v-model="flatItems" :hasSearch="false" :hasPagination="false" :isLoading="false">
  <template #slot-row-name="{ item }">
    <div class="tree-cell" :style="{ paddingLeft: `${item._level * 2.4}rem` }">
      {{ item.name }}
    </div>
  </template>
</List>
```
```scss
.tree-cell {
  display: flex;
  align-items: center;
  gap: $gutter-quarter;
}
```

### Relations dans l'arbre

La reconstruction de l'arbre se base sur `item.type?.id` (relation parent). Adapter selon la structure de l'API :
```js
// Si la relation parent s'appelle "parent" et non "type"
.filter(item => (item.parent?.id ?? null) === parentId)
```

### Descendants pour la validation

Pour empêcher de sélectionner un descendant comme parent (dans un formulaire) :
```js
function getDescendantIds(itemId, allItems) {
  const children = allItems.filter(item => item.type?.id === itemId)
  const ids = children.map(c => c.id)
  for (const child of children) {
    ids.push(...getDescendantIds(child.id, allItems))
  }
  return ids
}
```

---

## 9. Liste sans pagination

Pour charger tous les items d'un coup (arbres, listes de référence) :
```js
// Avec useList
const list = useList(headers)
await list.apiWrapper("my_endpoint", { limit: 0 })

// Avec fetch direct
const response = await fetch.get("my_endpoint", { limit: 0 })
```

Désactiver la pagination dans le composant :
```vue
<List :hasPagination="false" ... />
```

---

## 10. Drag and drop

Activer le drag and drop pour réordonner les lignes :
```vue
<List :hasDrag="true" ... />
```

Écouter l'événement de fin de drag pour sauvegarder l'ordre :
```js
emitter.on("list-dragend", async (moved) => {
  if (!moved) return
  // moved.element = item déplacé
  // moved.oldIndex = ancienne position
  // moved.newIndex = nouvelle position
  await fetch.put("my_endpoint/" + moved.element.id, { order: moved.newIndex })
})
```

### Champ order inline

Pour permettre la modification de l'ordre directement dans la liste via un input :
```js
const savingOrder = ref(null)

async function updateOrder(item, newOrder) {
  const parsed = parseInt(newOrder)
  if (isNaN(parsed) || parsed === item.order) return

  savingOrder.value = item.id
  try {
    await fetch.put("my_endpoint/" + item.id, { order: parsed })
    await loadData()
  } finally {
    savingOrder.value = null
  }
}
```
```vue
<template #slot-row-order="{ item }">
  <Input
    :name="`order-${item.id}`"
    type="number"
    :label="null"
    :required="false"
    :disabled="savingOrder === item.id"
    :model-value="item.order"
    @change="updateOrder(item, $event.target.value)"
  />
</template>
```
```scss
:deep(.input-block--type-number) {
  width: 8rem;
  margin-bottom: 0;

  .input input {
    text-align: center;
  }
}
```

---

## 11. Rechargement manuel

Pour recharger la liste depuis n'importe où (après une action, une suppression, une modification) :
```js
// Depuis n'importe quel composant
emitter.emit("list-refresh")
```

La `DeleteModal` émet automatiquement `list-refresh` après une suppression réussie.

Pour les listes arborescentes (sans `useList`), s'abonner manuellement :
```js
emitter.on("list-refresh", loadData)
```

---

## 12. Référence complète — Props de List.vue

| Prop | Type | Défaut | Description |
|------|------|--------|-------------|
| `headers` | `Object` | `{}` | Configuration des colonnes (obligatoire) |
| `listHelper` | `Object` | — | Instance retournée par `useList` (nécessaire pour tri/recherche/filtres) |
| `v-model` | `Array` | — | Tableau des items à afficher |
| `meta` | `Object` | `{}` | Métadonnées de pagination (`list.meta.value`) |
| `isLoading` | `Boolean` | `false` | Affiche le loader |
| `hasSearch` | `Boolean` | `true` | Affiche la barre de recherche |
| `hasFilters` | `Boolean` | `false` | Affiche le bouton de filtres |
| `hasPagination` | `Boolean` | `true` | Affiche la pagination |
| `hasDrag` | `Boolean` | `false` | Active le drag and drop |
| `hasPerPage` | `Boolean` | `false` | Affiche le choix du nombre de lignes par page (`?limit=`) |
| `hasGroupedActions` | `Boolean` | `false` | Affiche les checkboxes de sélection multiple |
| `v-model:selection` | `Array` | `[]` | Lignes cochées, conservées d'une page à l'autre, vidées si la recherche ou les filtres changent |
| `highlightSelection` | `Boolean` | `false` | Colore les lignes sélectionnées |
| `mainActionRoute` | `Object` | — | Route du bouton d'action principal |

---

## Slots de List.vue

| Slot | Description |
|------|-------------|
| `slot-row-{key}` | Contenu custom d'une cellule. `{ item, index }` disponibles. |
| `slot-filters` | Contenu du panneau de filtres. `{ localFilters }` disponible. |
| `slot-active-filters` | Override des tags de filtres actifs |
| `slot-remove-filters` | Override du bouton "tout supprimer" |
| `slot-header-actions` | Actions groupées (visible si `hasGroupedActions`). `{ items, clear }` disponibles. |

---

## Breakpoints disponibles pour `hidden`

| Valeur | Taille |
|--------|--------|
| `xxs` | < 320px |
| `xs` | < 576px |
| `sm` | < 768px |
| `md` | < 992px |
| `lg` | < 1200px |
| `xl` | < 1600px |