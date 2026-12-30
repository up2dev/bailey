# Front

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
