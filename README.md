# Le Cabestan — Taverne des Caraïbes

Site vitrine one-page pour **Le Cabestan**, un restaurant immersif entre taverne de pirates et plage caribéenne.

> « Larguez les amarres, le voyage commence ici. »

## Aperçu

- **Intro cinématique** : un navire pirate traverse l'océan, rejoint le coin supérieur gauche et se transforme en logo (SVG animé, bouton « Passer l'introduction », respect de `prefers-reduced-motion`).
- **Direction artistique** : vert profond, terre cuite, sable chaud et or ambré ; typographies Cinzel, Lora et Pirata One ; textures bois, cordages et sable.
- **Contenu** : héros, univers, fait maison, carte filtrable (entrées / plats / desserts), galerie du restaurant, formulaire de réservation, pied de page.
- **Responsive** : mobile, tablette et desktop, navigation plein écran avec menu hamburger.
- **Accessibilité** : lien d'évitement, navigation clavier, libellés de formulaire, contrastes soignés, animations réduites.

## Structure

```
.
├── index.html          # Structure et contenu de la page
├── styles.css          # Direction artistique et responsive
├── script.js           # Intro, navigation, filtres, formulaire, révélations
└── assets/
    └── img/            # Visuels optimisés en WebP
```

## Lancer le site en local

Aucun build n'est nécessaire.

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

Ou simplement ouvrir `index.html` dans un navigateur.

Astuce : ajouter `?intro=0` à l'URL pour passer l'animation d'ouverture.

## Personnalisation

- **Couleurs et typographies** : variables CSS en tête de `styles.css` (`:root`).
- **Textes et plats** : directement dans `index.html`.
- **Réservation** : le formulaire est une démonstration front-end (validation + message de confirmation). Pour recevoir de vraies demandes, brancher un service comme Formspree, Netlify Forms ou une API maison.
- **Coordonnées** : l'adresse, le téléphone et les horaires sont des exemples à remplacer.

## Crédits photos

Photos de démonstration, à remplacer avant une mise en ligne commerciale.

**Unsplash** — licence [Unsplash](https://unsplash.com/license) :

- Plage au crépuscule, taverne, bar, terrasse, plage, vue aérienne, tablée, plats (poisson, porc, végétarien, desserts) — photos issues d'[Unsplash](https://unsplash.com/).

**Flickr** :

- « Accras morue, sauce chien et salade de choux piquante » par **muchoco** — [Flickr](https://www.flickr.com/photos/29512617@N08/3200152092), CC BY-NC-SA 2.0.
- « Fried Plantains with Cinnamon Apples » par **jeffreyw** — [Flickr](https://www.flickr.com/photos/7927684@N03/4580820053), CC BY 2.0.

## Licence

Projet pédagogique — contenus et visuels à adapter avant toute exploitation commerciale.
