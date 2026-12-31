<img src="assets/logo.svg" alt="Parley" width="64">

# Parley

[English](README.md) | Français

Logique d'un chat IA pour Vue 3, sans interface : réponses en continu, activité des outils, confirmations, sources,
questions de suivi et pièces jointes. L'application dessine le chat avec ses propres composants. Aucune dépendance à
l'exécution. Dépendance attendue du projet (peer dependency) : Vue 3.5 ou plus.

Fonctionne avec les agents [Lumi](https://github.com/gerard-loic/lumi), ou avec tout agent au moyen d'un petit
connecteur.

## Installation

Le paquet n'est pas encore sur npm. Il est déjà installé dans Bailey.

Pour un autre projet, copier le dossier `packages/parley` au même emplacement, puis lancer à la racine du projet :

```bash
npm install ./packages/parley
```

Si `npm install` a aussi été lancé dans le dossier du paquet, ajouter `resolve: { dedupe: ["vue"] }` à la configuration
de Vite, pour qu'une seule instance de Vue soit utilisée.

## Utilisation

```vue
<script setup>
import { onBeforeUnmount, ref } from "vue"
import { createLumi, useParley } from "@up2dev/parley"

const userToken = "..." // jeton de l'utilisateur connecté, fourni par l'application

const chat = useParley(
  createLumi({
    url: "https://agent.example.com",
    authorization: () => ({ my_service: { token: userToken } }), // une entrée par service de l'agent
    profile: "default",
    language: () => "fr",
  }),
)
const { messages, status, isBusy } = chat
const draft = ref("")

const submit = async () => {
  const text = draft.value
  if ((await chat.send(text)) && draft.value === text) draft.value = ""
}
const restart = () => chat.reset().catch(() => {}) // l'erreur est indiquée par status

onBeforeUnmount(chat.close)
</script>

<template>
  <div v-for="message in messages" :key="message.id">
    <p>{{ message.text }}</p>
    <template v-if="message.confirmation">
      <p>{{ message.confirmation.question }}</p>
      <button v-for="(option, index) in message.confirmation.options" :key="index" @click="chat.confirm(index)">
        {{ option }}
      </button>
    </template>
    <p v-if="message.error">{{ message.error.code }} {{ message.error.text }}</p>
  </div>
  <button v-if="status === 'expired'" @click="restart">Nouvelle conversation</button>
  <form @submit.prevent="submit">
    <input v-model="draft" />
    <button :disabled="isBusy">Envoyer</button>
  </form>
</template>
```

Les réponses sont du Markdown écrit par un modèle, parfois à partir de documents : assainir le HTML avant tout `v-html`.

## Options de Lumi

`createLumi(options)` renvoie le connecteur d'un agent Lumi.

| Option | Défaut | Contenu |
| --- | --- | --- |
| `url` | obligatoire | Adresse HTTP absolue de l'agent, avec ou sans `/` final |
| `authorization` | obligatoire | Fonction, synchrone ou non, renvoyant `{ service: { token } }`. Appelée seulement pour ouvrir une session |
| `profile` | `"default"` | Profil de l'agent. Un profil inconnu est remplacé par `default` |
| `language` | aucun | Fonction renvoyant un code de langue. Sans elle, la langue par défaut de l'agent |

La langue est fixée à l'ouverture de la session. Un changement s'applique après `reset()`. L'agent refuse une langue que
son profil n'autorise pas : `open()` est alors rejeté.

## État

`useParley(connector, { storageKey })` renvoie ces refs et les méthodes ci-dessous. `storageKey` est facultatif.

| Ref | Contenu |
| --- | --- |
| `status` | `idle`, `connecting`, `connected`, `closed` (reprise au prochain message), `expired` (un `reset()` est nécessaire), `error` |
| `statusText` | Message de la dernière erreur de connexion ou de session expirée. Non effacé par un succès ultérieur |
| `messages` | Voir ci-dessous |
| `suggestions` | Questions de suivi, vidées à l'envoi d'un message |
| `attachments` | `{ extensions, maxSize, maxFiles }` (`maxSize` en Mo). `null` avant la connexion, ou si l'agent refuse les fichiers |
| `files` | Liste des fichiers joints, remplie par l'application (`v-model` du champ d'envoi), vidée par `reset()` |
| `usage` | Part consommée du quota, de 0 à 1, lue à la connexion et après chaque réponse. `null` sans quota |
| `isBusy` | Une réponse ou un envoi de fichier est en cours |

Avec Lumi, le quota est le quota mensuel du serveur.

### Messages

Un message de l'utilisateur est `{ id, isUser: true, text }`. Une réponse a un `id` et ces champs :

| Champ | Contenu |
| --- | --- |
| `text` | Markdown reçu à cet instant |
| `isStreaming` | `true` jusqu'à la fin de la réponse |
| `steps` | `{ id, isTool, label, state, detail }`. `state` : `PENDING`, `OK` ou `ERROR` |
| `files` | `{ name, url }`, à récupérer avec `download(file)` |
| `links` | `{ name, url }` |
| `sources` | `{ name, pages, url }`. `pages` peut être vide et `url` valoir `null` |
| `confirmation` | `{ question, options }` tant que l'agent attend `confirm(index)`, sinon `null` |
| `isRefused` | L'action n'a pas été confirmée |
| `error` | `null` ou `{ code, text }`. `code` vient de l'agent, ou vaut `INTERRUPTED` (`text` vide) |

Une étape est un appel d'outil (`isTool: true`, `label` est le nom de l'outil) ou une phase de réflexion du modèle
(`isTool: false`, sans `label`). `detail` est le message de l'événement, rempli en cas d'erreur. `INTERRUPTED` signifie
que la connexion a été perdue ou fermée, ou la page rechargée, avant la fin de la réponse.

## Méthodes

| Méthode | Résultat et comportement |
| --- | --- |
| `open()` | Connecte. Résolue sans valeur, rejetée en cas d'échec. `send()` l'appelle au besoin |
| `send(text)` | Retire les espaces autour du texte. Résolue avec `true` une fois le message remis au connecteur, avec `false` si le texte est vide, si une réponse ou un envoi est en cours, ou si la connexion échoue |
| `confirm(index)` | Répond avec l'indice d'une option. À appeler seulement quand une `confirmation` est affichée |
| `upload(file, { signal })` | Joint un fichier à toute la conversation. Appeler `open()` avant. Résolue avec `{ name, size, type }`, rejetée en cas d'échec |
| `download(file)` | Résolue avec le `Blob` d'un élément de `message.files`. Avec Lumi, rejette une adresse extérieure à l'agent |
| `reset()` | Vide la conversation, termine la session et reconnecte. Rejetée si la connexion échoue |
| `close()` | Ferme la connexion et interrompt la réponse en cours. Par exemple dans `onBeforeUnmount` |

`safeUrl(url)`, exportée par le paquet, renvoie l'URL si elle commence par `http://` ou `https://`, `undefined` sinon, y
compris pour une adresse relative. À utiliser sur `links` et `sources`.

## Reprise après un rechargement de la page

Avec `useParley(connector, { storageKey: "chat" })`, la conversation est conservée dans `sessionStorage` : session (avec
Lumi, son jeton), messages, suggestions et fichiers. Supprimer cette clé à la déconnexion de l'utilisateur.

- Elle est enregistrée à l'envoi d'un message, quand une réponse se termine par `end` ou `error`, quand `files` est
  remplacé et lors d'un `reset()`.
- Le texte n'est pas enregistré au fil de sa réception : après un rechargement pendant une réponse, celle-ci est
  `INTERRUPTED` et son texte partiel n'est pas restauré.
- Après un rechargement, `status` vaut `idle`, et `attachments` et `usage` valent `null` jusqu'à `open()` ou au prochain
  message.

## Un autre agent

Un connecteur est un objet avec ces membres. `useParley` les appelle.

| Membre | Rôle |
| --- | --- |
| `session` | Propriété : session à reprendre, sérialisable, `null` sans session. Écrite quand une conversation est restaurée |
| `open({ onEvent, onClose })` | Connecte et se résout avec `{ attachments }` (`null` ou `{ extensions, maxSize, maxFiles }`). Rappelée après une déconnexion. Appeler `onClose()` quand la connexion est perdue |
| `send(text)`, `confirm(index)` | Envoient à l'agent. Le résultat est ignoré : signaler un échec par un événement `error`, sans lever d'exception |
| `getUsage()` | Se résout avec la part consommée du quota (0 à 1), ou `null`. En cas de rejet, la dernière valeur est gardée |
| `upload(file, { signal })` | Envoie un fichier à la session |
| `download(file)` | Se résout avec un `Blob`. Appelée sans son objet : ne pas utiliser `this` |
| `reset()` | Termine la session, ferme la connexion et met `session` à `null` |
| `close()` | Ferme la connexion, garde la session |

`confirm`, `upload` et `download` ne sont nécessaires que si l'agent demande des confirmations, accepte des fichiers ou
en produit. Quand la session est terminée, `open()` ou `upload()` est rejetée avec une erreur dont la propriété
`expired` vaut `true`.

### Événements

`onEvent` reçoit un objet par événement, avec une propriété `type`. Les noms et les champs sont ceux de Lumi. Les
événements reçus hors d'une réponse en cours sont ignorés : `followup` doit donc précéder `end`.

| `type` | Champs lus par Parley | Effet |
| --- | --- | --- |
| `token` | `content` | Ajouté à `text` |
| `thinking` | `call_uid`, `status`, `message` | Ajoute ou met à jour une étape (`isTool: false`) |
| `tool_call` | `call_uid`, `tool_name`, `status`, `message` | Ajoute ou met à jour une étape (`isTool: true`) |
| `confirmation` | `question`, `options` (liste de textes) | Remplit `confirmation` |
| `confirmation_refused` | aucun | Active `isRefused` |
| `file` | `name`, `url` | Ajouté aux `files` de la réponse |
| `url` | `name`, `url` | Ajouté à `links` |
| `rag` | `source`, `locations` (pages, facultatif), `url` | Ajouté à `sources` |
| `followup` | `questions` (liste de textes) | Remplace `suggestions` |
| `error` | `error_code`, `message` | Remplit `error` et termine la réponse |
| `end` | aucun | Termine la réponse |

Une étape est identifiée par `call_uid` : le premier événement la crée, les suivants ne changent que `state` (depuis
`status`) et `detail` (depuis `message`). Lumi envoie aussi `tool_uid` et `long_call` (`tool_call`), `call_type` et
`error_code` (`thinking`) et `details` (`error`), que Parley ignore.

## Limites

- Une seule conversation à la fois, sans historique des précédentes.
- Un fichier joint ne peut pas être retiré de la session : le retirer de `files` ne le retire pas de l'agent. `reset()`
  repart sans lui.
- `upload()` ne donne pas de progression.
- `close()` appelée pendant une connexion ne l'interrompt pas.
- Lumi refuse une action dont la confirmation reste sans réponse pendant 120 secondes.

## Tests

Dans le dossier du paquet :

```bash
npm install
npm test
```

Dans Bailey, `make test` à la racine les lance aussi.

## Licence

[MIT](LICENSE)
