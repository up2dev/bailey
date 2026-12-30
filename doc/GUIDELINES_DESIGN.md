# GUIDELINES DESIGN

* _Created: 12/12/2023_
* _Last edit: 12/12/2023_


> Ce document précise les bonnes pratiques lors de l'export et de la transmission des assets graphiques (logos, icônes...), une fois les maquettes finalisées et avant le début de l'intégration CSS.
> 
> Ces directives ciblent les projets basés sur Bailey.


## Types d'assets graphiques

### Logos

Les logos du client doivent être déclinés a minima dans les trois versions suivantes pour assurer l'aspect responsive du site :

* Mobile - fichier `logo-mobile.svg`, hauteur par défaut de `26px` (dans une topbar de 48px)
* Tablette - fichier `logo-tablet.svg`, hauteur par défaut de `48px` (dans une topbar de 60px)
* Desktop - fichier `logo-desktop.svg`, hauteur libre, par défaut de `60px` (dans une sidebar de 260px de large, à adapter si besoin)

Ces valeurs de tailles sont indicatives, et peuvent être modulées pour chaque projet.  
D'autres variations de logos sont aussi possibles (monochrome, ou dédié aux emails par exemple).

Les fichiers SVG des logos doivent être rognés au maximum, l'espacement autour du visuel se faisant en CSS.


### Favicon

Les variantes de la favicon seront générées lors du build, à partir d'un unique fichier `favicon.svg`, de `256px x 256px`.

* La favicon doit rester lisible lorsque affichée au format 16x16px (onglet de navigateur).
* La favicon doit s'adapter à un theme clair ou sombre (navigateur, OS mobile...), et donc intégrer un aplat de couleur de fond si besoin.

> _Note : il est possible d'exploiter une favicon responsive (dont le contenu s'adapte à la taille de rendu), ou d'avoir deux [variantes pour les thèmes clair ou sombre](https://web.dev/articles/building/an-adaptive-favicon?hl=fr) si besoin._


### Icônes

Le système de spritesheet d'icônes du build à besoin d'images sources respectant les contraintes suivantes : 

* Nommage :
  * `icon-[NOM-DE-L'ICÔNE].svg` (le préfixe `icon-` est obligatoire).
  * Les noms d'icônes sont tous en anglais, par convention.
  * Le nom d'une icône correspond à l'action associée (ex: `icon-delete.svg`) plutôt qu'à son visuel (éviter `icon-trash.svg`)
* Format : SVG uniquement
* Taille : `24px x 24px` (des variantes de 12 à 40px sont générées automatiquement)
* Rognage : maximal, le tracé peut toucher les bords du `viewport` (sauf excentrage volontaire, ou autre besoin d'ajustement graphique)
* Aucune couleur de `fill` (pour que l'héritage CSS de la `currentColor` du parent fonctionne)
* Autant que faire se peut, caler les chemins sur une grille de pixels entiers (_"snap to grid"_)

Les icônes disponibles sont sur la page Icons du styleguide ; les fichiers SVG sont dans `src/assets/img/sprites`.

> _Note : Ces icônes sont actuellement issues de la version gratuite de [Font Awesome](https://fontawesome.com/search?o=r&m=free), mais il serait envisageable de migrer vers une autre banque d'icônes par défaut, à condition qu'elle soit disponible au format SVG (pas de fontes d'icônes par exemple), et que la totalité des icônes de base soit disponible._


## Formats des fichiers image

### SVG-first

Hors contenu photographique, on préfèrera toujours pour du dessin "au trait" le format vectoriel SVG.

A défaut, du PNG en résolution suffisante, à la compression (non-destructive) maximale.

Pour les photos, les "nouveaux" formats tels que `WebP` peuvent être utilisés, leur support étant désormais bien répandu.


### Formatage et optimisation des fichiers SVG

* Le contenu d'un SVG est composé a priori exclusivement de chemins (balise XML `<path>`), qui peuvent être groupés (balise `<g>`).
* Les différents éléments de l'image doivent être réunis dans un unique groupe global "racine" (qui peut avoir des sous-groupes).
* Toutes les formes de base (rectange, ellipse etc...) ainsi que les textes doivent être transformées en chemins.
* Les chemins ne doivent pas utiliser l'attribut `stroke`, mais uniquement du `fill` pour la couleur des aplats et des tracés (icônes exceptées, comme vu plus haut).
  * _Outil "Contour en chemin" sous Inkscape, par exemple._
* Pour des SVG complexes ou inutilement lourds, il est possible d'utiliser des outils d'optimisation tels que [SVGOMG](https://svgomg.net/), en s'asssurant de ne pas perdre trop d'informations (compression trop aggressive, contours déformés).


## Autres informations nécessaires

### Taille de texte

Bailey est optimisé pour des tailles de texte de base de `14px` ou de `16px` (corps de texte principal).
Cette valeur est à définir dès le début de l'intégation, car il est délicat de revenir dessus par la suite.

Disposer de l'échelle de `font-size` des titres H1 - H6 est également nécessaire, a fortiori en l'absence de styleguide Figma.


### Fontes

Il faudrait aussi fournir la liste exhaustives des polices utilisées sur les maquettes (à l'échelle du projet donc, pas juste sur une page donnée) :

* Famille(s) de police (idéalement issues de Google Fonts, pour un usage en CDN)
* Graisses et styles nécessaires (ex. : semibold, 300, italique)
* Ne pas hésiter à favoriser les fontes variables lorsque c'est possible, pour des raisons de performance et de poids des pages.

> _Figma semble pouvoir compiler ces informations, au prix de l'installation d'un plugin tel que [Font Fascia](https://www.figma.com/community/plugin/746097413727734148) (qu'on avait déjà testé)._


### Palettes de couleurs

Dans l'attente d'un système plus robuste, nous aurons besoin de la liste de toutes les nuances de couleurs utilisées, soit en les matérialisant physiquement dans Figma, soit via l'outil de palette intégré qui semble capable d'agréger toutes les couleurs.

Pour le nommage des couleurs de la palette, préférer si possible des rôles fonctionnels plutôt qu'une description des nuances (exemple : `color-primary` ou `surface-body` plutôt que `blue-light` ou `yellow-logo`).


### Layout général

* Sticky header / sidebar (desktop)
* Breakpoints