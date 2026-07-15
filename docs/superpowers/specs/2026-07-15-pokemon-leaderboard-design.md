# Classement des Pokémon les plus consultés

## Objectif

Afficher sur la page d'accueil les cinq Pokémon dont les fiches ont été ouvertes le plus souvent depuis la mise en service du compteur.

## Règles produit

- Une ouverture est comptée uniquement après le chargement réussi d'une page `/pokemon/:slug`.
- Une navigation directe, une navigation interne et une actualisation comptent chacune comme une ouverture.
- Les chargements de comparaison et les requêtes d'autocomplétion ne sont pas comptés.
- Le classement est cumulé sans fenêtre temporelle.
- Il est trié par nombre d'ouvertures décroissant, puis par nom français croissant en cas d'égalité.
- Le classement contient au maximum cinq Pokémon.

## Architecture

Une table agrégée dédiée associe un Pokémon à son compteur d'ouvertures. Elle est séparée des données Pokémon afin de ne pas mélanger le cache métier et les statistiques d'usage.

L'API expose deux opérations publiques :

- enregistrer l'ouverture d'une fiche existante avec un incrément atomique ;
- lire le top cinq avec l'identité nécessaire à l'affichage.

La page de fiche déclenche l'enregistrement après avoir reçu des données valides. L'échec de cet enregistrement est silencieux et ne bloque jamais l'affichage de la fiche. L'accueil charge le classement indépendamment du moteur de recherche.

## Interface

Le classement apparaît sous le bloc principal de l'accueil dans une section dédiée. Chaque entrée affiche son rang, son image, son nom, ses types et le nombre d'ouvertures. L'entrée complète est un lien vers la fiche correspondante.

La section respecte le langage visuel existant : bordures noires épaisses, angles arrondis, ombres franches et couleurs du thème. Elle reste lisible sur mobile et navigable au clavier.

États prévus :

- chargement avec emplacements stables ;
- classement vide avec un message invitant à consulter une première fiche ;
- erreur non bloquante indiquant que le classement est momentanément indisponible.

## Données et erreurs

Le compteur utilise un entier non négatif et un incrément SQL atomique pour éviter les pertes lors d'ouvertures simultanées. Une contrainte unique garantit une seule ligne de statistiques par Pokémon.

Une indisponibilité de PostgreSQL ne doit empêcher ni l'ouverture d'une fiche ni l'utilisation de la recherche. Elle entraîne seulement la perte de l'incrément concerné et l'état indisponible du classement.

## Vérification

- Tests du service pour l'enregistrement, le tri, la limite, les égalités et l'indisponibilité de la base.
- Test du contrat de sortie du leaderboard.
- Vérification TypeScript et build de l'application.
- Vérification visuelle desktop et mobile de l'accueil.
- Vérification clavier des liens du classement.
