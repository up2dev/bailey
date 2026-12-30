# Vue.js Guidelines

_Source file: `GUIDELINES.md`_

## Généralités

- S'assurer que l'IDE prend bien en compte le fichier `.editorconfig` pour garantir une cohérence dans le formatage du code.
- Utiliser un IDE adapté comme Visual Studio Code avec le plugin Volar pour une meilleure prise en charge des fichiers `.vue`.

## Nommage

- **Variables** : Les variables doivent être nommées clairement et écrites en `camelCase`.
- **Sous-dossiers** : Les sous-dossiers doivent être écrits en `flat case`.
- **Composants** : Les composants doivent être écrits en `PascalCase`.
- **Attributs (HTML/Vue)** : Les attributs doivent être écrits en `kebab-case`.
- **Conventions de nommage spécifiques** :
  - **ID des téléports** : `teleport-name`
  - **Noms des slots** : `slot-name`
  - **Noms des fichiers SVG des icônes** : `icon-name.svg`
  - **Réponses des fetch** : Les réponses des fetch doivent contenir le nom des endpoints, par exemple `loginResponse`.

## Conventions

- **API de composition** : Utiliser l'API de pour une meilleure organisation du code et une réutilisabilité accrue.
- **Organisation des fichiers** : Classer les vues, les routes et les composants dans des sous-dossiers selon leur usage pour une meilleure structuration du projet.
- **Computed properties** : Favoriser l'utilisation des `computed properties` pour les calculs dérivés afin d'améliorer les performances et la lisibilité du code.
- **Slots et Teleport** : Favoriser l'utilisation des slots ou du composant `Teleport` pour une meilleure modularité et réutilisabilité des composants.

## Composants & Views

- **Ordre du code** : Les composants ou vues doivent toujours commencer par le code JavaScript, suivi du template, et enfin du SCSS.
- **Définition des éléments** :
  - **Imports** : Les imports de librairies doivent être placés en premier.
  - **Emits** : Définir les `emits` ensuite.
  - **Props** : Définir les `props` après les `emits`.
  - **Réactivité** : Définir la réactivité (`ref`, `watch`, `computed`) après les `props`.
  - **Lifecycle methods** : Définir les méthodes du cycle de vie après la réactivité.
  - **Autres méthodes** : Définir les autres méthodes en dernier.
- **Loaders** : Toujours penser à inclure un loader dans les vues pour améliorer l'expérience utilisateur pendant le chargement des données.

## Teleport

- **Utilisation des IDs** : Toujours utiliser des IDs pour définir les zones où téléporter des éléments.
- **Nommage des IDs** : Les IDs des téléports doivent être définis de la manière suivante : `teleport-name`.

## Bonnes Pratiques Supplémentaires

- **Utilisation de TypeScript** : Intégrer TypeScript pour bénéficier de la vérification de type et de l'autocomplétion, ce qui rend le code plus robuste et facile à maintenir.
- **Optimisation des performances** : Profiter des améliorations de performance de Vue 3 en suivant les meilleures pratiques, comme l'utilisation de la modularité pour ne charger que les modules nécessaires.
- **Frameworks UI** : Utiliser des frameworks UI comme Vuetify pour accélérer le développement et éviter de réinventer la roue.
- **Adoption progressive** : Intégrer Vue.js progressivement dans les projets existants pour tirer parti de ses fonctionnalités sans réécrire tout le code.

En suivant ces guidelines, vous assurerez une base de code cohérente, maintenable et performante pour vos projets Vue.js 3.