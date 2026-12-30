# Lists

English | [Français](LIST.fr.md)

`List.vue` displays the table, `useList` loads the data and handles sorting, search, filters and pagination. Their state is
in the URL: a filtered list can be shared and survives a reload.

Full example: `src/views/user/UserListView.vue`.

- [Example](#example)
- [Columns](#columns)
- [Sorting and search](#sorting-and-search)
- [Filters](#filters)
- [Row actions](#row-actions)
- [Selection and bulk actions](#selection-and-bulk-actions)
- [Reordering by drag and drop](#reordering-by-drag-and-drop)
- [Reloading the list](#reloading-the-list)
- [Reference](#reference)

## Example

```vue
<script setup>
import List from "@/components/list/List.vue"
import ListActions from "@/components/list/ListActions.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"
import { inject, ref } from "vue"
import { useI18n } from "vue-i18n"

const { useList } = inject("helpers")
const { t } = useI18n()

const deleteModalData = ref({ state: false, items: [] })

const headers = {
  id: { label: t("data.ID"), size: "shrink", align: "right", hidden: "sm", sortable: true },
  title: { label: t("article.data.title"), sortable: true, searchable: true },
  actions: { label: t("data.actions"), size: "shrink" },
}

const list = useList(headers)
await list.apiWrapper("article", { with: ["category"] })
</script>

<template>
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t("article.router.list.title") }} <span class="title-counter">{{ list.meta?.value.count_over }}</span>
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
        :onDelete="() => { deleteModalData.state = true; deleteModalData.items = [item] }"
      />
    </template>
  </List>

  <DeleteModal endpoint="article" :data="deleteModalData" :to="{ name: 'article_list' }" />
</template>
```

`DeleteModal` deletes, shows the alert and reloads the list. Its texts are changed with `textItem` (`title`, `body`,
`alert`).

## Columns

Each key of `headers` is a field of the response of the API, or a free name for a column built with a slot.

| Property | Purpose |
|---|---|
| `label` | Title of the column |
| `source` | Field of the API, if it differs from the key |
| `size` | `shrink`: minimal width. `grow`: all the remaining space |
| `width` | Minimal width in rem: `16`, `24`, `32`, `48` or `64` |
| `align` | `left`, `center` or `right` |
| `hidden` | Hidden below this width: `xs` (576 px), `sm` (768), `md` (992), `lg` (1200), `xl` (1400) |
| `hidden: "always"` | Never displayed, but can be used to filter |
| `sortable`, `sortableFields` | Sorting, and fields to sort if they differ from the key |
| `searchable`, `searchableFields` | Search, and fields searched if they differ from the key |
| `filterable`, `filterData` | See [Filters](#filters) |

Custom content of a cell:

```vue
<template #slot-row-category="{ item }">{{ item.category?.name }}</template>
```

## Sorting and search

The default sorting is `id.DESC`. To sort or search in a relation:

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

const list = useList(headers, { defaultSorting: "title.ASC" }) // null: no default sorting
```

`:hasSearch="false"` removes the search bar.

## Filters

Three things to do: `hasFilters` on `List`, `filterData` on the column, and the field in `slot-filters`.

```js
category: {
  label: t("article.data.category"),
  filterable: true,
  filterData: { operator: "IN", valueField: "id", displayField: "name", relation: "category" },
},
```

```vue
<List hasFilters ...>
  <template #slot-filters="{ localFilters }">
    <Select
      name="category"
      :label="$t('article.data.category')"
      :options="dictionariesStore.get('category')"
      multiple
      v-model="localFilters.category"
    />
  </template>
</List>
```

The name used in `localFilters` is the key of the column. Do not set `exitObject` on the `Select` of a filter.

| Operator | Filter | Field | `filterData` |
|---|---|---|---|
| `IN` | One or several values | `Select` | `valueField`, `displayField`, `relation` if it is one |
| `ILK` | Contains the text | `Input` | |
| `ISBOOL` | Yes or no | `Select` with `getStates($t)`, or `Checkbox` | `valueField: "value"`, `displayField: "name"` |
| `RANGE` | Between two dates | `DatePicker` | `isDate: true` |
| `YEAR` | A year | `Select` | `valueField` (the year), `displayField`, `fieldName` (field of the API) |
| `GTE`, `LTE` | At least, at most | `Input type="number"` | |

The active filters are displayed under the search, each with its cross.

**Forced filter**, invisible to the user, to set before loading:

```js
list.setForcedFilters(["is_active:ist()"])
await list.apiWrapper("article")
```

This is not a security: the API must apply the access rights itself.

## Row actions

`ListActions` displays buttons on a large screen and a menu on a small one. An action the user is not allowed to do is
hidden.

To view, edit and delete, the shortcuts are enough: `accessKey`, `routeView`, `routeEdit`, `onDelete`. For the rest, pass an
array:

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
      onClick: () => { deleteModalData.value.state = true; deleteModalData.value.items = [item] },
    },
  ]
}
```

```vue
<ListActions :actions="getActions(item)" />
```

| Property | Purpose |
|---|---|
| `type` | `view`, `edit` and `delete` fill `icon`, `label` and `method`. `custom`: to fill in |
| `access`, `method` | Access needed: `read`, `create`, `update` or `delete`. Without `access`, always visible |
| `route` or `onClick` | Link, or function |
| `hidden` | Removes the action |
| `disabled`, `disabledTooltip` | Disables the action, and says why |
| `tooltip` | Tooltip, `label` by default |

Beyond three actions (`maxInline`), the last ones go into a menu.

## Selection and bulk actions

```vue
<List hasGroupedActions highlightSelection v-model:selection="selection" ...>
  <template #slot-header-actions="{ items, clear }">
    <Btn :text="$t('actions.delete')" icon="delete" @click="removeAll(items).then(clear)" />
  </template>
</List>
```

The selection is kept from one page to another, and emptied when the search or the filters change.

## Reordering by drag and drop

```js
const { fetch, emitter } = inject("helpers")

const saveOrder = ({ element, newIndex }) => fetch.put(`article/${element.id}`, { order: newIndex })

emitter.on("list-dragend", saveOrder)
onBeforeUnmount(() => emitter.off("list-dragend", saveOrder))
```

With `hasDrag` on `List`. `newIndex` is the position in the displayed page: load the whole list with
`apiWrapper("article", { limit: 0 })` and `:hasPagination="false"`.

## Reloading the list

```js
emitter.emit("list-refresh", route.query)
```

Passing `route.query` keeps the page, the sorting and the filters.

## Reference

| Prop of `List` | Default | Purpose |
|---|---|---|
| `v-model` | | Rows to display |
| `headers` | `{}` | Columns |
| `listHelper` | | Object returned by `useList` |
| `meta` | `{}` | Pagination returned by the API |
| `isLoading` | `false` | Shows the loading |
| `hasSearch`, `searchPlaceholder` | `true` | Search bar |
| `hasFilters` | `false` | Filters button |
| `hasPagination` | `true` | Pagination |
| `hasPerPage` | `false` | Choice of the number of rows per page |
| `hasGroupedActions` | `false` | Checkboxes |
| `v-model:selection` | `[]` | Checked rows |
| `highlightSelection` | `false` | Colors the checked rows |
| `hasClickOnRow` | `false` | Emits `rowClick` when a row is clicked |
| `rowsClickExcluded` | `[]` | Columns without click, besides `actions` |
| `hasDrag` | `false` | Drag and drop |

| Slot | Content |
|---|---|
| `slot-row-<key>` | Cell. Receives `item` and `index` |
| `slot-filters` | Fields of the filters. Receives `localFilters` |
| `slot-header-actions` | Bulk actions. Receives `items` and `clear` |
| `slot-active-filters`, `slot-remove-filters` | Replace the active filters, and their clear button |
