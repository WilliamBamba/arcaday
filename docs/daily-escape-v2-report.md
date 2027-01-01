# Daily Escape V2 — bilan des références

Dix références sélectionnées, retravaillées et certifiées. Le catalogue quotidien
V1 reste figé. Cette sélection n'est pas présentée comme dix tirages aléatoires ni
comme dix concepts entièrement indépendants.

| N° | Niveau | Objets | Configurations exhaustives | Temps solveur (ms) |
| --- | --- | ---: | ---: | ---: |
| 1 | L’autre côté | 1 | 5 | 5 |
| 2 | À découvert | 2 | 24 | 48 |
| 3 | Retour au balcon | 2 | 43 | 87 |
| 4 | Rien n’est figé | 3 | 186 | 254 |
| 5 | Double service | 3 | 301 | 352 |
| 6 | Correspondance | 3 | 318 | 267 |
| 7 | La traversée | 4 | 1185 | 655 |
| 8 | Sens contraire | 3 | 105 | 125 |
| 9 | Sous surveillance | 4 | 1271 | 920 |
| 10 | Dernière liaison | 5 | 30629 | 8809 |

**10 uniques sur 10 références finales, aucun rejet dans
cette recertification ; 34,067 configurations, 11561 ms au
total.** Temps mesurés sur la machine de développement, sous charge variable.
Ils ne sont pas un benchmark isolé. Le dixième niveau concentre le coût.

Chaque preuve inclut tous les sous-inventaires ; aucune classe d'omission n'a de
victoire. Les tests résolvent de nouveau chaque niveau puis chaque inventaire réduit,
et comparent le résultat du solveur à la trace animée. Budget final 250 000 par
référence ; aucun résultat interrompu accepté. Les preuves exactes sont dans
`data/escape/v2/audit.json` ; elles ne sont pas distribuées au navigateur.

L'exploration initiale a écarté de nombreuses constructions ambiguës, impossibles
ou incomplètes ; elle a été itérative, avec plusieurs budgets et réécritures de
familles. **Aucun total global fiable de ces essais exploratoires n'est revendiqué.**
La commande d'exploration actuelle produit son propre bilan reproductible avec les
motifs de rejet. Les scènes courtes sont remontées verticalement pour retirer le ciel inutilisé ;
les dix preuves ont été recalculées après cette normalisation. Les sources finales,
leur graine et le décalage sont conservés dans
`data/escape/v2/references.json`.

## Diversité et limites de qualité

- 1–2 : introductions aux plaques et au franchissement ; volontairement courtes.
- 3 : départ et drapeau du même côté, retour vers un étage supérieur.
- 4 : poussée du bois, chute du trampoline, demi-tour et réutilisation.
- 5 : un bloc doit cumuler poids et support d'inverseur.
- 6 : chambre de départ et sortie fixe ; la téléportation laisse le franchissement à résoudre.
- 7 : métal protecteur et support, pont surélevé, deux sauts.
- 8 : départ vers la gauche, plaque distante et retour vers le drapeau proche du départ.
- 9 : approfondissement de la chaîne du 4 avec protection contre une tourelle.
- 10 : approfondissement du 7 avec téléportation depuis un autre étage, cinq objets.

Le métal/bois ne sont pas interchangeables, et le sens de départ n'est pas toujours
vers la droite. Les niveaux 4/9 et 7/10 sont des approfondissements assumés, pas des
structures indépendantes. Les heuristiques n'assurent pas deux à trois minutes de
réflexion ; les labels « avancé » attendent une validation humaine. La première
grammaire reste limitée et la sélection demande encore un travail de conception.

Le moteur permet une caisse poussée sur une plaque et les chutes/destructions qui
activent un mécanisme ; ces interactions sont testées séparément. Les dix références
ne représentent pas encore toutes les chaînes possibles. Pas de générateur massif,
de téléportation des caisses, ni de migration du quotidien à cette étape.

## Étape suivante

Les dix références ci-dessus sont conservées. Le retour iPhone valide notamment
le niveau 4 et l'amélioration de l'affichage, mais relève des placements trop
évidents avec certains lasers et téléporteurs. Elles servent désormais de
comparaison avec le [catalogue avancé et ses filtres](daily-escape-v2-generation.md).
Ne pas additionner les anciens niveaux au nouveau catalogue pour atteindre un
objectif de quantité.
