# Effet doré brillant pour le niveau Excellent

## Objectif

Mettre visuellement en valeur le niveau de statistique « Excellent » avec un
effet doré brillant inspiré de Shiny Text de React Bits.

## Design

- Appliquer l’effet uniquement au texte du label « Excellent ».
- Utiliser un dégradé doré animé traversé par un reflet clair.
- Ajouter une lueur dorée légère sans modifier le fond de la ligne.
- Conserver les autres niveaux dans leur style actuel.
- Implémenter l’effet en CSS natif, sans dépendance supplémentaire.

## Accessibilité

- Le texte reste présent dans le DOM et conserve son sens sans l’animation.
- Avec `prefers-reduced-motion: reduce`, afficher le dégradé doré statiquement.
- Maintenir un contraste lisible sur le fond blanc de la liste.

## Validation

- Vérifier visuellement une statistique supérieure ou égale à 120.
- Vérifier qu’un niveau inférieur à 120 ne reçoit pas l’effet.
- Lancer le contrôle TypeScript et le build existants.
