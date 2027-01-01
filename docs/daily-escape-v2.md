# Daily Escape V2 — laboratoire jouable

> Le catalogue avancé, la circularité et la sauvegarde sont documentés dans
> [le guide de génération V2](daily-escape-v2-generation.md). Le périmètre et
> les limitations de session ci-dessous décrivent les dix références initiales.
> Les règles physiques non circulaires sont conservées.

## Périmètre et accès

`/escape-v2.html`, accessible depuis **Entraînement → Laboratoire V2**. Dix niveaux
certifiés, sélection libre, plans conservés pendant la session. Le quotidien V1,
son calendrier, son catalogue de 76 niveaux et les quatre historiques utilisent
leur moteur précédent, inchangé. Daily Impossible reste à `/`.

La V2 est expérimentale : pas de sauvegarde intersession V2, de quotidien V2 ni de
nouveau service. Le gameplay et l'ergonomie sur iPhone restent à valider. Les mots
« avancé » et « intermédiaire » sont des estimations, pas des durées mesurées.

## Contrat commun des objets

Grille invisible ; coordonnées `(col, row)` du coin inférieur gauche. Dimensions
ci-dessous en cases. L'inventaire contient des exemplaires ; les permutations de
copies identiques ne créent pas de solutions différentes.

| Objet | Volume / collision | Appuis et rôle | Pendant PLAY |
| --- | --- | --- | --- |
| Bois | 1 × 1, solide | Terrain, blocs ou pont ; porte tous les autres objets | Poussé horizontalement au contact, uniquement par un personnage au sol au même niveau ; tombe sans appui ; détruit par pics, laser ou projectile |
| Métal | 1 × 1, solide | Mêmes appuis et portance que le bois | Pas de poussée horizontale ; tombe sans appui ; résiste aux trois dangers ; arrête les rayons et absorbe les tirs |
| Pont | 2 cases, surface à `row`, épaisseur 0,12 dessous | Deux ancrages sur terrain ou blocs ; peut reposer à plat ; porte les objets | Tombe verticalement si les ancrages disparaissent ; se brise s'il rencontre un appui sans retrouver ses deux ancrages ; détruit par les dangers |
| Trampoline | 1 × 0,4 ; ne bloque pas la marche | Terrain, bloc ou pont ; ne porte rien | Saut fixe dans le sens courant ; retombe sans appui ; vulnérable aux dangers |
| Inverseur | 1 × 0,55 ; ne bloque pas la marche | Terrain, bloc ou pont ; ne porte rien | Inverse le sens lors du passage au centre, au sol ; retombe sans appui ; vulnérable |
| Entrée A | 1 × 0,8 ; ne bloque pas la marche | Terrain, bloc ou pont ; sortie A requise ; ne porte rien | Téléporte uniquement le personnage ; retombe sans appui ; vulnérable |

Le personnage mesure 0,42 × 0,7 case. Vitesse 1,8 case/s, gravité 13 cases/s²,
impulsion -8,2 cases/s, pas fixe 1/60 s. Une collision latérale avec un solide
immobile ou un plafond fait échouer le parcours. La poussée concerne une caisse à
la fois ; pas de train de caisses ni de transmission de poussée entre blocs.

Les charges **ne suivent pas horizontalement leur support poussé** : elles restent
à leur abscisse et retombent lorsqu'elles perdent leur appui. C'est notamment la
réaction en chaîne des niveaux 4 et 9. La gravité traite les objets du bas vers le
haut, puis de gauche à droite ; jamais selon leur identifiant d'inventaire.
Les objets glissent sans friction ni rotation ; un contact partiel peut arrêter
une chute sur un solide. Un bloc tombant sur le personnage est mortel.

### Préparation et sélection

Un placement doit être entier, dans le terrain, soutenu, sans superposition ni
occupation du départ. Le drapeau et la sortie peuvent être bloqués : ce sont des
choix perdants autorisés. Les portes restent des volumes réservés en préparation,
même si une plaque les ouvre. Les dangers n'interdisent pas un placement : ils
agissent au lancement.

Déplacer/ranger un support réévalue ses dépendants, transitivement. Seuls ceux qui
perdent leur appui retournent en réserve. L'ensemble constitue **une action et une
annulation** ; un placement refusé ne change rien. Aucun menu de sélection.

Le hit-test considère d'abord le rectangle correspondant à la silhouette visible
(et une bande de 0,24 case autour du pont), puis la distance au contour jusqu'à
6 pixels CSS. Une silhouette directement touchée prime sur toute tolérance d'un
voisin. Le pont prime sur la jonction exacte avec son appui. Pas de grande zone
44 px invisible recouvrant les objets voisins. La sélection est immédiatement
surlignée. Les deux gestes restent disponibles : toucher puis destination,
glissement continu avec seuil de 7 px et aimantement au relâchement. Retour refusé
160 ms, annulable par un nouveau geste ; réduction des animations respectée.

L'interface V2 compacte l'entête et les commandes, utilise `dvh` et les marges iOS,
et répartit jusqu'à six types sur deux rangées de trois. Aucun zoom ou défilement
de la page de jeu n'est nécessaire. L'aide seule peut défiler.

## Mécanismes, ordre et dangers

- **Plaque A / porte A** : un bois ou métal centré à moins de 0,16 case du centre
  de la plaque, à sa hauteur, maintient la porte ouverte. Le personnage seul ne
  l'active pas. Plusieurs portes peuvent partager une plaque. Une porte qui se
  referme sur le personnage provoque l'échec. Pas d'interrupteur mémorisant son état.
- **Pics** : volumes fixes mortels pour le personnage, destructeurs pour les
  objets sauf le métal. Un pont au-dessus ou un saut les évite.
- **Laser** : rayon horizontal permanent, arrêté par terrain, porte fermée ou
  métal. Le bois et les outils sont détruits, ils ne constituent pas un bouclier.
  Le rayon réellement bloqué est affiché dès la préparation.
- **Tourelle** : tirs à vitesse 3 cases/s, première émission `phase` puis toutes
  les `period` images. Le terrain indique les deux durées et une ligne pointillée
  d'anticipation. Le tir est absorbé par terrain, porte ou objet ; un objet autre
  que le métal est détruit. Aucun hasard, aucun réglage de timing par le joueur.
- **Inverseur** : déclenchement dans une fenêtre de ±0,055 case autour du centre,
  au sol ; verrouillé jusqu'à sortie de sa zone (0,65 case horizontalement ou
  0,15 verticalement). Il peut fonctionner au retour, sans oscillation immédiate.
- **Téléportation** : entrée manipulable, une sortie fixe A ; conserve le sens et
  la vitesse horizontale, annule la vitesse verticale, place les pieds exactement
  à la sortie puis applique les collisions normales. Chaque entrée est utilisable
  une seule fois par simulation. Les caisses ne se téléportent pas : profondeur
  déjà apportée par chute/poussée ; transport des blocs reporté pour limiter les cas.
- **Fin** : pieds au drapeau et personnage au sol ; sortie du terrain, collision,
  danger ou 1 800 images (30 secondes) = échec. La borne s'applique également aux
  boucles ; ce n'est pas une preuve d'absence de cycle dans le graphe physique.

Ordre d'un pas : gravité des objets → plaques/portes → lasers et destruction →
projectiles → déclencheurs → poussée et mouvement du personnage → collisions et
victoire. Les modifications d'un appui ou d'une plaque prennent effet au prochain
pas d'évaluation correspondant, au plus tard 1/60 s après l'événement. Cet ordre est
identique dans le jeu et le solveur ; aucune horloge réelle dans le noyau.

## Plusieurs usages, plusieurs franchissements

| Contrainte | Possibilités générales |
| --- | --- |
| Fosse / pics | Pont ; saut ; parcours alternatif ou téléportation |
| Mur / différence de hauteur | Trampoline ; support surélevé ; autre étage / téléportation |
| Porte | Poids sur plaque ; passage par-dessus ou autre itinéraire |
| Laser / tourelle | Métal protecteur ; trajectoire hors du danger (hauteur, détour, téléportation) |
| Passage encombré | Pousser le bois ; passer au-dessus / contourner ; modifier les appuis |

Le métal peut être bouclier, poids et support ; le bois support, poids et élément
mobile d'une chaîne ; le pont franchit, surélève et porte ; le trampoline gagne
hauteur/distance et évite les dangers ; l'inverseur sert au retour, au changement
d'étage ou à la poussée opposée ; l'entrée relie un étage, contourne un danger ou
réorganise l'ordre des interactions. Ces possibilités générales ne signifient pas
que chaque niveau offre plusieurs solutions : les contraintes locales n'en gardent
qu'une. Les niveaux 5 et 7 mettent notamment des fonctions en concurrence sur un
même bloc. Toutes les combinaisons possibles ne sont pas représentées dans ces dix
références ; en particulier aucune référence ne demande encore une poussée sur une
plaque, bien que cette activation soit prise en charge par le moteur.

## Solveur, génération et preuve

`npm run escape:v2:certify` relit les dix références de développement, les résout
entièrement, puis écrit `data/escape/v2/audit.json` et une projection publique dans
`src/escape/v2/catalogue.json`. Aucun témoin ou solveur dans le bundle.

Recherche dédupliquée par positions/types ; tous les sous-inventaires sont simulés.
Les supports sont assemblés avant les outils non porteurs. Les appuis sont
acycliques ; toutes les préparations stables légales sont atteignables par cet
ordre. Les hauteurs sans surface sont écartées exactement, sans exclure des choix
physiquement plausibles parce qu'ils semblent perdants. Le solveur utilise
`outcome`, qui appelle le **même noyau** que la trace animée.

Deux victoires distinctes = rejet. Budget épuisé = `incomplete`, jamais unique.
Chaque classe d'omission d'un exemplaire identique comptabilise ses configurations
et victoires ; l'absence de victoire n'est une preuve qu'après parcours exhaustif.
Les tests relancent aussi séparément la résolution de chaque inventaire réduit,
en autorisant tous ses placements, et exigent `impossible`.

`npm run escape:v2:explore` explore des familles de terrains et mécanismes avec une
graine reproductible (`SEED`, `FAMILY`, `BUDGET`). L'exploration écrit un audit de
développement et ne remplace jamais le catalogue jouable. Cette première grammaire
reste un outil de recherche : les références sont sélectionnées et retravaillées,
puis recertifiées. Elle n'est pas un générateur universel d'énigmes intéressantes.
La construction autour d'une chaîne souhaitée réduit les candidats ; elle ne
remplace jamais la preuve globale. Pas d'heuristique de « pertinence » qui supprimerait
des placements du domaine certifié.

Le coût augmente fortement avec le stock et les étages : un catalogue massif V2
n'est pas livré. Les métriques enregistrent objets, configurations perdantes,
événements et durée de trace. Elles n'évaluent pas correctement la concurrence des
usages, la découverte humaine, la qualité des fausses pistes ou le plaisir. Les
introductions sont volontairement simples ; la richesse et la difficulté des
références avancées doivent être confirmées sur appareil réel.

## Validation et limites

Tests : chaque mécanisme, gravité/destruction/plaques, boucle, identités permutables,
placements et dépendants, dix certificats et inventaires réduits, parité trace/résultat,
génération reproductible ; victoires par les deux gestes, sélection pont/bloc/outil,
annulation en cascade, refus, glissement sous la taille d'une case, petits portraits,
accès depuis V1 et suites V1/Impossible existantes. Chromium et WebKit Linux ne
remplacent pas Safari iOS réel. Résultats finaux et SHA dans la PR et la livraison.

À tester sur iPhone : précision des jonctions, rangement/annulation, lisibilité des
plaques et des tirs, compréhension des charges qui retombent, difficulté et intérêt
du retour après poussée. Le clavier complet et les fonctions d'accessibilité d'un
jeu final ne sont pas couverts par cette expérimentation tactile.

Restent hors périmètre : rampes, plaques de protection, propulseurs, miroirs,
bascules, ascenseurs, plateformes mobiles, 3D, comptes, classements, monétisation,
social, direction artistique définitive, téléportation des caisses et quotidien V2.
