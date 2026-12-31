# Front

English | [Français](FRONT.fr.md)

- [Organization](#organization)
- [Access and menus](#access-and-menus)
- [Layout](#layout)
- [Colors](#colors)
- [Icons and logos](#icons-and-logos)
- [Accessibility](#accessibility)
- [Two-factor authentication](#two-factor-authentication)
- [Tests](#tests)

## Organization

| Folder of `src` | Content |
|---|---|
| `views` | Pages, in one subfolder per resource. `views/starter` and `views/user`: the ones provided |
| `router` | Routes, split the same way |
| `components` | `base`, `form`, `layout`, `list`, `menu`, `user`, `ai`, and their `useXxx.js` functions |
| `helpers` | `xxx.helper.js`. The main ones come from `inject("helpers")`: `fetch`, `emitter`, `tools`, `yup`, `useForm`, `useList` |
| `config` | `structure.json`, the access of each page |
| `stores` | Pinia stores, including `auth` and `dictionaries` |
| `i18n/locales` | Texts, one folder per domain, with `fr.json` and `en.json` |
| `assets/scss` | Colors (`_themes.scss`), sizes (`_variables.scss`) and shared styles |

A component is written with `<script setup>`, then the template, then the style. Its name is in `PascalCase`, the name of a
variable in `camelCase`. `make lint` looks for errors with ESLint; it does not check these conventions. The format is
described in `.prettierrc`.

`Btn`, `BtnBack`, `Container`, `Section`, `Loader` and `SvgIcon` are available everywhere, without import.

## Access and menus

The front hides what the user has no access to. `helpers/structure.helper.js` computes it from `config/structure.json` and
the permissions received at login. [Adding a page](../README.md#adding-a-page) gives a complete example.

- A node of `structure.json` links a route of the front (`route`) to permissions of the API. `methods` lists the actions
  (`*`: `read`, `create`, `update`, `delete`), `menulabel` is the key of its label and `children` contains the subnodes.
- In `api`, `crud` designates a resource (`articles`). `read`, `create`, `update` and `delete` list permissions:
  `uri:METHOD`, `uri:XGET` for list and detail, `DUMMY_X:PERMISSION` for a permission without a route. The URI is
  written without `api/`.
- `linked` lists the permissions that can be ticked on the permissions screen of a role.
- A node also covers the routes named `route_list`, `route_id`, `route_create` and `route_edit`. A route that no node
  covers is refused.
- `VITE_USE_STRUCTURE_ROUTES_ALLWAYSALLOWED` lists the routes open without a node (home, login, profile…).
- `DUMMY_ADMINISTRATION`, `DUMMY_TOOLS` and `DUMMY_STYLEGUIDE` control the Administration, Tools and Styleguide sections.
  Stronghold declares them in `config/permissions.php`, and `make seed` creates them. In `AdminMenu.vue`, the Roles
  entry also requires `DUMMY_TOOLS`.
- `authStore.hasAccess("route", "read")` checks an access in a view or a menu. With `VITE_USE_STRUCTURE_CONFIG=false`, it
  always returns `true`.
- `VITE_USE_STRUCTURE_ACCESSCHECK_ENABLED=false` stops checking the access when a page is opened. The menus stay
  filtered.
- `VITE_USE_STRUCTURE_AUTOMENU_ENABLED=true` adds a menu built from `structure.json`. It only shows the first-level nodes
  whose `route` is exactly the name of a route of the front.
- `VITE_USE_STRUCTURE_VERBOSE=true` writes each decision in the console of the browser.

Users must log in again after a change of their access or of `structure.json`.

## Layout

`App.vue` assembles `PageHeader`, `PageAside` and `PageContent` (`components/layout`) according to `meta.layout` of the
route: `page` and `content` accept a value or a list (`only-content`, `no-aside`, `only-body`, `no-footer`…). The state
(mobile menu, loader, scrolling) is in `usePageState.js`, the styles in `assets/scss/lib/layout`.

A view fills the header and the footer with `<teleport defer to="…">`, for example towards
`#teleport-content-header-title-text`, `#teleport-content-header-actions` or `#teleport-content-footer-actions`. All the
targets are in `PageContent.vue`.

## Colors

The colors are in `assets/scss/_themes.scss`, once for the light theme and once for the dark one: `primary`, `secondary`
and `accent`, from `darkest` to `lightest`. The Colors page of the styleguide shows them all.

A shade not chosen yet is declared with `var(--color-undefined)`. It is then displayed in `chartreuse`, a fluorescent
green, so that an omission is seen at once.

## Icons and logos

`<SvgIcon name="delete" />` displays `src/assets/img/sprites/icon-delete.svg`. The Icons page of the styleguide shows them
all. To add one:

- name it after the action, in English: `icon-delete.svg` rather than `icon-trash.svg`;
- draw it on 24 × 24, with `currentColor` to follow the color of the text.

The logos are in the same folder, in a light and a dark version: `logo-mobile-*.svg`, `logo-tablet-*.svg` and
`logo-desktop-*.svg`. Their size is set in `components/base/Logo.vue`, with the same proportions as the file. The other
images to replace are listed in [Starting a project](../README.md#starting-a-project).

## Accessibility

- A text has a contrast of at least 4.5 with its background, an icon or a field border at least 3 (WCAG AA), in both
  themes. For a status text, use `error-dark` and `success-darker` rather than `error` and `success`.
- A button with only an icon has an `aria-label`, even if it already has a `v-tooltip`.
- A checkbox without visible text receives a `label` (with `hideLabel`), a progress bar an `aria-label`.

## Two-factor authentication

| Step | Call | View |
|---|---|---|
| Verify a code or a recovery code | `POST auth/2fa/verify` | `TotpVerifyView` |
| Send the email code, at login and on resend | `POST auth/2fa/{method}/challenge` | `TotpVerifyView` |
| Enable a method | `POST auth/2fa/{method}/setup`, then `confirm` | `TotpEnrollView`, `MyProfile2FAView` |
| List the methods | `GET auth/2fa/methods` | `MyProfile2FAView` |
| Disable a method | `DELETE auth/2fa/{method}` | `MyProfile2FAView` |
| Generate new recovery codes (password requested) | `POST auth/2fa/recovery-codes` | `MyProfile2FAView` |

The texts of each method are in `i18n/locales/starter/totp`, under `totp.methods.<method>`. A method added in Rivet is
displayed once its texts are written. If it sends a code, `TotpVerifyView`, `TotpEnrollView` and `MyProfile2FAView` must
also be completed: the sending at login and the resend link only handle `email`.

The API returns the recovery codes only once: `RecoveryCodes` asks to confirm that they are kept.

`VITE_IS_2FA_ENABLED=false` hides the Security tab of the profile.

## Tests

`make test` runs the tests with Vitest, in jsdom (`npm test` without Docker). The tests of the application are in
`tests/`, one `xxx.test.js` file per subject. The same command also runs those of `packages/parley/tests`.

The CI runs them, with the lint and the build, on each push to `main` and on each pull request. A fixed bug
receives a test that fails without the fix.
