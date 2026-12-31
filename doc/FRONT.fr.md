# Front

[English](FRONT.md) | Français

- [Organisation](#organisation)
- [Droits et menus](#droits-et-menus)
- [Mise en page](#mise-en-page)
- [Couleurs](#couleurs)
- [Icônes et logos](#icônes-et-logos)
- [Accessibilité](#accessibilité)
- [Double authentification](#double-authentification)
- [Tests](#tests)

## Organisation

| Dossier de `src` | Contenu |
|---|---|
| `views` | Pages, dans un sous-dossier par ressource. `views/starter` : celles fournies |
| `router` | Routes, avec le même découpage |
| `components` | `base`, `form`, `layout`, `list`, `menu`, `user`, `ai`, et leurs fonctions `useXxx.js` |
| `helpers` | `xxx.helper.js`. Les principaux s'obtiennent avec `inject("helpers")` : `fetch`, `emitter`, `tools`, `yup`, `useForm`, `useList` |
| `stores` | Stores Pinia, dont `auth` et `dictionaries` |
| `i18n/locales` | Textes, un dossier par domaine, avec `fr.json` et `en.json` |
| `assets/scss` | Couleurs (`_themes.scss`), tailles (`_variables.scss`) et styles communs |

Un composant s'écrit avec `<script setup>`, puis le template, puis le style. Son nom est en `PascalCase`, celui d'une
variable en `camelCase`. `make lint` vérifie le reste.

`Btn`, `BtnBack`, `Container`, `Section`, `Loader` et `SvgIcon` sont disponibles partout, sans import.

## Droits et menus

Le front masque ce à quoi l'utilisateur n'a pas accès. Le calcul est fait par `helpers/structure.helper.js`, à partir
de `config/structure.json` et des permissions renvoyées à la connexion.

- Un nœud de `structure.json` associe une route du front à des permissions de l'API (`uri:METHOD`, `XGET` pour liste
  et détail, `DUMMY_X:PERMISSION` pour une permission sans route).
- `DUMMY_ADMINISTRATION`, `DUMMY_TOOLS` et `DUMMY_STYLEGUIDE` pilotent les sections Administration, Outils et
  Styleguide. Elles sont à déclarer dans `config/permissions.php` de l'API, puis `make seed`.
- `authStore.hasAccess("route", "read")` teste un droit dans une vue ou un menu. Il renvoie toujours `true` si
  `VITE_USE_STRUCTURE_CONFIG` ne vaut pas `true`.
- `VITE_USE_STRUCTURE_AUTOMENU_ENABLED=true` ajoute un menu construit depuis `structure.json`.

Un utilisateur doit se reconnecter après un changement de ses droits.

## Mise en page

`App.vue` assemble `PageHeader`, `PageAside` et `PageContent` (`components/layout`) selon `meta.layout` de la route :
`page` et `content` acceptent une valeur ou une liste (`only-content`, `no-aside`, `only-body`, `no-footer`…). L'état
(menu mobile, loader, défilement) est dans `usePageState.js`, les styles dans `assets/scss/lib/layout`.

Une vue remplit l'en-tête et le pied de page avec `<teleport defer to="#teleport-content-header-title-text">`.

## Couleurs

Les couleurs sont dans `assets/scss/_themes.scss`, une fois pour le thème clair et une fois pour le sombre : `primary`,
`secondary` et `accent`, de `darkest` à `lightest`. La page Colors du styleguide les affiche toutes.

Une nuance pas encore choisie se déclare avec `var(--color-undefined)`. Elle s'affiche alors en `chartreuse`, un vert fluo,
pour qu'un oubli se voie tout de suite.

## Icônes et logos

`<SvgIcon name="delete" />` affiche `src/assets/img/sprites/icon-delete.svg`. La page Icons du styleguide les montre
toutes. Pour en ajouter une :

- la nommer d'après l'action, en anglais : `icon-delete.svg` plutôt que `icon-trash.svg` ;
- la dessiner sur 24 × 24, avec `currentColor` pour suivre la couleur du texte.

Les logos sont dans le même dossier, en version claire et sombre : `logo-mobile-*.svg`, `logo-tablet-*.svg` et
`logo-desktop-*.svg`. Leur taille se règle dans `components/base/Logo.vue`, avec les mêmes proportions que le fichier.

## Accessibilité

- Un texte a un contraste d'au moins 4,5 avec son fond, une icône ou une bordure de champ d'au moins 3 (WCAG AA), dans les
  deux thèmes. Pour un texte de statut, utiliser `error-dark` et `success-darker` plutôt que `error` et `success`.
- Un bouton qui n'a qu'une icône porte un `aria-label`, même s'il a déjà un `v-tooltip`.
- Une case ou une barre de progression sans texte visible reçoit un `label` ou un `aria-label`.

## Double authentification

| Étape | Appel | Vue |
|---|---|---|
| Vérifier un code ou un code de secours | `POST auth/2fa/verify` | `TotpVerifyView` |
| Renvoyer un code | `POST auth/2fa/{méthode}/challenge` | `TotpVerifyView` |
| Activer une méthode | `POST auth/2fa/{méthode}/setup`, puis `confirm` | `TotpEnrollView`, `MyProfile2FAView` |

Les textes de chaque méthode sont dans `i18n/locales/starter/totp`, sous `totp.methods.<méthode>`. Une méthode à code
ajoutée dans Rivet s'affiche donc sans nouveau composant, une fois ses textes écrits.

L'API ne renvoie les codes de secours qu'une fois : `RecoveryCodes` demande de confirmer qu'ils sont conservés.

`VITE_IS_2FA_ENABLED=false` masque l'écran Sécurité du profil.

## Tests

`make test` lance les tests avec Vitest, dans jsdom (`npm test` sans Docker). Les tests de l'application sont dans
`tests/`, un fichier `xxx.test.js` par sujet. La même commande lance aussi ceux de `packages/`.

La CI les lance à chaque push sur `main` et à chaque pull request. Un bug corrigé reçoit un test qui échoue sans la
correction.
