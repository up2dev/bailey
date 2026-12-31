<img src="assets/logo.svg" alt="Sieve" width="64">

# Sieve

[English](README.md) | Français

Assistant d'import de données pour Vue 3 : l'écran « Importer vos clients depuis Excel ». Fichier CSV, XLSX ou cellules
collées, association des colonnes, validation, corrections dans le tableau, puis envoi par lots avec votre fonction.

Ce README résume l'API. Le [guide d'utilisation](GUIDE.fr.md) détaille chaque cas avec des exemples de code.

## Fonctionnalités

- CSV : séparateur (`;`, tabulation, `,` ou `|`) et encodage (UTF-8, UTF-16 avec BOM, sinon Windows-1252) détectés,
  guillemets et retours à la ligne dans les cellules.
- XLSX : choix parmi les feuilles visibles ; lecture des dates, heures, nombres, booléens et zéros de tête (format
  `00000`).
- Cellules collées depuis un tableur avec Ctrl+V.
- Ligne d'en-tête détectée parmi les 20 premières lignes, et modifiable.
- Une ou plusieurs tables de destination ; leurs champs peuvent être demandés à votre API une fois la table choisie.
- Colonnes associées automatiquement aux champs (libellé, clé ou synonymes ; casse, accents et ponctuation ignorés).
- Types : texte, nombre, date, e-mail, booléen, liste ; validation personnalisée par une fonction.
- Tableau de vérification : erreurs par cellule, corrections directes, filtre des erreurs, suppression de lignes. Seules
  les lignes proches de la zone visible sont affichées.
- Envoi par lots avec votre fonction : progression, annulation, nouvel essai et rapport final.
- Les fichiers sont lus dans le navigateur : Sieve n'envoie rien, seule votre fonction `submit` le fait.
- Navigation au clavier, libellés pour lecteurs d'écran, textes en français et en anglais, thème sombre.
- Aucune dépendance d'exécution autre que Vue.

## Installation

Le paquet n'est pas encore sur npm. Il est déjà installé dans Bailey. Pour un autre projet, copier le dossier
`packages/sieve` dans ce projet, puis lancer :

```bash
npm install ./packages/sieve
```

Le paquet est livré sous forme de sources (composants `.vue`, styles `.scss`) : le projet doit les compiler, par exemple
avec Vite, `@vitejs/plugin-vue` et `sass`. Vue 3.5 ou supérieur est nécessaire.

Navigateurs : Chrome et Edge 103, Firefox 114, Safari 16.4 ou supérieur (`DecompressionStream`, workers de type module).

## Utilisation

```vue
<script setup>
import { Sieve } from "@up2dev/sieve"
import "@up2dev/sieve/style.scss"

const fields = [
  { key: "name", label: "Nom", required: true, synonyms: ["société"] },
  { key: "email", label: "E-mail", type: "email" },
  { key: "since", label: "Client depuis", type: "date" },
]

// Envoie un lot et renvoie les lignes refusées
async function submit(rows, { signal }) {
  const response = await fetch("/api/customers/import", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(rows),
    signal,
  })
  if (!response.ok) throw new Error(response.statusText)
  return (await response.json()).rejected // [{ index: 3, message: "E-mail déjà utilisé" }]
}
</script>

<template>
  <Sieve :fields="fields" :submit="submit" locale="fr" @done="(report) => console.log(report)" />
</template>
```

### Props

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `fields` | `Array` ou `Function` | obligatoire | Champs attendus, ou `(target, { signal }) => fields`, qui peut renvoyer une promesse |
| `submit` | `Function` | obligatoire | `(rows, { signal, target }) => Promise<[{ index, message }]>` : envoie un lot, renvoie ses lignes refusées (ou rien) |
| `targets` | `Array` | `null` | Tables de destination `[{ key, label }]` ; `null` pour une destination unique, `[]` tant qu'elles sont inconnues |
| `v-model:target` | `String`, `Number` | `undefined` | Clé de la table choisie (facultatif) |
| `batch-size` | `Number` | `500` | Nombre de lignes par appel à `submit`, supérieur à 0 |
| `locale` | `String` | `"fr"` | Exactement `"fr"` ou `"en"` : textes et séparateur décimal des nombres |
| `messages` | `Object` | `{}` | Textes à remplacer, par exemple `{ source: { browse: "Sélectionner un fichier" } }` (voir `src/messages.js`) |

### Champs

| Clé | Description |
| --- | --- |
| `key` | Clé dans les lignes envoyées |
| `label` | Nom affiché, utilisé aussi pour associer les colonnes |
| `required` | La colonne doit être associée et la cellule remplie |
| `type` | `text` (défaut), `number`, `date`, `email`, `boolean`, `list` |
| `options` | Valeurs d'une liste (`list`) : `["A", "B"]` ou `[{ value, label }]` |
| `synonyms` | Autres noms de colonne à reconnaître |
| `decimal` | Séparateur décimal d'un `number`, `","` ou `"."` (défaut : `","` avec `locale="fr"`, `"."` sinon) |
| `order` | `"dmy"` (défaut) ou `"mdy"`, pour les dates comme 03/04/2025 |
| `validate` | `(value, row) => true` ou un message d'erreur ; synchrone |

### Événements

| Événement | Contenu |
| --- | --- |
| `update:target` | Clé de la table choisie par l'utilisateur (`v-model:target`) |
| `done` | `{ target, imported, rejected, ignored, unsent }`, quand l'import se termine, est annulé ou arrêté |

`imported` et `unsent` sont des nombres. `rejected` vaut `[{ number, message, values }]`, `ignored` (lignes restées en
erreur) vaut `[{ number, message }]`. `number` est le numéro de ligne dans le tableur. `target` vaut `undefined` si
aucune table n'a été indiquée.

Le paquet exporte `Sieve`, `messages` (tous les textes) et la feuille de style `@up2dev/sieve/style.scss`.

## Limites

- Les fichiers `.xls`, `.xlsb`, `.ods` et protégés par mot de passe ne sont pas pris en charge.
- Les formats de nombre XLSX ne sont pas appliqués, sauf dates, heures, durées et zéros de tête : `12%` est lu `0.12`,
  et les symboles monétaires ne sont pas conservés. Un téléphone stocké comme nombre a déjà perdu son premier zéro.
- Pour les formules, la valeur enregistrée dans le fichier par le tableur est lue. Sans valeur enregistrée, la cellule
  est vide.
- Le fichier entier est chargé en mémoire ; Sieve ne limite ni sa taille ni le nombre de lignes.
- Dans les listes et les noms de colonne, la ponctuation est ignorée : deux options comme `A+` et `A-` ne peuvent pas
  être distinguées.

## Licence

[MIT](LICENSE)
