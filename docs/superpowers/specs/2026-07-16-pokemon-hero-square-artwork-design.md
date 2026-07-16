# Illustration carrée alignée sur le contenu du héros

## Objectif

Conserver un cadre d’illustration carré tout en alignant sa hauteur sur celle du
contenu de droite dans le héros Pokémon sur desktop.

## Comportement

- Sur mobile, le cadre reste carré et utilise la largeur disponible, dans la
  limite de son maximum actuel.
- Sur desktop, la hauteur naturelle du contenu de droite détermine la taille du
  carré de gauche.
- La colonne gauche peut s’élargir pour préserver le ratio `1 / 1`.
- L’image reste centrée avec `object-contain` et ne doit jamais être déformée
  ou rognée.
- Le changement reste limité au composant `PokemonHero`.

## Validation

- Vérifier une fiche au nom long comme Méga-Dracaufeu X sur desktop.
- Vérifier que le cadre est carré et aussi haut que le contenu de droite.
- Vérifier que le cadre reste carré et contenu dans la largeur sur mobile.
- Lancer le contrôle TypeScript et le build existants.
