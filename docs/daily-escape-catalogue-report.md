# Catalogue Daily Escape v1 — bilan du lot

Lot reproductible : graines 1 à 1 800, objectif 100, budget de 30 000 simulations
par recherche. **76 niveaux acceptés**, avec preuve exhaustive de leur unique
configuration gagnante, copies identiques équivalentes et sous-inventaires inclus.
Les quatre niveaux historiques sont conservés séparément.

| Difficulté estimée | Niveaux |
| --- | ---: |
| Facile | 25 |
| Intermédiaire | 45 |
| Difficile | 6 |

## Rejets

| Motif | Candidats |
| --- | ---: |
| Témoin trivial (moins de deux objets ou un seul type) | 327 |
| Aucune solution après recherche complète | 885 |
| Budget atteint, unicité non démontrée | 49 |
| Plusieurs solutions | 380 |
| Disposition gagnante normalisée déjà retenue | 12 |
| Silhouette déjà retenue | 8 |
| Quota de difficulté atteint | 63 |

**1 724 rejets**, aucun niveau accepté sur une recherche interrompue. Le témoin
initial peut servir à réduire le stock ; seul l'audit final complet autorise
l'acceptation. Les motifs désignent le résultat final du traitement du candidat.

## Performance mesurée

- 5 983 739 simulations dans les appels au solveur, y compris les réaudits après
  réduction d'inventaire ; les quelques simulations de réduction ne sont pas incluses.
- 1 028 538 ms au total, soit environ **17 min 9 s**, dont 1 027 584 ms dans le solveur.
- Mesure sur l'environnement de développement pendant d'autres vérifications ;
  ce n'est pas un benchmark matériel isolé. Les durées varient avec la charge.
- Le téléphone ne génère et ne résout aucun catalogue : il charge les données
  précalculées et ne simule que le plan du joueur.

## Diversité et objectif de 100

76 signatures de terrain et 76 dispositions gagnantes normalisées distinctes.
Tailles : {9: 23, 10: 26, 8: 27} colonnes ; 15 niveaux comportent un plafond.
Objets nécessaires : 25 niveaux à 2 objets, 35 niveaux à 3 objets, 10 niveaux à 4 objets, 6 niveaux à 5 objets.

L'objectif de 100 n'a pas été atteint dans ce lot borné : les quotas de 25 faciles
et 45 intermédiaires sont remplis, mais seulement six difficiles passent tous les
filtres. 63 candidats supplémentaires ont été écartés par quota ; les accepter
pour atteindre le nombre demandé aurait accentué le déséquilibre. Les recherches
incomplètes n'ont pas été promues en niveaux « uniques ».

La génération de profils de plateformes produit surtout des énigmes de pont et de
saut ; les dépendances complexes de caisses sont plus rares. Le catalogue ne prétend
pas offrir 76 concepts indépendants : les combinaisons et les contraintes varient,
mais les trois mécaniques restent communes. Les six difficiles utilisent cinq
objets ; aucun défi généré à six objets n'a été retenu. Le niveau 4 historique à six
objets reste accessible et certifié. Élargir la grammaire de génération et le budget
sur les candidats complexes sera plus utile qu'allonger simplement cette liste.

Difficulté et plaisir restent à évaluer sur iPhone, avec un échantillon de chaque
catégorie. Les scores ne garantissent pas deux à trois minutes de résolution.
Les détails vérifiables sont dans `data/escape/catalogue-audit.json` ; solutions et
preuves restent hors du build navigateur. Voir le [guide](daily-escape-daily.md).
