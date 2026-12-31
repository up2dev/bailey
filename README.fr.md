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

Docker et `make` sont nécessaires. L'API [Stronghold](https://github.com/up2dev/stronghold) doit tourner sur
`http://localhost:8000`.

```bash
make up    # construit le conteneur, crée .env et installe les dépendances
make dev   # lance le serveur de développement
```

L'application est sur http://localhost:5173. Se connecter avec le compte créé par `make admin email=moi@exemple.fr`,
lancé dans l'API. À la première connexion, un second facteur est demandé : une application d'authentification, ou un code
envoyé par email (en développement, il arrive sur http://localhost:8025).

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
| `make patch`, `make minor` | Nouvelle version : commit, tag et push. Demande `jq` et le conteneur démarré |

`make help` les affiche toutes. Les ports, le nom du conteneur et la version de Node se règlent dans `docker/.env`.

## Démarrer un projet

Lancer d'abord `make down`, puis `make up` une fois les changements faits.

1. **Nom.**
   - `VITE_APP_NAME`, `VITE_COOKIES_NAME`, `PWA_MANIFEST_NAME`, `PWA_MANIFEST_SHORT_NAME` et
     `PWA_MANIFEST_DESCRIPTION` dans `.env.example`, `.env.production` et le `.env` déjà créé.
   - `<title>` dans `index.html`, `COMPOSE_PROJECT_NAME` dans `docker/.env`, `name` dans `package.json`.
   - La page d'accueil cite Stronghold : `src/i18n/locales/starter/home` et `src/views/HomeView.vue`.
2. **Logo.** Remplacer les `logo-*.svg` de `src/assets/img/sprites`, `favicon.svg` dans `src/assets/img`, ainsi que
   `icon-192.png`, `icon-512.png` et `login-bg.svg` (écran de connexion) dans `src/assets/img/static`.
3. **Couleurs.** `src/assets/scss/_themes.scss`, pour le thème clair et le thème sombre. La couleur de l'application
   installée est dans `PWA_MANIFEST_THEME_COLOR` (fichiers d'environnement) et dans la balise `theme-color` de
   `index.html`.
4. **Langues.** Le français et l'anglais sont fournis. `VITE_SUPPORTED_LOCALES` liste les langues proposées et
   `VITE_DEFAULT_LOCALE` donne la langue par défaut. Pour ajouter une langue, par exemple `es` :
   - un fichier `es.json` dans chaque dossier de `src/i18n/locales` qui a un `en.json` ;
   - son nom sous `global.locales`, dans les textes `global` de chaque langue (`"es": "Spanish | Español"`) ;
   - ses formats de date et de nombre dans `src/i18n/datetimeFormats.js` et `src/i18n/numberFormats.js` ;
   - les messages de validation dans `src/helpers/yup.helper.js` et la langue des dates dans
     `src/helpers/tools.helper.js` ;
   - son drapeau, `flag-es.svg`, dans `src/assets/img/sprites` (`de`, `es` et `it` y sont déjà).

   Le calendrier reste en français (`src/components/form/DatePicker.vue`), et l'API répond en français ou en anglais.
5. **Menu de démonstration.** Retirer `<DemoMenu />` et son import de `src/components/layout/PageAside.vue`.

## Ajouter une page

Exemple avec une liste d'articles.

1. **API.** Dans Stronghold, créer la table `articles`, puis lancer `make migrate` et `make crud table=articles`. Copier
   les routes affichées dans `routes/api.php`, puis lancer `make seed`. La route de l'API prend le nom de la table :
   `articles`.

2. **Vue.** `src/views/article/ArticleListView.vue`. `src/views/user/UserListView.vue` est un bon modèle ; la liste
   appelle `list.apiWrapper("articles")`.

3. **Textes.** `src/i18n/locales/article/fr.json`, et `en.json` à côté :

   ```json
   {
     "article": {
       "router": {
         "list": { "path": "articles", "title": "Liste des articles", "menu": "Articles" }
       }
     }
   }
   ```

4. **Route.** `src/router/article/article.js` :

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

   Ensuite, dans `src/router/index.js`, l'importer et l'ajouter aux autres routes :

   ```js
   import { article } from "./article/article.js"
   ```

   ```js
   children: [].concat(starter(t), administration(t), auth(t), profile(t), article(t)),
   ```

5. **Droits.** Dans `src/config/structure.json`, ajouter à la liste le nœud qui relie la page aux permissions de l'API :

   ```json
   {
     "route": "article",
     "methods": ["*"],
     "menulabel": "article.router.list.menu",
     "api": { "crud": "articles", "linked": ["articles"] }
   }
   ```

   `route` est le préfixe des noms de routes (`article_list`, `article_id`, `article_create`, `article_edit`), `crud` et
   `linked` désignent la route de l'API.

6. **Menu.** Dans `src/components/menu/MainMenu.vue`, compléter le script :

   ```js
   import { useAuthStore } from "@/stores/auth"
   const authStore = useAuthStore()
   ```

   Puis ajouter l'entrée dans `<ul class="menu">` :

   ```vue
   <MenuItem
     v-if="authStore.hasAccess('article')"
     :itemData="{ label: $t('article.router.list.menu'), icon: 'file', route: { name: 'article_list' } }"
   />
   ```

`make seed` donne les nouvelles permissions au rôle `ADMIN`. Les cocher pour les autres rôles concernés. Tous ces
utilisateurs, administrateurs compris, doivent se reconnecter.

## Configuration

`make up` crée `.env` depuis `.env.example` s'il n'existe pas, pour le développement. `.env.production` sert au build de
production. Ces valeurs sont visibles dans le navigateur : **ne jamais y mettre de secret**.

| Variable | Rôle |
|---|---|
| `VITE_APP_ROOT_API` | Adresse de l'API, avec `/api/` à la fin |
| `VITE_IS_2FA_ENABLED` | `false` masque l'onglet Sécurité du profil. La connexion ne change pas : l'API décide |
| `VITE_LIST_DEFAULT_LIMIT` | Nombre de lignes par page par défaut dans les listes |
| `VITE_USE_STRUCTURE_CONFIG` | `false` désactive le contrôle des droits côté front. L'API garde le sien |
| `VITE_AGENT_ENABLED` | `true` active le chat IA |
| `VITE_ACTIVE_REFRESH_MODAL` | `true` propose de prolonger la session dans ses 15 dernières minutes |
| `VITE_REFRESH_BEFOR_ALERT` | Nombre de prolongations automatiques avant que la question soit posée |
| `VITE_MAX_REFRESH` | Limite le nombre de prolongations d'une session. `0` : sans limite |
| `VITE_UPLOAD_ENDPOINT` | Route de l'API qui reçoit les fichiers |
| `VITE_UPLOAD_CHUNK_SIZE` | Taille des morceaux d'un envoi, en octets |

## Paquets locaux

Trois paquets sont dans `packages/`, en attendant leur publication sur npm.

| Paquet | Rôle |
|---|---|
| [Hoist](packages/hoist/README.fr.md) | Envoi de fichiers |
| [Sieve](packages/sieve/README.fr.md) | Import de données CSV et XLSX |
| [Parley](packages/parley/README.fr.md) | Logique du chat IA |

Il n'y a rien à installer à part. `package.json` les déclare avec `file:packages/...`, et `npm install` crée les liens.
Une modification dans `packages/` est donc prise en compte directement.

Quand un paquet est publié, par exemple Hoist : lancer `npm install @up2dev/hoist@latest` dans `make bash`, puis
supprimer `packages/hoist`. Les imports ne changent pas.

## Notifications sur les appareils

La cloche propose « Recevoir sur cet appareil » quand l'API a ses clés `VAPID_*`, créées par son `make install`. Le
bouton disparaît une fois la question du navigateur tranchée. Il faut un build servi en HTTPS, ou sur `localhost` : il
n'y a pas de service worker avec `make dev`. Sur iPhone, l'application doit d'abord être ajoutée à l'écran d'accueil.

Clés, test en local et production :
[documentation de l'API](https://github.com/up2dev/stronghold/blob/main/docs/NOTIFICATIONS.fr.md).

## Production

1. Renseigner `VITE_APP_ROOT_API` dans `.env.production`.
2. Lancer `make build`, conteneur démarré : les fichiers sont dans `dist/`.
3. Les servir en HTTPS, en renvoyant `index.html` pour toute adresse inconnue. Avec Caddy :

   ```
   app.exemple.fr {
       root * /var/www/bailey/dist
       encode zstd gzip
       try_files {path} /index.html
       file_server
   }
   ```

4. Dans l'API, `FRONTEND_URL` doit valoir l'adresse du front, sans `/` final.

À la place de Caddy, `make prod` sert `dist/` avec nginx pour un Traefik déjà en place, sur le domaine
`COMPOSE_PROJECT_HOST` de `docker/.env`. Le conteneur ne publie aucun port : Traefik doit le joindre sur le réseau Docker
du projet et gérer le HTTPS. `make prod-down` le supprime.

## Documentation

| Guide | Sujet |
|---|---|
| [Front](doc/FRONT.fr.md) | Organisation, droits, mise en page, couleurs, icônes, accessibilité, double authentification |
| [Listes](doc/LIST.fr.md) | Colonnes, tri, recherche, filtres, actions |
| [Formulaires](doc/FORMS.fr.md) | Champs, validation, envoi, fichiers, import |
| [Chat IA](doc/AICHAT.fr.md) | Activation, configuration de Lumi, autre agent |
| [Changelog](CHANGELOG.md) | Historique des versions |
