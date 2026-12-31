<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/assets/logo-wordmark-dark.svg">
    <img src="doc/assets/logo-wordmark.svg" alt="Bailey" width="240">
  </picture>
</p>

# Bailey

[English](README.md) | Français

Un starter Vue 3 prêt à l'emploi pour [Stronghold](https://github.com/up2dev/stronghold), le starter d'API Laravel :
connexion avec double authentification, utilisateurs, rôles et permissions, listes, formulaires, notifications.

Vue 3.5, Vite 8, Pinia, Vue Router, Vue I18n, Sass. Node 24, fourni par l'image Docker.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="doc/assets/lists-dark.png">
  <img src="doc/assets/lists-light.png" alt="Page Lists du styleguide : onglets de filtre et tableau triable">
</picture>

## Installation

Seul Docker est nécessaire. L'API [Stronghold](https://github.com/up2dev/stronghold) doit tourner sur
`http://localhost:8000`.

```bash
make up    # construit le conteneur, crée .env et installe les dépendances
make dev   # lance le serveur de développement
```

L'application est sur http://localhost:5173. Se connecter avec le compte créé dans l'API par `make admin`.

Si le navigateur bloque les appels, vérifier dans l'API que `FRONTEND_URL` vaut `http://localhost:5173`.

## Ce que contient Bailey

| Domaine | Contenu |
|---|---|
| Compte | Connexion, mot de passe oublié, double authentification, codes de secours, profil |
| Administration | Utilisateurs, rôles et permissions. Chacun ne voit que ce à quoi il a droit |
| Listes | Filtres, tri, recherche, pagination, sélection, actions groupées |
| Formulaires | Validation avec Yup, dates, envoi de fichiers, éditeur Markdown, import CSV et XLSX |
| Notifications | Dans l'application et sur l'appareil, même application fermée |
| Interface | Thèmes clair et sombre, français et anglais, contrastes WCAG AA, application installable (PWA) |
| Chat IA | Relié à un agent [Lumi](https://github.com/gerard-loic/lumi), désactivé par défaut |

Le **styleguide** (Administration > Styleguide) montre tous les composants, avec leur code.

## Commandes

| Commande | Rôle |
|---|---|
| `make up`, `make down` | Démarrer, arrêter le conteneur |
| `make dev` | Serveur de développement, sur le port 5173 |
| `make build` | Build de production, dans `dist/` |
| `make preview` | Servir le build, sur le port 4173 |
| `make lint` | Vérifier le code |
| `make test` | Lancer les tests |
| `make bash` | Terminal dans le conteneur |
| `make patch`, `make minor` | Nouvelle version : commit, tag et push. Demande `jq` |

`make help` les affiche toutes. Les ports, le nom du conteneur et la version de Node se règlent dans `docker/.env`.

## Démarrer un projet

1. **Nom.** `VITE_APP_NAME`, `VITE_COOKIES_NAME` et `PWA_MANIFEST_*` dans `.env.example` et `.env.production`,
   `COMPOSE_PROJECT_NAME` dans `docker/.env`, `name` dans `package.json`.
2. **Logo.** Remplacer les `logo-*.svg` de `src/assets/img/sprites`, `favicon.svg` dans `src/assets/img` et les
   `icon-*.png` de `src/assets/img/static`.
3. **Couleurs.** `src/assets/scss/_themes.scss`, pour le thème clair et le thème sombre.
4. **Langues.** `VITE_SUPPORTED_LOCALES` et `VITE_DEFAULT_LOCALE`. Les textes sont dans `src/i18n/locales`.
5. **Menu de démonstration.** Retirer `DemoMenu` de `src/components/layout/PageAside.vue`.

## Ajouter une page

Exemple avec des articles, dont l'API a déjà les routes.

1. **Vue.** `src/views/article/ArticleListView.vue`. `UserListView.vue` est un bon modèle.

2. **Textes.** `src/i18n/locales/article/fr.json`, et `en.json` à côté :

   ```json
   {
     "article": {
       "router": {
         "list": { "path": "articles", "title": "Liste des articles", "menu": "Articles" }
       }
     }
   }
   ```

3. **Route.** `src/router/article/article.js`, à ajouter ensuite dans `src/router/index.js` :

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

4. **Droits.** Dans `src/config/structure.json`, relier la page aux permissions de l'API :

   ```json
   {
     "route": "article",
     "methods": ["*"],
     "menulabel": "article.router.list.menu",
     "api": { "crud": "article", "linked": ["article"] }
   }
   ```

5. **Menu.** Dans `src/components/menu/MainMenu.vue` :

   ```vue
   <MenuItem
     v-if="authStore.hasAccess('article')"
     :itemData="{ label: $t('article.router.list.menu'), icon: 'file', route: { name: 'article_list' } }"
   />
   ```

   `authStore` vient de `useAuthStore()`, comme dans `AdminMenu.vue`.

Cocher ensuite la nouvelle permission sur les rôles concernés. Leurs utilisateurs doivent se reconnecter.

## Configuration

`make up` crée `.env` depuis `.env.example`, pour le développement. `.env.production` sert au build de production. Ces
valeurs sont visibles dans le navigateur : **ne jamais y mettre de secret**.

| Variable | Rôle |
|---|---|
| `VITE_APP_ROOT_API` | Adresse de l'API, avec `/api/` à la fin |
| `VITE_IS_2FA_ENABLED` | `false` masque l'écran Sécurité du profil |
| `VITE_LIST_DEFAULT_LIMIT` | Nombre de lignes par page dans les listes |
| `VITE_USE_STRUCTURE_CONFIG` | `false` désactive le contrôle des droits côté front. L'API garde le sien |
| `VITE_AGENT_ENABLED` | `true` active le chat IA |

## Packages locaux

Trois packages sont dans `packages/`, en attendant leur publication sur npm.

| Package | Rôle |
|---|---|
| [Hoist](packages/hoist/README.md) | Envoi de fichiers |
| [Sieve](packages/sieve/README.md) | Import de données CSV et XLSX |
| [Parley](packages/parley/README.md) | Logique du chat IA |

Il n'y a rien à installer à part. `package.json` les déclare avec `file:packages/...`, et `npm install` crée les liens.
Une modification dans `packages/` est donc prise en compte directement.

Quand un package est publié, par exemple Hoist : `npm install @up2dev/hoist@latest`, puis supprimer `packages/hoist`. Les
imports ne changent pas.

## Notifications sur les appareils

La cloche propose « Recevoir sur cet appareil » quand l'API a ses clés `VAPID_*`. Il faut un build servi en HTTPS, ou sur
`localhost` : il n'y a pas de service worker avec `make dev`. Sur iPhone, l'application doit d'abord être ajoutée à
l'écran d'accueil.

Clés, test en local et production :
[documentation de l'API](https://github.com/up2dev/stronghold/blob/main/docs/NOTIFICATIONS.fr.md).

## Production

1. Renseigner `VITE_APP_ROOT_API` dans `.env.production`.
2. Lancer `make build` : les fichiers sont dans `dist/`.
3. Les servir en HTTPS, en renvoyant `index.html` pour toute adresse inconnue. Avec Caddy :

   ```
   app.exemple.fr {
       root * /var/www/bailey/dist
       encode zstd gzip
       try_files {path} /index.html
       file_server
   }
   ```

4. Dans l'API, `FRONTEND_URL` doit valoir l'adresse du front.

`make prod` sert `dist/` avec nginx, derrière Traefik, sur le domaine `COMPOSE_PROJECT_HOST` de `docker/.env`.

## Documentation

| Guide | Sujet |
|---|---|
| [Front](doc/FRONT.fr.md) | Organisation, droits, mise en page, couleurs, icônes, accessibilité, double authentification |
| [Listes](doc/LIST.fr.md) | Colonnes, tri, recherche, filtres, actions |
| [Formulaires](doc/FORMS.fr.md) | Champs, validation, envoi, fichiers, import |
| [Chat IA](doc/AICHAT.fr.md) | Activation, configuration de Lumi, autre agent |
| [Changelog](CHANGELOG.md) | Historique des versions |
