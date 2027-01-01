# Daily Escape V2 — bilan du catalogue avancé

Lot reproductible : graine **20270101**, 6000 tirages de profils plus les motifs constructifs ; **5726 candidats**, **94 certifiés uniques avec stock indispensable**, puis **21 retenus** après sélection. Les dix références historiques sont exclues de ce nombre.

L’objectif de 100 n’est pas atteint. Les motifs actuels produisent encore trop de parcours impossibles, ambigus ou proches des références. Le lot conserve les filtres plutôt que de compléter avec des variantes de coordonnées. Les scores ne sont pas une validation du plaisir de jeu.

## Répartition

| Difficulté estimée | Niveaux |
| --- | ---: |
| Intermédiaire | 17 |
| Facile | 2 |
| Difficile | 2 |

| Famille retenue | Niveaux |
| --- | ---: |
| Appuis et portes | 1 |
| Franchissements | 6 |
| Téléportation | 2 |
| Mécanismes | 3 |
| Retours | 3 |
| Chaînes | 2 |
| Appuis combinés | 4 |

Circularité : 11 niveaux ; lasers : 2 ; téléportation : 2 ; supports mobiles avec chute d’un outil : 1.

Les constructions à doubles étages et les longues chaînes restent sous-représentées. Les tourelles historiques restent disponibles ; aucun nouveau motif de tourelle n’est développé pour remplir le catalogue. La concurrence entre plusieurs usages n’est mesurée qu’indirectement. Une famille explorée sans niveau retenu n’est pas comptée comme livrée.

## Rejets

| Motif | Candidats |
| --- | ---: |
| `invalid` | 54 |
| `multiple` | 995 |
| `impossible` | 4244 |
| `few-credible-alternatives` | 44 |
| `duplicate-causal-structure` | 18 |
| `unsafe-start` | 334 |
| `unused-circularity` | 11 |
| `unnecessary-stock` | 5 |

## Preuves et performances

Tous les retenus sont `unique`, avec chaque exemplaire nécessaire. Les retraits indépendants d’un exemplaire par type sont `impossible` après parcours complet. Les configurations de copies identiques sont équivalentes. Budget : 4 000 simulations par recherche ; toute interruption exclut le niveau.

Le lot a exploré **617,738 configurations**, inventaires réduits compris. Construction : **81 ms** ; résolution cumulée : **721.40 s** ; traitement total : **724.94 s**. Ces temps incluent une charge de développement variable ; ce ne sont pas des mesures iPhone.

Micro-mesure de simulation sans trace : 200 exécutions, médiane **1.964 ms**, p95 **4.284 ms**. Génération et solveur restent hors navigateur.

Les preuves privées sont dans `data/escape/v2/production-audit.json`. Le fichier public ne contient que terrain, inventaire, règles, famille et difficulté. Les alternatives échantillonnées n’affectent jamais l’exhaustivité de la certification. Les tests recalculent les preuves et les indicateurs du catalogue.

## Dix niveaux à tester sur iPhone, sans solutions

Comparer la compréhension des cartes circulaires, la diversité des plans envisagés, la lisibilité des conséquences différées et l’intérêt de recommencer. Noter essais, difficulté ressentie et placements jugés trop évidents.

| Niveau | Identifiant stable | Famille | Difficulté |
| --- | --- | --- | --- |
| Atelier 013 | `v2-20270101-4373` | Chaînes | Difficile |
| Atelier 012 | `v2-20270101-3438` | Retours | Difficile |
| Atelier 004 | `v2-20270101-136` | Téléportation | Intermédiaire |
| Atelier 010 | `v2-20270101-3316` | Téléportation | Intermédiaire |
| Atelier 005 | `v2-20270101-854` | Mécanismes | Intermédiaire |
| Atelier 011 | `v2-20270101-3423` | Franchissements | Facile |
| Atelier 001 | `v2-20270101-c155` | Appuis combinés | Intermédiaire |
| Atelier 002 | `v2-20270101-c368` | Appuis et portes | Intermédiaire |
| Atelier 003 | `v2-20270101-c630` | Franchissements | Facile |
| Atelier 006 | `v2-20270101-2635` | Appuis combinés | Intermédiaire |

## Limites à valider

- La majorité des inventaires restent petits ; les constructions à davantage de dépendances nécessitent une grammaire mieux ciblée et un solveur plus économe.
- Un seuil de parcours commun peut surévaluer une fausse piste. Une empreinte causale grossière peut aussi rejeter un bon niveau ; aucune garantie automatique de qualité humaine.
- Les difficultés sont estimées, sans promesse de deux à trois minutes. Le retour sur les dix niveaux proposés est prioritaire avant une extension du catalogue.
- Les anciens départs au laser et téléportations évidentes restent uniquement dans les références historiques demandées pour comparaison.
- Chromium et WebKit Linux sont testés ; Safari iOS réel, notamment les passages à la jonction et les objets qui y chevauchent les bords, reste à valider.
- Le quotidien V1 est conservé. Aucune bascule vers V2, aucun backend ni changement d’infrastructure.
