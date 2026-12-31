# Chat IA

[English](AICHAT.md) | Français

Un panneau de discussion avec un agent IA, ouvert depuis l'en-tête. Il est désactivé par défaut.

## Sommaire

1. [Pourquoi ce découpage](#1-pourquoi-ce-découpage)
2. [Activer le chat](#2-activer-le-chat)
3. [Configurer Lumi](#3-configurer-lumi)
4. [Ce que voit l'utilisateur](#4-ce-que-voit-lutilisateur)
5. [Session et conversation](#5-session-et-conversation)
6. [Jauge de consommation](#6-jauge-de-consommation)
7. [Modifier l'interface](#7-modifier-linterface)
8. [Utiliser un autre agent que Lumi](#8-utiliser-un-autre-agent-que-lumi)
9. [En cas de problème](#9-en-cas-de-problème)

## 1. Pourquoi ce découpage

| Élément | Rôle |
|---|---|
| [Lumi](https://github.com/gerard-loic/lumi) | Serveur de l'agent : appelle le modèle, les outils et la base documentaire |
| `packages/parley` | Logique du chat : connexion à l'agent et état de la conversation, sans interface |
| `components/ai/AIChat.vue` | Panneau : saisie, pièces jointes, jauge, erreurs de connexion |
| `components/ai/AIChatMessage.vue` | Une question ou une réponse |

- **Le navigateur ne parle jamais directement au modèle.** La clé du fournisseur serait lisible par tous : elle reste sur
  le serveur de l'agent.
- **La logique est séparée de l'interface.** Le chat garde les composants du starter, et la logique se teste sans
  navigateur.
- **Le lien avec Lumi tient dans un connecteur.** Changer d'agent ne touche ni l'interface, ni l'état.

`package.json` déclare Parley avec `file:packages/parley`, comme Hoist et Sieve. Une fois le paquet publié :
`npm install @up2dev/parley@latest`, puis supprimer `packages/parley`.

## 2. Activer le chat

```bash
VITE_AGENT_ENABLED=true
VITE_AGENT_URL='https://agent.exemple.fr/'
VITE_AGENT_SERVICE='stronghold'
VITE_AGENT_PROFILE='default'
```

| Variable | Contenu |
|---|---|
| `VITE_AGENT_ENABLED` | `true` affiche le bouton de l'en-tête pour tout utilisateur connecté |
| `VITE_AGENT_URL` | Adresse de l'agent. Le WebSocket s'en déduit (`https` donne `wss`) |
| `VITE_AGENT_SERVICE` | Nom du service d'authentification dans la configuration de Lumi |
| `VITE_AGENT_PROFILE` | Profil de Lumi : modèle, outils, documents, pièces jointes |

## 3. Configurer Lumi

Lumi 1.6 ou plus récent. Chaque instance a sa configuration : le nom du service, son handler et ses adresses s'adaptent au
projet. Les étapes ci-dessous sont celles de la version Stronghold de Lumi (2.0, basée sur Lumi 1.6.6), pour une API
Stronghold et Bailey en local. Sans accès à cette version, suivre [Avec le Lumi d'origine](#avec-le-lumi-dorigine).

**1. La configuration.** Dans le dossier de Lumi, `make install` crée `config/config.json`, déjà réglé pour Stronghold et Bailey
en local, avec un `jwt_secret` et un mot de passe administrateur aléatoires. Les clés à adapter au projet :

```json
{
  "app": {
    "url": "http://localhost:8001",
    "allowed_cors_ips": ["http://localhost:5173"],
    "admin_users": [{ "username": "admin", "password": "<mot de passe>" }]
  },
  "authentication": {
    "service": "stronghold",
    "jwt_secret": "<32 caractères ou plus>",
    "session_duration": 28800
  },
  "services": {
    "stronghold": { "handler": "StrongholdAPI", "url": "http://host.docker.internal:8000", "timeout": 10 }
  },
  "usage": { "max_tokens_month": 5000000, "max_requests_month": -1, "max_requests_minute": 10 }
}
```

| Clé | Contenu |
|---|---|
| `app.url` | Adresse publique de Lumi. Sans elle, les fichiers et les sources des réponses ne s'ouvrent pas |
| `app.allowed_cors_ips` | Adresse de Bailey, sans `/` final |
| `app.admin_users` | Comptes qui administrent Lumi (état, outils, documents, pipelines), sans lien avec les utilisateurs de l'application. Mot de passe obligatoire |
| `authentication.jwt_secret` | Signe les sessions du chat. À créer avec `openssl rand -hex 32`, une valeur par instance. La changer ferme les conversations ouvertes |
| `authentication.session_duration` | Durée d'une conversation, en secondes |
| `services.stronghold.url` | Adresse de l'API, sans `/api`. `host.docker.internal` désigne la machine quand Lumi tourne dans Docker. Sans Docker : `http://localhost:8000` |
| `services.stronghold.timeout` | En secondes, obligatoire |
| `usage` | Limites du serveur. `-1` : illimité |

**2. Le modèle.** Dans `profiles.default.llm.LiteLLM`, `model` suit le format de [LiteLLM](https://docs.litellm.ai/docs/providers),
`<fournisseur>/<modèle>`, avec la clé du fournisseur dans `api_key`. Pour un fournisseur connu de LiteLLM, laisser `api_base`
vide. Pour une API compatible avec celle d'OpenAI :

```json
"LiteLLM": { "model": "openai/<modèle>", "api_base": "https://fournisseur.exemple.fr/v1", "api_key": "<clé>" }
```

**3. Les consignes.** `profiles.default.llm.system_prompt` fixe le ton des réponses : phrases simples, dates en toutes lettres,
pas de JSON ni de nom technique. Y ajouter le contexte du projet, en gardant `%language%`, remplacé par la langue de
l'utilisateur.

**4. Démarrer Lumi.** Dans son dossier, `make up`, puis `make logs` jusqu'à `Application startup complete`. Après une
modification ultérieure de `config/config.json` : `docker restart lumi`.

**5. Bailey.** Dans `.env`, `VITE_AGENT_ENABLED=true` et `VITE_AGENT_URL='http://localhost:8001/'`, puis relancer `make dev`.

En production, remplacer les trois adresses par celles du projet, en HTTPS.

- Le nom du service, ici `stronghold`, est libre, mais doit être le même dans `authentication.service`, `services` et
  `VITE_AGENT_SERVICE`. Il désigne l'API qui vérifie le jeton, pas le front.
- Lumi vérifie le jeton de l'utilisateur avec `GET {url}/api/auth`. Les outils de l'agent utilisent ce même jeton : l'API
  applique les droits de l'utilisateur.
- Les outils par défaut (dates, fichiers Excel et PDF) ne lisent pas l'API. Les outils qui l'interrogent sont à ajouter à
  Lumi, dans `config/tools`.
- `config/config.json` contient des secrets : ne jamais le mettre dans git.

### Avec le Lumi d'origine

Le [Lumi d'origine](https://github.com/gerard-loic/lumi) n'a ni `make install` ni le handler `StrongholdAPI` :

- Créer le dossier `config/pipelines`, même vide, et le fichier de consignes `config/systemprompt.md`, sans lesquels il ne
  démarre pas. Les consignes s'écrivent dans ce fichier : il l'emporte sur `system_prompt`.
- Copier `config/config.default.json` vers `config/config.json`, et y remplacer les clés ci-dessus. Retirer ses services
  d'exemple, ainsi que la collection RAG `demo` et la clé `rag` du profil, sauf si une base documentaire est voulue.
- Le démarrer comme l'indique son README (`uvicorn`, port 8001), avec `services.stronghold.url` à `http://localhost:8000`. Son
  `docker-compose.yml` demande un fichier `docker/.env` et un réseau Traefik, qu'il ne fournit pas.
- Dans `services.stronghold`, mettre `"handler": "LumePackAPI"` : les réponses de Stronghold ont le même format.
- Avec Lumi 1.5, l'autorisation attendue est `{ token }`, sans nom de service : adapter `authorization` dans `AIChat.vue`.

## 4. Ce que voit l'utilisateur

| Événement de Lumi | Affichage |
|---|---|
| `token` | Réponse au fil de l'eau, en Markdown nettoyé par Etch |
| `thinking`, `tool_call` | « Réflexion en cours », puis un tag par outil : en cours, terminé ou en erreur |
| `confirmation` | Question et boutons : l'agent attend la réponse, 120 secondes au plus |
| `confirmation_refused` | « Action annulée » |
| `file` | Bouton de téléchargement |
| `url` | Bouton vers la page, si l'adresse est en `http(s)` |
| `rag` | Sources de la réponse, avec les pages |
| `followup` | Questions proposées sous la réponse |
| `error` | Alerte et message de l'agent |

Entrée envoie le message, Maj+Entrée passe à la ligne. Une réponse terminée peut être copiée.

Une pièce jointe est envoyée à l'ajout et vaut pour toute la conversation : Lumi ne permet pas de la retirer, même si elle est
retirée de la liste. « Nouvelle conversation » repart sans elle. Les formats,
la taille et le nombre viennent du profil (`attachments`). Le trombone est masqué si le profil les refuse.

## 5. Session et conversation

1. À la première ouverture du panneau, le jeton de l'application est rafraîchi puis envoyé à Lumi, qui ouvre une session.
2. Sans activité, Lumi coupe la connexion (5 minutes par défaut). Le message suivant la rétablit, l'agent se souvient des
   derniers messages (`memory_messages` du profil).
3. Au rechargement de la page, la conversation est réaffichée et la session reprise. Une réponse alors en cours d'écriture est
   signalée comme interrompue, et son texte est perdu.
4. Quand la session a expiré (`session_duration`), la conversation reste lisible et une nouvelle est proposée.

La conversation est gardée dans le `sessionStorage`, donc par onglet et jusqu'à sa fermeture : sur un poste partagé, rien ne
reste sur la machine. Le store `auth` l'efface à la connexion et à la déconnexion. Il n'y a pas d'historique des anciennes
conversations.

La session garde la langue qu'avait l'interface à son ouverture : après un changement, démarrer une nouvelle conversation.

## 6. Jauge de consommation

La part du quota mensuel déjà utilisée, lue à la connexion puis après chaque réponse. Si `max_tokens_month` et
`max_requests_month` sont définis, la jauge suit le plus avancé des deux. Sans quota, elle est masquée.

Le quota est celui du serveur Lumi, tous utilisateurs et profils confondus. Pour une jauge par société, prévoir un Lumi par
société.

## 7. Modifier l'interface

Tout l'état vient de `useParley`. Dans `AIChat.vue`, `chat` est l'objet qu'il renvoie, et ses valeurs sont des `ref` :

```js
const { messages, status, usage, isBusy } = chat

await chat.send("Bonjour") // false si le message n'est pas parti
await chat.reset() // nouvelle conversation
```

La liste complète est dans le [README de Parley](../packages/parley/README.fr.md). Les textes sont dans la clé `aiChat` de
`i18n/locales/components`.

Le contenu d'une réponse n'est pas sûr, il peut reprendre un document. Garder `renderMarkdown` (Etch) pour le texte et
`safeUrl` (Parley) pour les liens.

## 8. Utiliser un autre agent que Lumi

Il suffit d'un connecteur : un objet qui envoie les messages et transmet les réponses. Exemple avec une route de l'API qui
appelle un modèle et renvoie sa réponse en texte, au fil de l'eau :

```js
// helpers/agent.helper.js
export function createApiAgent({ url, getToken }) {
  let onEvent = null
  let controller = null

  return {
    session: null,

    async open(handlers) {
      onEvent = handlers.onEvent
      this.session ??= crypto.randomUUID() // Identifiant de la conversation, pour l'API
      return { attachments: null }
    },

    async send(message) {
      controller = new AbortController()
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
          body: JSON.stringify({ conversation: this.session, message }),
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
          onEvent({ type: "token", content: chunk.value })
        }
        onEvent({ type: "end" })
      } catch (error) {
        onEvent({ type: "error", error_code: "UNEXPECTED", message: error.message })
      }
    },

    getUsage: async () => null,

    async reset() {
      this.close()
      this.session = null
    },

    close() {
      controller?.abort()
    },
  }
}
```

La route de l'API est à écrire. Dans `AIChat.vue`, remplacer l'appel de `useParley`, et retirer l'import de `createLumi` :

```js
import { createApiAgent } from "@/helpers/agent.helper"

const chat = useParley(
  createApiAgent({
    url: `${import.meta.env.VITE_APP_ROOT_API}chat`, // route de l'API, à écrire
    getToken: () => JSON.parse(Cookies.get(import.meta.env.VITE_COOKIES_NAME)).token,
  }),
  { storageKey: "ai-chat" },
)
```

`confirm`, `upload` et `download` ne sont à écrire que si l'agent demande des confirmations, accepte des pièces jointes ou
produit des fichiers.

## 9. En cas de problème

| Symptôme | Cause probable |
|---|---|
| Pas de bouton dans l'en-tête | `VITE_AGENT_ENABLED` ne vaut pas `true`, ou build à refaire |
| « L'assistant est indisponible », `Failed to fetch` | Lumi arrêté, mauvaise `VITE_AGENT_URL`, ou origine absente de `allowed_cors_ips` |
| « L'assistant est indisponible » après un refus `403` | `VITE_AGENT_SERVICE` différent de `authentication.service`, jeton refusé par l'API, ou Lumi antérieur à 1.6 |
| `WebSocket connection refused` | Proxy qui ne laisse pas passer les WebSockets, ou même conversation ouverte dans un onglet dupliqué |
| « L'assistant est indisponible » avec un message sur la langue | Langue de l'interface absente de `languages` du profil |
| « La session a expiré » trop tôt | `session_duration` trop court, ou Lumi redémarré |
| Pas de jauge | Aucun quota mensuel dans `usage` |
