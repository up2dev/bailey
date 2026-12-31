# Listes

[English](LIST.md) | Français

`List.vue` affiche le tableau, `useList` charge les données et gère le tri, la recherche, les filtres et la pagination.
Leur état est dans l'URL : une liste filtrée se partage et survit au rechargement.

Exemple complet : `src/views/user/UserListView.vue`.

- [Exemple](#exemple)
- [Colonnes](#colonnes)
- [Tri et recherche](#tri-et-recherche)
- [Filtres](#filtres)
- [Actions d'une ligne](#actions-dune-ligne)
- [Sélection et actions groupées](#sélection-et-actions-groupées)
- [Réordonner par glisser-déposer](#réordonner-par-glisser-déposer)
- [Recharger la liste](#recharger-la-liste)
- [Onglets](#onglets)
- [Référence](#référence)

## Exemple

```vue
<script setup>
import List from "@/components/list/List.vue"
import ListActions from "@/components/list/ListActions.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"
import { inject, ref } from "vue"
import { useI18n } from "vue-i18n"

const { tools, useList } = inject("helpers")
const { t } = useI18n()

const deleteModalData = ref({ state: false, items: [] })

const headers = {
  id: { label: t("data.ID"), size: "shrink", align: "right", hidden: "sm", sortable: true },
  title: { label: t("article.data.title"), sortable: true, searchable: true },
  actions: { label: t("data.actions"), size: "shrink" },
}

const list = useList(headers)
await list.apiWrapper("articles", { with: ["category"] })
</script>

<template>
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t("article.router.list.title") }} <span class="title-counter">{{ list.meta.value?.count_over }}</span>
  </teleport>

  <List
    v-model="list.items.value"
    :headers="headers"
    :listHelper="list"
    :meta="list.meta.value"
    :isLoading="list.isLoading.value"
  >
    <template #slot-row-actions="{ item }">
      <ListActions
        accessKey="article"
        :routeEdit="{ name: 'article_edit', params: { article_id: item.id } }"
        :onDelete="() => tools.openModal(deleteModalData, { items: [item] })"
      />
    </template>
  </List>

  <DeleteModal endpoint="articles" :data="deleteModalData" :to="{ name: 'article_list' }" />
</template>
```

`DeleteModal` supprime, affiche l'alerte, recharge la liste et va à la route `to`. Ses textes se changent avec `textItem`,
un objet de clés de traduction qui remplace celui par défaut : donner `title`, `body` et `alert` (`body` est inutile avec le
slot `slot-body`). Chaque ligne doit avoir un `id` unique.

## Colonnes

Chaque clé de `headers` est un champ de la réponse de l'API, ou un nom libre pour une colonne construite avec un slot.

| Propriété | Rôle |
|---|---|
| `label` | Titre de la colonne |
| `source` | Champ affiché, s'il diffère de la clé. Le slot est alors `slot-row-<source>`. Le tri, la recherche et les filtres gardent la clé |
| `size` | `shrink` : largeur minimale. `grow` : toute la place restante |
| `width` | Largeur minimale en rem : `16`, `24`, `32`, `48` ou `64` |
| `align` | `left`, `center` ou `right` |
| `hidden` | Masquée jusqu'à cette largeur : `xs` (576 px), `sm` (768), `md` (992), `lg` (1200), `xl` (1400) |
| `hidden: "always"` | Jamais affichée, mais utilisable pour filtrer |
| `sortable`, `sortableFields` | Tri, et champs à trier s'ils diffèrent de la clé |
| `searchable`, `searchableFields` | Recherche, et champs cherchés s'ils diffèrent de la clé |
| `filterable`, `filterData` | Voir [Filtres](#filtres) |

Contenu personnalisé d'une cellule :

```vue
<template #slot-row-category="{ item }">{{ item.category?.name }}</template>
```

## Tri et recherche

Le tri par défaut est `id.DESC`. Pour trier ou chercher dans une relation :

```js
const headers = {
  category: {
    label: t("article.data.category"),
    sortable: true,
    sortableFields: ["category.name"],
    searchable: true,
    searchableFields: ["category.name"],
  },
}

const list = useList(headers, { defaultSorting: "title.ASC" }) // null : pas de tri par défaut
```

`:hasSearch="false"` retire la barre de recherche. Le bouton de recherche agit à partir de 4 caractères ; la touche Entrée n'a
pas de minimum.

L'API doit déclarer les champs cherchés et filtrés dans `$filters` du repository.

## Filtres

Trois choses à faire : `hasFilters` sur `List`, `filterData` sur la colonne, et le champ dans `slot-filters`.

```js
category: {
  label: t("article.data.category"),
  filterable: true,
  filterData: { operator: "IN", valueField: "id", displayField: "name", relation: "category" },
},
```

```vue
<List
  v-model="list.items.value"
  :headers="headers"
  :listHelper="list"
  :meta="list.meta.value"
  :isLoading="list.isLoading.value"
  hasFilters
>
  <template #slot-filters="{ localFilters }">
    <Select
      name="category"
      :label="$t('article.data.category')"
      :options="dictionariesStore.get('categories')"
      multiple
      v-model="localFilters.category"
    />
  </template>
</List>
```

`Select` s'importe depuis `@/components/form/Select.vue`, et `dictionariesStore` est `useDictionariesStore()`
(voir [Dictionnaires](FORMS.fr.md#dictionnaires)). Le nom utilisé dans `localFilters` est la clé de la colonne. Ne pas mettre
`exitObject` sur le `Select` d'un filtre. Si `valueField` n'est pas `id`, donner le même `valueField` au `Select`.

| Opérateur | Filtre | Champ | `filterData` |
|---|---|---|---|
| `IN` | Une ou plusieurs valeurs | `Select` | `valueField`, `displayField`, `relation` si c'est une relation |
| `ILK` | Contient le texte | `Input` | |
| `ISBOOL` | Oui ou non | `Select` avec `getStates($t)`, ou `Checkbox` | `valueField: "value"`, `displayField: "name"` |
| `RANGE` | Entre deux dates | `DatePicker` | `isDate: true` |
| `YEAR` | Une année | `Select` | `valueField` (l'année), `displayField`, `fieldName` (champ de l'API) |
| `GTE`, `LTE` | Au moins, au plus | `Input type="number"` | |

Toute colonne filtrée donne au moins `filterData.operator`, et n'en prend qu'un : `GTE` et `LTE` ne se combinent pas sur la
même colonne. Une `Checkbox` pour `ISBOOL` ne filtre que sur oui. Le `Select` d'un filtre `YEAR` n'est pas `multiple` ;
`fieldName` vaut la clé de la colonne par défaut. `getStates` s'importe depuis `@/helpers/dictionaries.helper`.

Les filtres actifs s'affichent sous la recherche, chacun avec sa croix.

**Filtre imposé**, invisible pour l'utilisateur, à poser avant le chargement :

```js
list.setForcedFilters(["is_active:ist()"])
await list.apiWrapper("articles")
```

Ce n'est pas une sécurité : l'API doit appliquer elle-même les droits.

## Actions d'une ligne

`ListActions` affiche les boutons sur grand écran et un menu sur petit écran. Une action que l'utilisateur n'a pas le
droit de faire est masquée.

Pour voir, modifier et supprimer, les raccourcis suffisent : `accessKey`, `routeView`, `routeEdit`, `onDelete`. Pour le
reste, passer un tableau :

```js
function getActions(item) {
  return [
    { type: "view", access: "article", route: { name: "article_id", params: { article_id: item.id } } },
    {
      type: "custom",
      icon: "copy",
      label: t("article.views.duplicate"),
      access: "article",
      method: "create",
      onClick: () => duplicate(item),
    },
    {
      type: "delete",
      access: "article",
      disabled: item.is_published,
      disabledTooltip: t("article.views.deleteDisabled"),
      onClick: () => tools.openModal(deleteModalData, { items: [item] }),
    },
  ]
}
```

```vue
<ListActions :actions="getActions(item)" />
```

| Propriété | Rôle |
|---|---|
| `type` | `view`, `edit` et `delete` remplissent `icon`, `label` et `method`. `custom` : à remplir |
| `access`, `method` | `access` : nom de route de `src/config/structure.json`. `method` : `read` (défaut pour `custom`), `create`, `update` ou `delete`. Sans `access`, toujours visible |
| `route` ou `onClick` | Lien, ou fonction |
| `hidden` | Retire l'action |
| `disabled`, `disabledTooltip` | Désactive l'action, et dit pourquoi |
| `tooltip` | Infobulle, `label` par défaut |

Au-delà de trois actions (`maxInline`), seules les deux premières restent en boutons, les autres passent dans un menu.

## Sélection et actions groupées

```js
const selection = ref([])
```

```vue
<List
  v-model="list.items.value"
  v-model:selection="selection"
  :headers="headers"
  :listHelper="list"
  :meta="list.meta.value"
  :isLoading="list.isLoading.value"
  hasGroupedActions
  highlightSelection
>
  <template #slot-header-actions="{ items }">
    <Btn :text="$t('actions.delete')" icon="delete" @click="tools.openModal(deleteModalData, { items })" />
  </template>
</List>

<DeleteModal endpoint="articles" :data="deleteModalData" :to="{ name: 'article_list' }" @deleted="selection = []" />
```

La sélection est conservée d'une page à l'autre, et vidée quand la recherche ou les filtres changent. Le slot reçoit aussi
`clear`, qui la vide.

## Réordonner par glisser-déposer

```js
import { inject, onBeforeUnmount } from "vue"

const { fetch, emitter, useList } = inject("helpers")

// limit: 0 charge toute la liste
const list = useList(headers, { limit: 0, defaultSorting: "order.ASC" })
await list.apiWrapper("articles")

const saveOrder = ({ element, newIndex }) => fetch.put(`articles/${element.id}`, { order: newIndex })

emitter.on("list-dragend", saveOrder)
onBeforeUnmount(() => emitter.off("list-dragend", saveOrder))
```

Avec `hasDrag` et `:hasPagination="false"` sur `List`. `newIndex` est la position dans les lignes affichées, d'où le chargement
de toute la liste. `list-dragend` est commun à toutes les listes.

## Recharger la liste

```js
emitter.emit("list-refresh", route.query)
```

Passer `route.query` (de `useRoute()`) garde la page, le tri et les filtres. Seules les listes chargées avec `apiWrapper` sont
rechargées.

## Onglets

`ListTabs` filtre une liste par onglets ; sur petit écran, il devient un `Select`. Props : `items` (`{ id, name }`), `allLabel`
et `selectLabel` (obligatoires). `v-model` est l'`id` de l'élément choisi, `null` pour tous.

```js
import ListTabs from "@/components/list/ListTabs.vue"
import { inject, ref, watch } from "vue"

const { tools, emitter } = inject("helpers")

const statuses = [{ id: 1, name: "Brouillon" }, { id: 2, name: "Publié" }]
const status = ref(null)

watch(status, async (id) => {
  list.setForcedFilters(id ? [`status_id:eq(${id})`] : [])
  emitter.emit("list-refresh", await tools.deleteFromQuery(["page"]))
})
```

```vue
<ListTabs v-model="status" :items="statuses" allLabel="Tous" selectLabel="Statut" />
```

## Référence

| Prop de `List` | Défaut | Rôle |
|---|---|---|
| `v-model` | | Lignes à afficher |
| `headers` | `{}` | Colonnes |
| `listHelper` | | Objet renvoyé par `useList` |
| `meta` | `{}` | Pagination renvoyée par l'API |
| `isLoading` | `false` | Affiche le chargement |
| `hasSearch` | `true` | Barre de recherche |
| `searchPlaceholder` | `actions.search` | Clé de traduction du texte indicatif de la recherche |
| `hasFilters` | `false` | Bouton des filtres |
| `hasPagination` | `true` | Pagination |
| `hasPerPage` | `false` | Choix du nombre de lignes par page |
| `hasGroupedActions` | `false` | Cases à cocher |
| `v-model:selection` | `[]` | Lignes cochées |
| `highlightSelection` | `false` | Colore les lignes cochées |
| `hasClickOnRow` | `false` | Émet `rowClick` au clic sur une ligne |
| `rowsClickExcluded` | `[]` | Colonnes sans clic, en plus de `actions` |
| `hasDrag` | `false` | Glisser-déposer |

| Slot | Contenu |
|---|---|
| `slot-row-<clé>` | Cellule (`<source>` si la colonne en a un). Reçoit `item` et `index` |
| `slot-filters` | Champs des filtres. Reçoit `localFilters` |
| `slot-header-actions` | Actions groupées. Reçoit `items` et `clear` |
| `slot-active-filters`, `slot-remove-filters` | Remplacent les filtres actifs, et leur bouton d'effacement |

| Événement ou méthode de `List` | Rôle |
|---|---|
| `@rowClick` | Avec `hasClickOnRow`, reçoit la ligne |
| `clearSelection()` | Vide la sélection, par une `ref` sur `List` |
