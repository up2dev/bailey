# ListActions

Composant générique pour les actions d'une ligne de liste. Gère automatiquement le responsive (boutons inline en desktop, kefta en mobile), les permissions, et le disabled.

---

## Props

| Prop | Type | Défaut | Description |
|------|------|--------|-------------|
| `actions` | `Array` | `null` | Tableau d'actions (mode avancé). Si fourni, les props du mode simple sont ignorées. |
| `accessKey` | `String` | `null` | Clé de permission pour le mode simple (ex: `'vineyardsoil_soildescription'`) |
| `routeView` | `Object` | `null` | Route vue-router pour l'action "voir" |
| `routeEdit` | `Object` | `null` | Route vue-router pour l'action "éditer" |
| `onDelete` | `Function` | `null` | Fonction appelée au clic sur "supprimer" |
| `maxInline` | `Number` | `3` | Nombre max de boutons affichés inline en desktop |

---

## Mode simple

Pour le cas classique view / edit / delete, utiliser les props raccourcies :
```vue
<template #slot-row-actions="{ item }">
  <ListActions
    accessKey="vineyardsoil_soildescription"
    :routeView="{ name: 'vineyardsoil_soildescription_id', params: { soildescription_id: item.id } }"
    :routeEdit="{ name: 'vineyardsoil_soildescription_edit', params: { soildescription_id: item.id } }"
    :onDelete="() => { deleteModalData.state = true; deleteModalData.items = [item] }"
  />
</template>
```

---

## Mode avancé

Pour les cas custom (actions supplémentaires, disabled conditionnel, hidden conditionnel...), passer un tableau `actions` via une fonction `getActions(item)` définie dans le script :
```vue
<!-- template -->
<template #slot-row-actions="{ item }">
  <ListActions :actions="getActions(item)" />
</template>
```
```js
// script
function getActions(item) {
  return [
    {
      type: 'custom',
      icon: 'plus',
      label: t('vineyardsoil.views.vineyardsoil_soiltype.addChild'),
      access: 'vineyardsoil_soiltype',
      method: 'create',
      route: { name: 'vineyardsoil_soiltype_create', query: { soil_type_id: item.id } },
      hidden: item._level >= 3,
    },
    {
      type: 'view',
      access: 'vineyardsoil_soiltype',
      route: { name: 'vineyardsoil_soiltype_id', params: { soiltype_id: item.id } },
    },
    {
      type: 'edit',
      access: 'vineyardsoil_soiltype',
      route: { name: 'vineyardsoil_soiltype_edit', params: { soiltype_id: item.id } },
    },
    {
      type: 'delete',
      access: 'vineyardsoil_soiltype',
      disabled: !!item._children?.length,
      disabledTooltip: t('vineyardsoil.views.vineyardsoil_soiltype.deleteDisabledHasChildren'),
      onClick: () => { deleteModalData.value.state = true; deleteModalData.value.items = [item] },
    },
  ]
}
```

---

## Structure d'une action

| Propriété | Type | Défaut | Description |
|-----------|------|--------|-------------|
| `type` | `String` | — | `'view'`, `'edit'`, `'delete'`, `'custom'`. Les types standards pré-remplissent `icon`, `label`, `method`. |
| `icon` | `String` | selon `type` | Nom de l'icône |
| `label` | `String` | selon `type` | Libellé affiché dans le kefta et en tooltip |
| `access` | `String` | `null` | Clé de permission. Si absent, l'action est toujours visible. |
| `method` | `String` | selon `type` | Méthode de permission : `'read'`, `'update'`, `'create'`, `'delete'` |
| `route` | `Object` | `null` | Route vue-router. Si fourni, le bouton est un `router-link`. |
| `onClick` | `Function` | `null` | Fonction appelée au clic. Utilisé quand il n'y a pas de `route`. |
| `disabled` | `Boolean` | `false` | Désactive l'action |
| `tooltip` | `String` | = `label` | Tooltip du bouton (desktop) |
| `disabledTooltip` | `String` | `null` | Tooltip affiché quand l'action est disabled |
| `hidden` | `Boolean` | `false` | Masque complètement l'action (ne compte pas dans le nombre d'actions) |

---

## Comportement responsive

| Contexte | Comportement |
|----------|-------------|
| Desktop (`>= $bp-desktop`) | Boutons inline jusqu'à `maxInline`. Si surplus : `maxInline - 1` boutons + kefta |
| Mobile (`< $bp-desktop`) | Tout dans le kefta |

### Exemples avec `maxInline: 3` (défaut)

| Nb d'actions visibles | Desktop |
|----------------------|---------|
| 1 | 1 bouton inline |
| 2 | 2 boutons inline |
| 3 | 3 boutons inline |
| 4 | 2 boutons inline + kefta (2 dans le kefta) |
| 5 | 2 boutons inline + kefta (3 dans le kefta) |

---

## Permissions

Le composant appelle `authStore.hasAccess(action.access, action.method)` pour chaque action. Si la permission est refusée, l'action est simplement masquée.

Les types standards mappent automatiquement vers les bonnes méthodes :

| type | method |
|------|--------|
| `view` | `read` |
| `edit` | `update` |
| `delete` | `delete` |
| `custom` | `read` (sauf si `method` explicite) |