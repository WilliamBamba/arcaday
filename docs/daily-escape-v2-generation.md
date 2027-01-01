# Daily Escape V2 — génération avancée et entraînement

## Périmètre

Le nouveau catalogue est séparé des dix références historiques. L'entrée
`/escape-v2.html` propose **Catalogue V2** et **10 références historiques**,
un filtre de difficulté et une navigation libre. `?level=0` à `?level=9`
reste un accès aux anciennes références. Le quotidien V1 et ses 76 niveaux,
les quatre historiques V1 et Daily Impossible sont conservés sans changement.
Aucun quotidien V2 n'est activé.

La progression V2, les préparations, les 50 dernières annulations, les essais,
les actions, les réussites et la dernière sélection sont enregistrés localement.
Une simulation interrompue retrouve le plan préparé et conserve l'essai engagé.
Les plans sont validés à la lecture ; les sauvegardes incompatibles sont écartées.
Le refus du stockage laisse une session jouable, avec avertissement au chargement.
Pas de synchronisation entre appareils, compte, ni résultat partagé avec V1.

## Cartes circulaires

Une propriété `wrapX` relie les bords gauche et droit. Le personnage conserve
hauteur, direction, vitesse et état de mouvement, même en saut ou chute. Une
jonction sans appui conduit à une chute ; une sortie occupée provoque normalement
une collision. Il n'y a pas de connexion verticale.

Les caisses poussables franchissent aussi la limite et peuvent rester à cheval
pendant leur passage. Leurs volumes, appuis et contacts sont traités périodiquement.
Les charges restent derrière, conformément à la règle V2 existante : elles ne
suivent pas horizontalement leur support poussé. Les ponts et autres objets ne
sont jamais placés partiellement hors du terrain pendant la préparation.

Les lasers et projectiles ne tournent pas autour du monde : ils s'arrêtent aux
limites. Un personnage ou une caisse à cheval rencontre néanmoins les dangers
de chaque côté. Les pics et les portes conservent leurs volumes. Les indicateurs
↔ et les bordures discrètes rendent la connexion visible, sans destination suggérée.

Pour ces cartes seulement, l'abscisse rebouclée est normalisée à 10⁻⁹ case. La
simulation détecte des répétitions **exactes** de l'état complet utile, y compris
verrous, objets, vitesses verticales, téléporteurs utilisés, projectiles et phases
des tourelles. Une comparaison approximative n'est pas utilisée pour déclarer une
boucle. La borne historique de 1 800 pas demeure une règle d'échec du jeu. Tous les
niveaux terminent donc, sans prétendre décider l'absence de cycle dans une physique
non bornée. Animation et solveur utilisent exactement cette règle.

## Pourquoi « Rien n'est figé » fonctionne

La caisse y est un support **temporaire**, et son déplacement modifie la hauteur
future du trampoline. Le personnage prépare lui-même un second passage en poussant,
puis utilise l'inverseur. Une disposition utile après le demi-tour ne l'est pas
au début. L'intérêt vient de l'ordre des événements et de l'anticipation d'un état
futur, pas du nombre de cases ou d'objets.

La sélection mesure donc les supports mobiles, les outils qui retombent, les
changements de direction, les changements d'état des portes et les passages par
la jonction. Elle ne rejette pas une dépendance simplement parce que tenir les
positions de tous les autres objets fixes lui impose un emplacement : cela
rejetterait précisément certaines bonnes chaînes du niveau 4.

## Génération reproductible hors navigateur

`npm run escape:v2:generate` utilise `SEED=20270101`, `COUNT=6000` profils et
`BUDGET=4000` simulations par recherche, sauf surcharge explicite de l'environnement.
`COUNT` désigne des tirages de profils, **pas** un objectif de niveaux acceptés.
S'ajoutent les constructions spatiales de `families.ts` : retours sur balcon,
appuis/portes, supports mobiles, doubles étages, jonctions aériennes,
correspondances et franchissements/constructions. Les profils explorent des
hauteurs, fosses, départs, drapeaux et sens différents. Les inventaires expriment
une hypothèse d'interactions ; aucun emplacement n'est réservé aux solutions.

La construction actuelle est une grammaire de motifs suivie de recherche, pas une
reconstruction universelle à rebours d'une solution connue. Certains motifs ne
produisent aucun niveau retenu. Le bilan ne confond pas famille explorée et famille
livrée. La graine détermine les candidats et l'échantillonnage des alternatives ;
les durées dépendent de la machine. Les identifiants sont issus de la graine et
du candidat, indépendamment de son rang après sélection.

1. Rejeter les départs exposés au laser, aux pics ou à une ligne de tir non masquée,
   **sans objets préparés**. Une phase tardive de tourelle ne contourne pas ce filtre.
2. Résoudre toutes les préparations légales, sous-inventaires compris, en quotientant
   les copies identiques. Deux victoires rejettent le candidat ; budget atteint donne
   `incomplete`, jamais `unique` ou `impossible`.
3. Analyser la trace gagnante et un échantillon de configurations complètes perdantes.
4. Filtrer la qualité et les doublons, y compris avec les dix références historiques.
5. Résoudre indépendamment chaque inventaire réduit d'un exemplaire de chaque type.
   Tous doivent être `impossible` après recherche exhaustive.
6. Écrire le rapport privé et une projection publique limitée au niveau, à sa famille
   et à sa difficulté. Aucune solution, trace gagnante, empreinte causale ou recherche
   exhaustive n'est livrée au navigateur.

`escape:v2:certify` reste consacré aux dix références, sans les remplacer. Les
artefacts de recherche interrompue ne constituent pas le catalogue final.

## Indicateurs et seuils qualitatifs

- **Possibilités propres** : chaque objet a au moins deux placements légaux lorsqu'il
  est seul. Les possibilités conditionnelles, avec les autres positions gagnantes
  fixées, sont aussi comptées ; elles restent un diagnostic de dépendance.
- **Alternatives crédibles** : au moins deux préparations complètes perdantes parmi
  un réservoir déterministe de 24 au plus doivent parcourir au moins 40 % des cases
  visitées par le gagnant. Leurs raisons d'échec sont conservées. Ce seuil exclut les
  nombreux placements absurdes qui échouent immédiatement, mais une proximité de
  parcours n'est pas une preuve de stratégie humaine pertinente.
- **Téléportation** : une entrée sans choix légal propre ou une séquence commençant
  directement par la téléportation est exclue. Les sorties restent fixes et le noyau
  du téléporteur ne change pas. Il reste à évaluer sur iPhone si les choix perçus sont
  suffisamment ambigus ; aucun détecteur ne prouve cela.
- **Laser** : départ sûr obligatoire ; un métal conditionnellement forcé sans outil
  mobile dans la trace est écarté. Ce filtre conservateur peut rejeter de bons niveaux.
  Aucune temporisation de danger n'a été ajoutée pour rendre un départ acceptable.
- **Circularité utile** : au moins un franchissement effectif dans la trace gagnante.
- **Diversité** : empreinte de l'inventaire, séquence d'événements sans répétitions
  contiguës, dépendances de supports, nombre de hauteurs visitées plafonné à trois,
  changements de portes, circularité et présence de mécanismes. Les coordonnées
  absolues et le sens initial ne suffisent jamais à distinguer deux candidats.
  Maximum de 15 retenus par famille. Les empreintes historiques sont préchargées.

Limites : les cases communes peuvent surestimer une fausse piste et le réservoir
peut en manquer une bonne. La géométrie seule ne révèle pas la compréhension du
joueur. Les empreintes sont grossières : elles peuvent éliminer des énigmes
intéressantes, ou distinguer des variantes encore trop proches. Le générateur ne
prouve ni plaisir, ni durée de résolution, ni qualité absolue. La sélection exige
encore une validation humaine et un élargissement des constructions causales.

## Difficulté estimée

Trois catégories : facile, intermédiaire, difficile. Une chaîne poussée/chute
significative d'un outil, plusieurs demi-tours, plusieurs passages circulaires ou
plusieurs changements de mécanisme favorisent « difficile ». Retour, circularité
ou combinaison d'au moins trois objets favorisent « intermédiaire ». Les autres
introductions restent faciles. Ni la taille du terrain ni le coût du solveur ne
suffisent à classer un niveau. Les seuils restent heuristiques et doivent être
recalibrés à partir des essais sur appareil réel.

## Compatibilité future et limites

Le nouveau catalogue est statique, identifié et accompagné de preuves privées ;
il pourra servir à un calendrier V2 versionné. Aucun modulo V1, calendrier ou
résultat quotidien existant n'est changé. La bascule quotidienne exige une
validation humaine. Le stockage de cet entraînement n'est pas une API de calendrier.

Les dix références sont conservées pour comparaison, y compris les anciens niveaux
avec départ au laser ou téléportation évidente. Elles ne sont pas présentées comme
conformes aux nouveaux filtres. Les règles historiques, leurs solutions et leurs
certificats restent inchangés.

Pas de nouvelle mécanique hors circularité, pas de nouveaux sons, graphismes,
services, comptes ou application native. Les tests WebKit Linux ne remplacent pas
Safari sur iPhone réel. Voir le bilan du lot pour les mesures, limites de diversité
et niveaux à tester, sans solutions.
