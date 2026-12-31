# CHANGELOG

## 0.2.4

### New features

* [Doc] README de Hoist, Sieve et Parley en français, guide de Sieve en français, changelog de Hoist
* [Doc] Logos de Hoist, Sieve et Parley

### Bug fixes

* [Doc] README et guides relus face au code : exemples complets, étapes manquantes, liens et valeurs par défaut corrigés
* [Config] `VITE_AGENT_URL` sur le port 8001 de Lumi, titre et domaine au nom de Bailey

## 0.2.3

### New features

* [Modales] Ouverture et fermeture avec `tools.openModal` et `tools.closeModal`
* [Tests] Vitest pour l'application, avec `make test` et dans la CI

### Bug fixes

* [Utilisateur] Modifier sa propre fiche met à jour l'en-tête et le profil, sans se reconnecter
* [Profil] Les permissions en mémoire ne sont plus perdues après une modification
* [Dépendances] Vue 3.5.48, Pinia 4.1, vue-router 5.7, vue-datepicker 14.1, floating-vue 5.4, unplugin-vue-i18n 11.3 et js-yaml 4.3.3
* [Dépendances] `fast-glob` déclaré : le plugin des icônes l'utilise sans le demander

## 0.2.2

### New features

* [Doc] Consignes de l'agent Lumi (`system_prompt`) dans le guide du chat IA

### Bug fixes

* [AIChatMessage] Libellés des outils et des sources affichés en entier

## 0.2.1

### New features

* [Logo] Logo de Bailey, favicon et icônes de l'application
* [Doc] Guides revus, en français et en anglais

### Bug fixes

* [List] Un filtre texte (`ILK`) actif affichait un tag par lettre
* [AIChat] `VITE_AGENT_SERVICE` remis à `stronghold`, le nom attendu par la configuration de Lumi

## 0.2.0

### New features

* [List] `hasPerPage`, `highlightSelection`, `v-model:selection`, `clear` dans `slot-header-actions`
* [PerPage], [ListTabs], [ProgressBar] Nouveaux composants
* [InputUpload] Envoi de fichiers basé sur Hoist (`packages/hoist`), remplace `InputFile`
* [DataImport] Import CSV et XLSX basé sur Sieve (`packages/sieve`)
* [AIChat] Chat IA réécrit sur Parley (`packages/parley`, agent Lumi) avec les composants du starter, jauge mise à jour après chaque réponse, conversation reprise au rechargement ([doc](doc/AICHAT.fr.md)). `VITE_AGENT_SERVICE` et `VITE_AGENT_PROFILE` remplacent `VITE_AGENT_CHAT` et `VITE_AGENT_AUTH`
* [fetch.helper] `signal` sur `get` et `post` pour annuler une requête
* [NotificationsMenu] Branché sur `auth/notification` : compteur des non lues, actualisé chaque minute, lecture à l'ouverture, suppression
* [Web Push] Notifications sur l'appareil et pastille sur l'icône, même application fermée ([README](README.fr.md#notifications-sur-les-appareils))
* [PWA] Icônes d'installation
* [Couleurs] Palettes `secondary` et `accent` complètes, en clair et en sombre
* [Breadcrumbs] `crumbs` : fil personnalisé
* [Tabs] `label` : nom d'un onglet sans texte
* [Select] Taille `sm`
* [Alert] Mode `inline`
* [dictionaries] Dictionnaires chargés depuis la route `app` de `structure.json`. `appStore.data.roles` devient `dictionariesStore.get('role')`
* [dictionaries] `getGlobalColors` : palette `global` avec les noms des couleurs traduits
* [DeleteModal] Événement `deleted`
* [tools.helper] `openModal`, `closeModal`, `switchModal`

### Bug fixes

* [AIChat] Réponses de l'agent nettoyées avant affichage (XSS), texte des erreurs affiché
* [DatePicker] Adapté à `@vuepic/vue-datepicker` 14 : le calendrier plantait à l'ouverture
* [Accessibilité] Contrastes conformes WCAG AA dans les deux thèmes, boutons à icône, `Select`, `Checkbox` et `Radio` annoncés par les lecteurs d'écran
* [Liens externes] L'icône suit la couleur du texte (noire sur les boutons foncés et en thème sombre)
* [Btn] Boutons désactivés visibles en thème sombre, survol de `important` lisible dans les deux thèmes
* [Styleguide] Retrait des boutons « See more », sans effet
* [Connexion] Un utilisateur sans droit de lecture sur les rôles peut se connecter
* [PWA] Nom et couleur du manifeste lus dans `.env`
* [Breadcrumbs] Fil vide quand il est affiché dans une page
* [Radio] `undefined` dans l'id des boutons sans `compkey`
* [Select, DatePicker] Choisir une valeur ne ferme plus le menu (`VDropdown`) qui les contient
* [Pagination] Page lue dans l'URL convertie en nombre (« Suivant » passait de 2 à 21)
* [List] La case d'en-tête ne tient compte que de la page affichée, la sélection est conservée d'une page à l'autre
* [list.helper] Retrait d'un filtre à valeur unique (case ISBOOL), fin du chargement après une erreur de l'API
* [fetch.helper] Coupure réseau signalée par une alerte (sans modale d'erreur), chargement global arrêté quand un appel échoue
* [form.helper] `populate` conserve `false` et `0`, tableau d'objets vidé (`null`) accepté
* [Tag] Un tag bouton ne soumet plus le formulaire
* [Alerts] La croix et le délai ferment la bonne alerte
* [Alert] Un texte long sans espace ne déborde plus
* [Select] Options affichées au-dessus des modales
* [i18n] Modale de suppression traduite

## 0.1.0

* Première version : starter Vue 3 branché sur Stronghold
* Double authentification de Rivet : activation, vérification et codes de secours
