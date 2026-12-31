# Guide d'utilisation

[English](GUIDE.md) | Français

- [Plusieurs tables, champs fournis par une API](#plusieurs-tables-champs-fournis-par-une-api)
- [Envoi des lignes](#envoi-des-lignes)
- [Valeurs et validation](#valeurs-et-validation)
- [Intégrer Sieve dans votre application](#intégrer-sieve-dans-votre-application)
- [Styles et thème sombre](#styles-et-thème-sombre)
- [Textes](#textes)
- [Aide pour les utilisateurs](#aide-pour-les-utilisateurs)

## Plusieurs tables, champs fournis par une API

Sieve ne connaît pas vos tables. Il faut lui fournir celles dans lesquelles l'utilisateur connecté peut importer, et une
fonction qui renvoie les champs de la table choisie :

```vue
<script setup>
import { ref } from "vue"
import { Sieve } from "@up2dev/sieve"
import "@up2dev/sieve/style.scss"
// Votre utilitaire HTTP : renvoie les données de la réponse, rejette en cas d'erreur réseau ou HTTP
import { api } from "./api.js"

// Vide tant que l'utilisateur n'est pas connecté : aucun import possible
const targets = ref([])
api.get("/tables").then((tables) => (targets.value = tables)) // [{ key: "customers", label: "Clients" }]

const loadFields = (target, { signal }) => api.get(`/tables/${target}/fields`, { signal })
const submit = (rows, { signal, target }) => api.post(`/tables/${target}/import`, rows, { signal })
</script>

<template>
  <Sieve :targets="targets" :fields="loadFields" :submit="submit" locale="fr" />
</template>
```

`fields` est appelée une fois le fichier lu et la table choisie, jamais avant. Le résultat est conservé tant qu'une autre
table n'est pas choisie. Si l'appel échoue, par exemple parce que la session a expiré, l'erreur est affichée avec un
bouton « Réessayer ».

La table peut être fixée à l'avance avec `target="customers"`, ou suivie avec `v-model:target`.

Si votre API décrit ses champs dans un autre format, il faut les convertir dans la fonction :

```js
const TYPES = { integer: "number", number: "number", boolean: "boolean" }

// JSON Schema
async function loadFields(target) {
  const { properties, required = [] } = await api.get(`/schemas/${target}`)
  return Object.entries(properties)
    .filter(([, property]) => !property.readOnly)
    .map(([key, property]) => ({
      key,
      label: property.title ?? key,
      required: required.includes(key),
      type: property.enum ? "list" : property.format === "date" ? "date" : (TYPES[property.type] ?? "text"),
      options: property.enum,
    }))
}
```

## Envoi des lignes

`submit` est appelée pour chaque lot, l'un après l'autre, avec les lignes converties :

```js
[{ name: "Dupont SARL", since: "2025-04-03", amount: 1234.5, active: true, email: null }]
```

- Les cellules vides valent `null`. Les champs sans colonne associée sont absents.
- Les lignes en erreur ne sont jamais envoyées. Le bouton indique combien sont ignorées, et le rapport les liste.
- Renvoyer `[{ index, message }]` pour les lignes refusées par le serveur, `index` étant la position dans le lot. Ne rien
  renvoyer si toutes sont acceptées. Toute autre valeur non vide, un objet par exemple, suspend l'import.
- Si `submit` lève une erreur, l'import est suspendu : l'utilisateur peut réessayer le même lot ou arrêter. Un lot ayant
  pu être reçu avant l'échec, le point d'entrée de l'API doit supporter un second appel, par exemple avec une clé unique.
- La promesse doit toujours se terminer, pannes réseau comprises : Sieve l'attend. Vérifier que l'utilitaire HTTP rejette
  les erreurs réseau et HTTP, sinon un lot perdu bloquerait l'import ou serait compté comme importé.
- En cas d'annulation, `signal` est interrompu et aucun autre lot n'est envoyé. Le passer à `fetch` pour couper le lot en
  cours : si `submit` lève alors une erreur, le lot est compté comme non confirmé. Si `submit` répond malgré tout, le lot
  est compté comme envoyé. Les lots déjà envoyés ne sont pas annulés.
- Retirer le composant de la page interrompt aussi `signal`, et `done` n'est pas émis.

Les données doivent toujours être validées aussi sur le serveur.

## Valeurs et validation

| Type | Valeurs acceptées | Valeur envoyée |
| --- | --- | --- |
| `text` | tout | texte sans espaces aux extrémités |
| `number` | `1234.56`, `1 234,56 €`, `1.234,56`, `$1,234.56`, `1'234.50`, `1.2E+05` | nombre |
| `date` | `03/04/2025`, `3.4.25`, `3-4-2025`, `3 4 2025`, `2025-04-03`, dates de tableur | `"2025-04-03"` |
| `email` | `nom@domaine.tld` | texte |
| `boolean` | yes, no, y, n, oui, non, o, true, false, vrai, faux, 1, 0, x (vaut oui) | `true` ou `false` |
| `list` | un libellé ou une valeur ; casse, accents et ponctuation ignorés | la valeur de l'option |

- Nombres : les symboles monétaires acceptés sont `€`, `$` et `£`. Les pourcentages, les nombres négatifs entre
  parenthèses et les codes de devise comme `CHF` sont refusés.
- `1,234` est ambigu : il vaut 1,234 avec `locale="fr"` et 1234 avec `locale="en"`. `1.234` est lu 1,234 dans les deux
  cas. Définir `decimal` sur le champ si cela ne correspond pas aux fichiers : avec `decimal: ","`, `1.234` vaut 1234.
- Dates : 03/04/2025 est lu 3 avril, sauf si le champ a `order: "mdy"`. L'heure est ignorée. Les années sur deux chiffres
  de 00 à 29 donnent 2000 à 2029, les autres 1930 à 1999. Les noms de mois ne sont pas acceptés.
- Les erreurs de formule comme `#N/A` ou `#REF!` sont invalides pour tous les types.
- Dans un champ `text`, un nombre XLSX est envoyé avec un point décimal (`"12.5"`), quelle que soit la langue.

`validate` reçoit la valeur convertie et la ligne convertie entière. Elle renvoie `true` ou un message d'erreur (`false`
affiche « Valeur invalide »). Elle doit être synchrone et ne pas lever d'erreur. Elle n'est pas appelée sur les cellules
vides ou invalides :

```js
{ key: "end", label: "Fin", type: "date", validate: (value, row) => !row.start || value >= row.start || "Avant le début" }
```

## Intégrer Sieve dans votre application

Un composant d'enveloppe fixe la langue et les couleurs une fois pour toutes. Les autres props et événements sont
transmis. Cet exemple suppose vue-i18n, qui fournit `$i18n` :

```vue
<script setup>
import { Sieve } from "@up2dev/sieve"
import "@up2dev/sieve/style.scss"
</script>

<template>
  <Sieve class="data-import" :locale="$i18n.locale" />
</template>

<style>
.data-import {
  --sieve-accent: var(--color-primary);
}
</style>
```

Dans Bailey, ce composant existe déjà : `src/components/form/DataImport.vue`.

## Styles et thème sombre

| Variable CSS | Variable SCSS | Clair | Sombre (variable `$dark-`) |
| --- | --- | --- | --- |
| `--sieve-accent` | `$accent` | `#1d4ed8` | `#93c5fd` |
| `--sieve-accent-text` | `$accent-text` | `#fff` | `#111827` |
| `--sieve-background` | `$background` | `#fff` | `#111827` |
| `--sieve-surface` | `$surface` | `#f3f4f6` | `#1f2937` |
| `--sieve-border` | `$border` | `#8b929e` | `#7b8494` |
| `--sieve-muted` | `$muted` | `#4b5563` | `#b6bdc9` |
| `--sieve-error` | `$error` | `#b91c1c` | `#fca5a5` |
| `--sieve-error-background` | `$error-background` | `#fee2e2` | `#521b1b` |
| `--sieve-radius` | `$radius` | `4px` | identique |
| `--sieve-rows-height` (hauteur maximale du tableau de vérification) | `$rows-height` | `28em` | identique |

Pour changer les variables SCSS, charger la feuille de style depuis un fichier SCSS global, à la place de l'import
JavaScript :

```scss
@use "@up2dev/sieve/style.scss" with (
  $accent: #0f766e,
  $dark-accent: #5eead4
);
```

Le thème sombre s'applique avec la classe `sieve-dark` sur le composant ou un ancêtre, par exemple `html`. Une variable
CSS définie sur le composant lui-même, comme dans l'exemple précédent, s'applique aux deux thèmes. Bailey n'utilise pas
`sieve-dark` : `DataImport` relie les variables aux couleurs du thème de l'application.

## Textes

Tout texte de `src/messages.js` peut être remplacé, groupe par groupe (`title` est un texte seul). `{0}` et `{1}` sont
remplacés par des valeurs :

```vue
<Sieve :messages="{ mapping: { target: 'Table' }, review: { rows: '{0} lignes' } }" />
```

Les textes `boolean` (`Oui`, `Non`) sont aussi relus quand ils sont choisis dans le tableau de vérification : ne les
remplacer que par des mots acceptés par le type `boolean`.

## Aide pour les utilisateurs

Les noms entre guillemets sont ceux des textes français.

1. **Fichier** : déposer un fichier CSV ou XLSX, utiliser « Choisir un fichier », ou copier des cellules dans le tableur
   et appuyer sur Ctrl+V.
2. **Colonnes** : si elles sont demandées, choisir la table (« Importer dans ») et la feuille (« Feuille »). Vérifier la
   « Ligne d'en-tête », ou choisir « Aucune » si le fichier n'a pas d'en-têtes. Pour chaque colonne, choisir son
   « Champ », ou « Ignorer ». Les champs marqués `*` sont obligatoires. Utiliser ensuite « Vérifier les données ».
   « Changer de fichier » revient à la première étape.
3. **Vérification** : les cellules en rouge sont en erreur ; sélectionner une cellule pour lire l'erreur sous le tableau.
   Saisir ou choisir la bonne valeur. Entrée et les flèches haut et bas changent de ligne dans les cellules de saisie.
   « Afficher seulement les lignes en erreur » filtre le tableau, et le bouton × supprime une ligne. « Modifier les
   colonnes » revient en arrière en gardant les corrections ; changer de fichier ou de feuille les perd. Utiliser ensuite
   « Importer » : le bouton indique combien de lignes sont envoyées et combien sont ignorées.
4. **Import** : garder la page ouverte jusqu'à l'affichage de « Import terminé » ou « Import interrompu ».
   « Annuler l'import » arrête l'envoi ; les lignes déjà importées le restent. Si « L'envoi est suspendu » apparaît,
   utiliser « Réessayer ce lot » ou « Arrêter l'import ». Le rapport liste les lignes refusées et les lignes ignorées car
   en erreur, avec leur numéro dans le fichier (200 au plus par liste). Les lignes non envoyées ou non confirmées sont
   seulement comptées. « Nouvel import » recommence.
