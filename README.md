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

Docker and `make` are needed. The [Stronghold](https://github.com/up2dev/stronghold) API must run on
`http://localhost:8000`.

```bash
make up    # builds the container, creates .env and installs the dependencies
make dev   # starts the development server
```

The application is on http://localhost:5173. Log in with the account created by `make admin email=me@example.com`, run
in the API. At the first login, a second factor is requested: an authenticator application, or a code sent by email (in
development, it arrives on http://localhost:8025).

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
| `make patch`, `make minor` | New version: commit, tag and push. Needs `jq` and the running container |

`make help` displays them all. The ports, the name of the container and the version of Node are set in `docker/.env`.

## Starting a project

Run `make down` first, then `make up` once the changes are made.

1. **Name.**
   - `VITE_APP_NAME`, `VITE_COOKIES_NAME`, `PWA_MANIFEST_NAME`, `PWA_MANIFEST_SHORT_NAME` and
     `PWA_MANIFEST_DESCRIPTION` in `.env.example`, `.env.production` and the `.env` already created.
   - `<title>` in `index.html`, `COMPOSE_PROJECT_NAME` in `docker/.env`, `name` in `package.json`.
   - The home page mentions Stronghold: `src/i18n/locales/starter/home` and `src/views/HomeView.vue`.
2. **Logo.** Replace the `logo-*.svg` files of `src/assets/img/sprites`, `favicon.svg` in `src/assets/img`, and
   `icon-192.png`, `icon-512.png` and `login-bg.svg` (login screen) in `src/assets/img/static`.
3. **Colors.** `src/assets/scss/_themes.scss`, for the light theme and the dark theme. The color of the installed
   application is in `PWA_MANIFEST_THEME_COLOR` (environment files) and in the `theme-color` tag of `index.html`.
4. **Languages.** French and English are provided. `VITE_SUPPORTED_LOCALES` lists the languages offered and
   `VITE_DEFAULT_LOCALE` gives the default one. To add a language, for example `es`:
   - an `es.json` file in each folder of `src/i18n/locales` that has an `en.json`;
   - its name under `global.locales`, in the `global` texts of each language (`"es": "Spanish | Español"`);
   - its date and number formats in `src/i18n/datetimeFormats.js` and `src/i18n/numberFormats.js`;
   - the validation messages in `src/helpers/yup.helper.js` and the date locale in `src/helpers/tools.helper.js`;
   - its flag, `flag-es.svg`, in `src/assets/img/sprites` (`de`, `es` and `it` are already there).

   The date picker stays in French (`src/components/form/DatePicker.vue`), and the API answers in French or in English.
5. **Demo menu.** Remove `<DemoMenu />` and its import from `src/components/layout/PageAside.vue`.

## Adding a page

Example with a list of articles.

1. **API.** In Stronghold, create the `articles` table, then run `make migrate` and `make crud table=articles`. Copy the
   routes displayed into `routes/api.php`, then run `make seed`. The route of the API takes the name of the table:
   `articles`.

2. **View.** `src/views/article/ArticleListView.vue`. `src/views/user/UserListView.vue` is a good model; the list calls
   `list.apiWrapper("articles")`.

3. **Texts.** `src/i18n/locales/article/en.json`, and `fr.json` next to it:

   ```json
   {
     "article": {
       "router": {
         "list": { "path": "articles", "title": "List of articles", "menu": "Articles" }
       }
     }
   }
   ```

4. **Route.** `src/router/article/article.js`:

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

   Then, in `src/router/index.js`, import it and add it to the other routes:

   ```js
   import { article } from "./article/article.js"
   ```

   ```js
   children: [].concat(starter(t), administration(t), auth(t), profile(t), article(t)),
   ```

5. **Access.** In `src/config/structure.json`, add to the list the node that links the page to the permissions of the
   API:

   ```json
   {
     "route": "article",
     "methods": ["*"],
     "menulabel": "article.router.list.menu",
     "api": { "crud": "articles", "linked": ["articles"] }
   }
   ```

   `route` is the prefix of the route names (`article_list`, `article_id`, `article_create`, `article_edit`), `crud` and
   `linked` are the route of the API.

6. **Menu.** In `src/components/menu/MainMenu.vue`, complete the script:

   ```js
   import { useAuthStore } from "@/stores/auth"
   const authStore = useAuthStore()
   ```

   Then add the entry inside `<ul class="menu">`:

   ```vue
   <MenuItem
     v-if="authStore.hasAccess('article')"
     :itemData="{ label: $t('article.router.list.menu'), icon: 'file', route: { name: 'article_list' } }"
   />
   ```

`make seed` gives the new permissions to the `ADMIN` role. Tick them for the other roles concerned. All these users,
administrators included, must log in again.

## Configuration

`make up` creates `.env` from `.env.example` if it does not exist, for development. `.env.production` is used by the
production build. These values are visible in the browser: **never put a secret in them**.

| Variable | Purpose |
|---|---|
| `VITE_APP_ROOT_API` | Address of the API, with `/api/` at the end |
| `VITE_IS_2FA_ENABLED` | `false` hides the Security tab of the profile. The login does not change: the API decides |
| `VITE_LIST_DEFAULT_LIMIT` | Default number of rows per page in the lists |
| `VITE_USE_STRUCTURE_CONFIG` | `false` disables the access control of the front. The API keeps its own |
| `VITE_AGENT_ENABLED` | `true` enables the AI chat |
| `VITE_ACTIVE_REFRESH_MODAL` | `true` offers to extend the session during its last 15 minutes |
| `VITE_REFRESH_BEFOR_ALERT` | Number of automatic extensions before the question is asked |
| `VITE_MAX_REFRESH` | Limits the number of extensions of a session. `0`: no limit |
| `VITE_UPLOAD_ENDPOINT` | Route of the API that receives the files |
| `VITE_UPLOAD_CHUNK_SIZE` | Size of the chunks of an upload, in bytes |

## Local packages

Three packages are in `packages/`, until they are published on npm.

| Package | Purpose |
|---|---|
| [Hoist](packages/hoist/README.md) | File upload |
| [Sieve](packages/sieve/README.md) | CSV and XLSX data import |
| [Parley](packages/parley/README.md) | Logic of the AI chat |

There is nothing to install separately. `package.json` declares them with `file:packages/...`, and `npm install` creates
the links. A change in `packages/` is therefore taken into account directly.

When a package is published, for example Hoist: run `npm install @up2dev/hoist@latest` in `make bash`, then delete
`packages/hoist`. The imports do not change.

## Notifications on the devices

The bell offers "Receive on this device" when the API has its `VAPID_*` keys, created by its `make install`. The button
disappears once the browser question has been answered. It needs a build served over HTTPS, or on `localhost`: there is
no service worker with `make dev`. On iPhone, the application must first be added to the home screen.

Keys, local testing and production:
[documentation of the API](https://github.com/up2dev/stronghold/blob/main/docs/NOTIFICATIONS.md).

## Production

1. Set `VITE_APP_ROOT_API` in `.env.production`.
2. Run `make build`, with the container started: the files are in `dist/`.
3. Serve them over HTTPS, returning `index.html` for any unknown address. With Caddy:

   ```
   app.example.com {
       root * /var/www/bailey/dist
       encode zstd gzip
       try_files {path} /index.html
       file_server
   }
   ```

4. In the API, `FRONTEND_URL` must be the address of the front, without a final `/`.

Instead of Caddy, `make prod` serves `dist/` with nginx for a Traefik already in place, on the `COMPOSE_PROJECT_HOST`
domain of `docker/.env`. The container publishes no port: Traefik must reach it on the Docker network of the project and
manage HTTPS. `make prod-down` removes it.

## Documentation

| Guide | Subject |
|---|---|
| [Front](doc/FRONT.md) | Organization, access, layout, colors, icons, accessibility, two-factor authentication |
| [Lists](doc/LIST.md) | Columns, sorting, search, filters, actions |
| [Forms](doc/FORMS.md) | Fields, validation, submission, files, import |
| [AI chat](doc/AICHAT.md) | Activation, configuration of Lumi, other agent |
| [Changelog](CHANGELOG.md) | History of the versions, in French |
