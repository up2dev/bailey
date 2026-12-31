<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/assets/logo-wordmark-dark.svg">
    <img src="doc/assets/logo-wordmark.svg" alt="Bailey" width="240">
  </picture>
</p>

# Bailey

English | [Français](README.fr.md)

A ready-to-use Vue 3 starter for [Stronghold](https://github.com/up2dev/stronghold), the Laravel API starter: login with
two-factor authentication, users, roles and permissions, lists, forms, notifications.

Vue 3.5, Vite 8, Pinia, Vue Router, Vue I18n, Sass. Node 24, provided by the Docker image.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="doc/assets/lists-dark.png">
  <img src="doc/assets/lists-light.png" alt="Lists page of the styleguide: filter tabs and sortable table">
</picture>

## Installation

Only Docker is needed. The [Stronghold](https://github.com/up2dev/stronghold) API must run on `http://localhost:8000`.

```bash
make up    # builds the container, creates .env and installs the dependencies
make dev   # starts the development server
```

The application is on http://localhost:5173. Log in with the account created in the API by `make admin`.

If the browser blocks the calls, check in the API that `FRONTEND_URL` is `http://localhost:5173`.

## What Bailey contains

| Area | Content |
|---|---|
| Account | Login, forgotten password, two-factor authentication, recovery codes, profile |
| Administration | Users, roles and permissions. Users only see what they have access to |
| Lists | Filters, sorting, search, pagination, selection, bulk actions |
| Forms | Validation with Yup, dates, file upload, Markdown editor, CSV and XLSX import |
| Notifications | In the application and on the device, even with the application closed |
| Interface | Light and dark themes, French and English, WCAG AA contrasts, installable application (PWA) |
| AI chat | Connected to a [Lumi](https://github.com/gerard-loic/lumi) agent, disabled by default |

The **styleguide** (Administration > Styleguide) shows all the components, with their code.

## Commands

| Command | Purpose |
|---|---|
| `make up`, `make down` | Start, stop the container |
| `make dev` | Development server, on port 5173 |
| `make build` | Production build, in `dist/` |
| `make preview` | Serve the build, on port 4173 |
| `make lint` | Check the code |
| `make test` | Run the tests |
| `make bash` | Terminal in the container |
| `make patch`, `make minor` | New version: commit, tag and push. Needs `jq` |

`make help` displays them all. The ports, the name of the container and the version of Node are set in `docker/.env`.

## Starting a project

1. **Name.** `VITE_APP_NAME`, `VITE_COOKIES_NAME` and `PWA_MANIFEST_*` in `.env.example` and `.env.production`,
   `COMPOSE_PROJECT_NAME` in `docker/.env`, `name` in `package.json`.
2. **Logo.** Replace the `logo-*.svg` files of `src/assets/img/sprites`, `favicon.svg` in `src/assets/img` and the
   `icon-*.png` files of `src/assets/img/static`.
3. **Colors.** `src/assets/scss/_themes.scss`, for the light theme and the dark theme.
4. **Languages.** `VITE_SUPPORTED_LOCALES` and `VITE_DEFAULT_LOCALE`. The texts are in `src/i18n/locales`.
5. **Demo menu.** Remove `DemoMenu` from `src/components/layout/PageAside.vue`.

## Adding a page

Example with articles, whose routes already exist in the API.

1. **View.** `src/views/article/ArticleListView.vue`. `UserListView.vue` is a good model.

2. **Texts.** `src/i18n/locales/article/en.json`, and `fr.json` next to it:

   ```json
   {
     "article": {
       "router": {
         "list": { "path": "articles", "title": "List of articles", "menu": "Articles" }
       }
     }
   }
   ```

3. **Route.** `src/router/article/article.js`, to add then in `src/router/index.js`:

   ```js
   export const article = (t) => [
     {
       path: t("article.router.list.path"),
       name: "article_list",
       component: () => import("@/views/article/ArticleListView.vue"),
       meta: {
         title: t("article.router.list.title"),
         requiresAuth: true,
         layout: { content: "list" },
       },
     },
   ]
   ```

4. **Access.** In `src/config/structure.json`, link the page to the permissions of the API:

   ```json
   {
     "route": "article",
     "methods": ["*"],
     "menulabel": "article.router.list.menu",
     "api": { "crud": "article", "linked": ["article"] }
   }
   ```

5. **Menu.** In `src/components/menu/MainMenu.vue`:

   ```vue
   <MenuItem
     v-if="authStore.hasAccess('article')"
     :itemData="{ label: $t('article.router.list.menu'), icon: 'file', route: { name: 'article_list' } }"
   />
   ```

   `authStore` comes from `useAuthStore()`, as in `AdminMenu.vue`.

Then tick the new permission on the roles concerned. Their users must log in again.

## Configuration

`make up` creates `.env` from `.env.example`, for development. `.env.production` is used by the production build. These
values are visible in the browser: **never put a secret in them**.

| Variable | Purpose |
|---|---|
| `VITE_APP_ROOT_API` | Address of the API, with `/api/` at the end |
| `VITE_IS_2FA_ENABLED` | `false` hides the Security screen of the profile |
| `VITE_LIST_DEFAULT_LIMIT` | Number of rows per page in the lists |
| `VITE_USE_STRUCTURE_CONFIG` | `false` disables the access control of the front. The API keeps its own |
| `VITE_AGENT_ENABLED` | `true` enables the AI chat |

## Local packages

Three packages are in `packages/`, until they are published on npm.

| Package | Purpose |
|---|---|
| [Hoist](packages/hoist/README.md) | File upload |
| [Sieve](packages/sieve/README.md) | CSV and XLSX data import |
| [Parley](packages/parley/README.md) | Logic of the AI chat |

There is nothing to install separately. `package.json` declares them with `file:packages/...`, and `npm install` creates
the links. A change in `packages/` is therefore taken into account directly.

When a package is published, for example Hoist: `npm install @up2dev/hoist@latest`, then delete `packages/hoist`. The
imports do not change.

## Notifications on the devices

The bell offers "Receive on this device" when the API has its `VAPID_*` keys. It needs a build served over HTTPS, or on
`localhost`: there is no service worker with `make dev`. On iPhone, the application must first be added to the home
screen.

Keys, local testing and production:
[documentation of the API](https://github.com/up2dev/stronghold/blob/main/docs/NOTIFICATIONS.md).

## Production

1. Set `VITE_APP_ROOT_API` in `.env.production`.
2. Run `make build`: the files are in `dist/`.
3. Serve them over HTTPS, returning `index.html` for any unknown address. With Caddy:

   ```
   app.example.com {
       root * /var/www/bailey/dist
       encode zstd gzip
       try_files {path} /index.html
       file_server
   }
   ```

4. In the API, `FRONTEND_URL` must be the address of the front.

`make prod` serves `dist/` with nginx, behind Traefik, on the `COMPOSE_PROJECT_HOST` domain of `docker/.env`.

## Documentation

| Guide | Subject |
|---|---|
| [Front](doc/FRONT.md) | Organization, access, layout, colors, icons, accessibility, two-factor authentication |
| [Lists](doc/LIST.md) | Columns, sorting, search, filters, actions |
| [Forms](doc/FORMS.md) | Fields, validation, submission, files, import |
| [AI chat](doc/AICHAT.md) | Activation, configuration of Lumi, other agent |
| [Changelog](CHANGELOG.md) | History of the versions, in French |
