<img src="assets/logo.svg" alt="Hoist" width="64">

# Hoist

[English](README.md) | Français

Composant d'envoi de fichiers pour Vue 3 : sélecteur de fichiers, glisser-déposer, collage, validation,
redimensionnement, compression et recadrage d'images dans le navigateur. L'envoi lui-même est délégué à l'application.
Aucune dépendance à l'exécution.

## Installation

Le paquet n'est pas encore sur npm. Il est déjà installé dans Bailey. Pour un autre projet, copier le dossier
`packages/hoist` dans celui-ci, puis :

```bash
npm install ./packages/hoist
```

Le paquet est livré en sources (composants `.vue`, styles `.scss`) : le projet doit les compiler, par exemple avec Vite,
`@vitejs/plugin-vue` et `sass`. Vue 3.5 ou plus récent est requis.

Les styles utilisent `color-mix()` : Chrome 111, Edge 111, Firefox 113, Safari 16.2 ou plus récent.

## Utilisation

L'exemple utilise axios, qui n'est pas installé avec Hoist.

```vue
<script setup>
import { ref } from "vue"
import axios from "axios"
import { Hoist } from "@up2dev/hoist"
import "@up2dev/hoist/style.scss"

const files = ref([])

// Le composant appelle cette fonction pour chaque fichier ; son résultat est rangé dans le v-model
const upload = (file, { signal, onProgress }) => {
  const data = new FormData()
  data.append("file", file)
  return axios
    .post("/api/files", data, { signal, onUploadProgress: (event) => onProgress(event.loaded / event.total) })
    .then((response) => response.data)
}
</script>

<template>
  <Hoist v-model="files" multiple accept="image/*,.pdf" :max-size="5_000_000" :upload="upload" />
</template>
```

`fetch` ne donne pas la progression d'un envoi : utiliser `XMLHttpRequest` ou un client construit dessus, comme axios,
pour alimenter `onProgress`.

### Ajout de fichiers

Les fichiers s'ajoutent avec le sélecteur, par glisser-déposer, par collage ou avec la méthode `add()`. Le collage ne
fonctionne que si le focus est dans le composant, par exemple sur le bouton « parcourez ».

### Envoi différé

Avec `mode="deferred"`, les fichiers sont envoyés quand l'application appelle `upload()`, par exemple à la soumission
d'un formulaire.

```vue
<script setup>
import { ref } from "vue"
import { Hoist } from "@up2dev/hoist"
import "@up2dev/hoist/style.scss"
// Fonctions de l'application : upload(file, { signal, onProgress }) et save(data)
import { save, upload } from "./api.js"

const files = ref([])
const attachments = ref(null)

async function submit() {
  try {
    const uploaded = await attachments.value.upload()
    await save({ attachments: uploaded })
  } catch {
    // Un envoi ou l'enregistrement a échoué. Les erreurs d'envoi sont affichées sur les fichiers
  }
}
</script>

<template>
  <Hoist ref="attachments" v-model="files" mode="deferred" multiple :upload="upload" />
  <button type="button" @click="submit">Envoyer</button>
</template>
```

## Valeur du v-model

Avec `multiple`, le v-model est un tableau. Sinon, c'est une valeur seule, `null` une fois le fichier supprimé. Chaque
entrée est l'une des suivantes :

- la valeur renvoyée par `upload`, qui ne doit pas être `undefined` ;
- un `File` pas encore envoyé, en mode `deferred` ou sans `upload` ;
- un fichier existant fourni par l'application : une URL, ou un objet `{ url, name, type, size }`.

En mode `immediate` avec `upload`, un fichier n'entre dans le v-model qu'une fois envoyé.

Quand l'application fournit une valeur, la liste affiche son `name` ou, à défaut, le dernier segment de son URL. Cela
vaut aussi pour une valeur renvoyée par `upload` quand la liste est reconstruite, par exemple après un rechargement de la
page. Un aperçu est affiché si `type` commence par `image/` ou, sans `type`, si l'URL se termine par une extension
d'image.

Pour changer la valeur par le code, en affecter une nouvelle : les modifications faites dans le tableau ne sont pas
détectées. Les fichiers absents du v-model (en préparation ou en recadrage, en cours d'envoi ou en échec en mode
`immediate`) restent dans la liste : utiliser `clear()` pour les retirer. Pour ajouter des fichiers locaux, utiliser
`add()` : un `File` écrit directement dans le v-model n'est ni validé ni traité, et n'est pas envoyé en mode
`immediate`.

La suppression d'un fichier le retire de la liste et du v-model. Rien n'est supprimé sur le serveur.

## Props

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `v-model` | `Array` ou autre | `undefined` | Voir [Valeur du v-model](#valeur-du-v-model). |
| `accept` | `String` | `""` | Types acceptés, comme l'attribut `accept` : extensions, types MIME ou `image/*`, séparés par des virgules. Vérifiés aussi au dépôt, au collage et avec `add()`. |
| `max-size` | `Number` | `0` | Taille maximale par fichier, en octets, vérifiée sur le fichier d'origine, avant tout traitement d'image. `0` : sans limite. |
| `max-files` | `Number` | `0` | Nombre maximal de fichiers dans la liste, avec `multiple`. `0` : sans limite. |
| `multiple` | `Boolean` | `false` | Plusieurs fichiers. Sans elle, un nouveau fichier valide remplace l'actuel. |
| `mode` | `String` | `"immediate"` | `immediate` : envoi dès l'ajout. `deferred` : envoi à l'appel de `upload()`. |
| `upload` | `Function` | `null` | `(file, { signal, onProgress }) => Promise<value>`. `onProgress` reçoit un nombre de 0 à 1. `signal` est interrompu quand l'envoi est annulé ou quand le fichier est supprimé ou remplacé. Sans cette prop, les fichiers restent dans le v-model sous forme de `File`. |
| `image` | `Object` | `null` | Traitement des images avant envoi, voir [Images](#images). |
| `crop` | `Boolean` ou `Object` | `false` | Fenêtre de recadrage à l'ajout d'une image : `true` pour un recadrage libre, `{ aspectRatio: 16 / 9 }` pour un rapport largeur/hauteur imposé. |
| `download` | `Function` | `null` | `(value) => void`, appelée au clic sur le nom d'un fichier envoyé ou existant, pour les fichiers qui demandent une authentification. Sans elle, un fichier avec une URL s'ouvre dans un nouvel onglet. |
| `sortable` | `Boolean` | `false` | Avec `multiple`, réordonne les fichiers avec des boutons ou par glisser-déposer. Le v-model suit cet ordre. |
| `readonly` | `Boolean` | `false` | Liste seule, sans zone de dépôt ni actions. Les noms de fichiers restent cliquables. |
| `disabled` | `Boolean` | `false` | Zone de dépôt et actions désactivées. Les noms de fichiers restent cliquables. |
| `locale` | `String` | `"fr"` | `"fr"` ou `"en"`. Toute autre valeur donne les textes français. |
| `messages` | `Object` | `{}` | Remplace des textes par clé, par exemple `{ browse: "choisissez" }`. Clés et emplacements `{0}`, `{1}` : voir `src/messages.js`. |

## Images

`image` et `crop` ne s'appliquent qu'aux fichiers JPEG, PNG et WebP. Les autres, dont les GIF et SVG, sont envoyés tels
quels.

`image` accepte `{ maxWidth, maxHeight, quality, format }` :

| Clé | Défaut | Description |
| --- | --- | --- |
| `maxWidth`, `maxHeight` | sans limite | L'image est réduite pour tenir dans ces dimensions, en gardant ses proportions. Elle n'est jamais agrandie. |
| `quality` | `0.8` | De 0 à 1, pour JPEG et WebP. |
| `format` | `"original"` | `"webp"`, `"jpeg"` ou `"original"`. |

- Quand le navigateur ne sait pas encoder le WebP (Safari par exemple), le JPEG le remplace, y compris pour une source
  WebP avec `"original"`. Un fond transparent devient blanc en JPEG.
- Si l'image n'est ni redimensionnée ni recadrée et que le résultat n'est pas plus léger, le fichier d'origine est
  conservé, avec son format et ses métadonnées.

Avec `crop`, annuler la fenêtre retire le fichier qui vient d'être ajouté. En mode `deferred`, ou sans `upload`, un
bouton de recadrage reste disponible jusqu'à l'envoi, et l'annulation conserve alors le fichier.

## Événements et méthodes exposées

`@error="({ code, file, message, error }) => ..."` :

| `code` | Cause |
| --- | --- |
| `type` | Type non accepté. |
| `size` | Fichier plus lourd que `max-size`. |
| `count` | Trop de fichiers ; sans `multiple`, plusieurs fichiers ajoutés à la fois. |
| `image` | Image illisible ou traitement en échec. |
| `upload` | La fonction `upload` a rejeté. |

`error` contient l'erreur d'origine, pour `image` et `upload` seulement.

Méthodes et propriétés accessibles par une ref sur le composant :

- `open()` : ouvre le sélecteur de fichiers. Sans effet avec `disabled` ou `readonly`.
- `add(files)` : ajoute une `FileList` ou un tableau de `File`, avec les mêmes contrôles. Sans effet avec `disabled` ou
  `readonly`.
- `upload()` : envoie les fichiers pas encore envoyés, y compris ceux en échec ou annulés, et se résout avec la valeur
  du v-model. La promesse est rejetée si un fichier n'est pas envoyé, y compris une image encore en préparation ou en
  recadrage.
- `clear()` : retire tous les fichiers et interrompt les envois en cours.
- `items` : les fichiers de la liste, avec `name`, `size`, `type`, `progress` et `status` (`cropping`, `processing`,
  `pending`, `uploading`, `done`, `error` ou `canceled`).

## Autres exports

- `processImage(file, options)` : applique le traitement d'image et renvoie une promesse de `File`. `options` reprend les
  clés de `image`, plus `crop: { x, y, width, height }` en pixels de l'image d'origine.
- `canEncode(type)` : `true` si le navigateur sait encoder ce type MIME depuis un canvas.
- `formatSize(bytes, locale = "fr")` : taille lisible en unités décimales (1 ko = 1000 octets).
- `messages` : les textes par défaut, par langue.

## Accessibilité

- Le bouton « parcourez » et les actions sur les fichiers sont utilisables au clavier. Les boutons d'action portent le
  nom du fichier dans leur libellé.
- Les fichiers ajoutés, supprimés, déplacés, envoyés, en échec ou refusés sont annoncés aux lecteurs d'écran.
- La fenêtre de recadrage est un `<dialog>` modal : Échap annule, les flèches déplacent la zone, Maj et les flèches la
  redimensionnent depuis le coin inférieur droit.

## Styles

Les styles sont minimaux et se surchargent de trois façons.

Variables SCSS, à définir à la place de l'import JavaScript de `style.scss` :

```scss
@use "@up2dev/hoist/style.scss" with (
  $accent: #0d9488
);
```

| Variable | Défaut |
| --- | --- |
| `$radius` | `4px` |
| `$gap` | `8px` |
| `$preview-size` | `48px` |
| `$accent` | `#2563eb` |
| `$error` | `#dc2626` |
| `$dark-accent` | `#60a5fa` |
| `$dark-error` | `#f87171` |

Variables CSS, définies sur `.hoist` et donc à surcharger sur le composant, pas sur `:root` ni sur un parent :
`--hoist-accent`, `--hoist-error`, `--hoist-border`, `--hoist-muted`, `--hoist-radius`, `--hoist-gap`,
`--hoist-preview-size`.

```css
.hoist {
  --hoist-accent: #0d9488;
}
```

Classes : `.hoist`, `.hoist__dropzone`, `.hoist-item`, `.hoist-crop` ; états `.hoist--dragover`, `.hoist--disabled`,
`.hoist--readonly`, `.hoist-item--dragging` et `.hoist-item--<status>`.

Thème sombre : ajouter la classe `hoist-dark` au composant ou à un ancêtre. Elle change les couleurs d'accent et
d'erreur ainsi que `color-scheme`. Ses sélecteurs comportent deux classes : pour surcharger ces deux couleurs en thème
sombre, utiliser un sélecteur au moins aussi spécifique.

## Limites

- Les contrôles se font uniquement dans le navigateur : le serveur doit valider de nouveau chaque fichier.
- Le découpage en morceaux et la reprise d'un envoi sont à la charge de la fonction `upload`.
- Avec `crop` et sans `multiple`, le fichier actuel est retiré dès qu'une nouvelle image est ajoutée, même si son
  recadrage est ensuite annulé.

## Licence

[MIT](LICENSE)
