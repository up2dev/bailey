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
| `views` | Pages, in one subfolder per resource. `views/starter`: the ones provided |
| `router` | Routes, split the same way |
| `components` | `base`, `form`, `layout`, `list`, `menu`, `user`, `ai`, and their `useXxx.js` functions |
| `helpers` | `xxx.helper.js`. The main ones come from `inject("helpers")`: `fetch`, `emitter`, `tools`, `yup`, `useForm`, `useList` |
| `stores` | Pinia stores, including `auth` and `dictionaries` |
| `i18n/locales` | Texts, one folder per domain, with `fr.json` and `en.json` |
| `assets/scss` | Colors (`_themes.scss`), sizes (`_variables.scss`) and shared styles |

A component is written with `<script setup>`, then the template, then the style. Its name is in `PascalCase`, the name of a
variable in `camelCase`. `make lint` checks the rest.

`Btn`, `BtnBack`, `Container`, `Section`, `Loader` and `SvgIcon` are available everywhere, without import.

## Access and menus

The front hides what the user has no access to. `helpers/structure.helper.js` computes it from `config/structure.json` and
the permissions received at login.

- A node of `structure.json` links a route of the front to permissions of the API (`uri:METHOD`, `XGET` for list and
  detail, `DUMMY_X:PERMISSION` for a permission without a route).
- `DUMMY_ADMINISTRATION`, `DUMMY_TOOLS` and `DUMMY_STYLEGUIDE` control the Administration, Tools and Styleguide sections.
  Declare them in `config/permissions.php` of the API, then run `make seed`.
- `authStore.hasAccess("route", "read")` checks an access in a view or a menu. It always returns `true` when
  `VITE_USE_STRUCTURE_CONFIG` is not `true`.
- `VITE_USE_STRUCTURE_AUTOMENU_ENABLED=true` adds a menu built from `structure.json`.

Users must log in again after a change of their access.

## Layout

`App.vue` assembles `PageHeader`, `PageAside` and `PageContent` (`components/layout`) according to `meta.layout` of the
route: `page` and `content` accept a value or a list (`only-content`, `no-aside`, `only-body`, `no-footer`…). The state
(mobile menu, loader, scrolling) is in `usePageState.js`, the styles in `assets/scss/lib/layout`.

A view fills the header and the footer with `<teleport defer to="#teleport-content-header-title-text">`.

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
`logo-desktop-*.svg`. Their size is set in `components/base/Logo.vue`, with the same proportions as the file.

## Accessibility

- A text has a contrast of at least 4.5 with its background, an icon or a field border at least 3 (WCAG AA), in both
  themes. For a status text, use `error-dark` and `success-darker` rather than `error` and `success`.
- A button with only an icon has an `aria-label`, even if it already has a `v-tooltip`.
- A checkbox or a progress bar without visible text receives a `label` or an `aria-label`.

## Two-factor authentication

| Step | Call | View |
|---|---|---|
| Verify a code or a recovery code | `POST auth/2fa/verify` | `TotpVerifyView` |
| Send a code again | `POST auth/2fa/{method}/challenge` | `TotpVerifyView` |
| Enable a method | `POST auth/2fa/{method}/setup`, then `confirm` | `TotpEnrollView`, `MyProfile2FAView` |

The texts of each method are in `i18n/locales/starter/totp`, under `totp.methods.<method>`. A code method added in Rivet is
therefore displayed without a new component, once its texts are written.

The API returns the recovery codes only once: `RecoveryCodes` asks to confirm that they are kept.

`VITE_IS_2FA_ENABLED=false` hides the Security screen of the profile.

## Tests

`make test` runs the tests with Vitest, in jsdom (`npm test` without Docker). The tests of the application are in
`tests/`, one `xxx.test.js` file per subject. The same command also runs those of `packages/`.

The CI runs them on each push to `main` and on each pull request. A fixed bug receives a test that fails without the
fix.
