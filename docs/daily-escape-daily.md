# Daily Escape — catalogue et rendez-vous quotidien

Cette étape prolonge le prototype validé sur iPhone. Les quatre niveaux historiques,
les gestes et les règles de placement restent disponibles ; aucun nouvel objet,
backend, compte, classement ou changement d'infrastructure.

Le [bilan du lot v1](daily-escape-catalogue-report.md) détaille les 76 niveaux
retenus sur 1 800 candidats, les rejets et les performances mesurées.

## Jouer

`/escape.html` ouvre le défi quotidien. La date UTC et le numéro sont affichés.
Entraînement ouvre le choix de difficulté et de niveau, avec un tirage aléatoire
parmi les niveaux filtrés. « Niveaux tests » retrouve les quatre prototypes ;
`?mode=history` les ouvre directement. Le bouton MODES reste disponible depuis ces
niveaux. Aucune destination ni solution n'est affichée.

La progression quotidienne est enregistrée dans `localStorage`, par version de
format, date et identifiant de niveau. Plan, 50 derniers états d'annulation,
essais, actions, temps actif et victoire survivent au rechargement. Une simulation
interrompue laisse son plan et son essai compté ; il faut relancer PLAY. Une victoire
fige le résultat quotidien. L'entraînement est libre et conservé en mémoire pendant
la session seulement ; il ne touche pas aux résultats quotidiens.

Le temps compte la réflexion et les simulations tant que la page est visible,
y compris les dialogues. Il s'arrête hors de la page, en entraînement et après la
victoire. Sauvegarde à chaque action, chaque seconde et lors des événements de
sortie ; une fermeture brutale peut perdre jusqu'à une seconde. Pas de temps de
résolution serveur ni de mesure anti-triche. Le navigateur doit permettre le
stockage ; sinon un message apparaît et la partie reste jouable. Effacer les
données Safari efface aussi les résultats. Pas de synchronisation entre appareils. Utiliser un seul onglet de jeu actif :
les écritures simultanées de plusieurs onglets ne sont pas arbitrées.

## Calendrier UTC et stabilité

Le défi 1 correspond au **24 décembre 2026 UTC**. L'index est le nombre entier de
jours depuis cette date, modulo la taille du catalogue v1. Tous les joueurs avec
le même catalogue et une horloge correcte ont le même niveau. Une page ouverte
vérifie la date chaque seconde et à son retour au premier plan. À minuit UTC, même
une simulation en cours cède la place au nouveau défi ; l'ancien plan reste stocké.

Le catalogue est **fini et cyclique**, pas infini : il recommence après sa dernière
entrée. Son ordre v1 doit rester figé. Une extension future nécessitera un calendrier
explicite préservant les anciennes affectations ; ne pas simplement ajouter des
entrées au tableau courant et changer le modulo. Sans backend, une horloge modifiée
ou une ancienne version conservée dans un onglet peut donner un autre défi. Il n'y
a ni service worker ni mécanisme de mise à jour automatique du code ouvert.

## Génération reproductible hors du téléphone

```sh
npm run escape:generate
# Optionnel : bornes explicites, par exemple pour une exploration locale
ESCAPE_TARGET=10 ESCAPE_CANDIDATES=200 npm run escape:generate
```

La commande compile les modules TypeScript dans un répertoire temporaire puis
exécute le générateur sans serveur ni dépendance supplémentaire. Elle remplace
les deux artefacts du catalogue ; examiner le diff avant de publier une version.

1. Un PRNG entier déterministe construit des profils de terrain de 8 à 10 colonnes,
   avec plusieurs plateformes, fosses, variations de hauteur et parfois un plafond.
   Le stock initial comporte jusqu'à deux exemplaires de chaque objet.
2. Le solveur cherche des configurations gagnantes. Une première victoire sert de
   témoin ; on enlève les objets dont le retrait reste valide et gagnant, puis le
   stock inutilisé. Les puzzles à moins de deux objets ou un seul type sont écartés.
3. L'inventaire réduit est **réaudité exhaustivement**. Réduire un témoin ne prouve
   rien sur les autres placements. Seule une recherche achevée avec exactement une
   victoire et tous les objets nécessaires accepte le niveau.
4. Une signature de silhouette et de plafonds, indépendante de la translation
   verticale et des joints entre blocs identiques, élimine les doublons structurels.
   Une seconde signature élimine les mêmes dispositions gagnantes normalisées,
   même si le décor ou un segment accessoire diffère. Des quotas empêchent de remplir artificiellement le catalogue de puzzles faciles.

Une construction intégralement depuis une solution prescrite a été envisagée.
Elle accélérerait la recherche mais tendrait à reproduire quelques patrons de sauts,
notamment le niveau 4. Le compromis retenu part d'une géométrie variée, utilise une
solution trouvée pour ajuster le stock, puis certifie la totalité des placements.
La contrepartie est un taux de rejet élevé, surtout pour les grands inventaires.

## Preuve et performance

`scripts/escape/solver.ts` généralise l'ancien audit du niveau 4. Les caisses et
ponts sont assemblés par recherche avec déduplication spatiale ; les trampolines,
qui ne portent rien, sont placés ensuite. Les permutations des copies identiques
sont équivalentes. Chaque sous-inventaire est inclus. Les configurations possibles
sont celles de la grille invisible et du validateur `place`, comme pour le joueur.

Le même intégrateur et les mêmes collisions servent la simulation animée et le
solveur. L'option sans trace évite de conserver des centaines d'images par essai.
Aucun paramètre de saut, vitesse ou collision n'a été changé. Le niveau 4 conserve
2 235 états d'appuis et 102 960 simulations, avec une seule solution à six objets.

Le budget de génération est de 30 000 simulations par recherche. Atteindre cette
borne donne **incomplete**, jamais une preuve d'unicité. Deux victoires permettent
un rejet anticipé. Impossible signifie que la recherche complète n'en a trouvé
aucune. Les limites sont explicites, et la validation complète de chaque niveau
accepté est réexécutée par les tests.

`data/escape/catalogue-audit.json` conserve graines, solutions et preuves pour le
développement. Son rapport contient tentatives, rejets par motif, répartition,
compteurs de simulation et durées mesurées. `src/escape/catalogue.json` est une
projection explicite limitée aux identifiants, graines, terrains, inventaires et
étiquettes de difficulté. Le solveur, le générateur et les solutions ne sont ni
importés par le jeu ni copiés dans `dist`. C'est une séparation de distribution,
pas une protection contre quelqu'un qui résoudrait lui-même un jeu statique.

## Difficulté et diversité : premières estimations

Le score combine nombre d'objets, dépendances d'appui, logarithme du nombre de
configurations testées, fosses et montées. Les rapports conservent aussi le nombre
de placements valides rencontrés. Les configurations perdantes sont légales, mais
ne sont pas nécessairement toutes plausibles aux yeux d'un humain.

Deux objets donnent généralement « facile », trois ou quatre « intermédiaire »,
cinq ou six ou un score élevé « difficile ». La profondeur des dépendances et la
variété des points de saut comptent davantage que la seule longueur du parcours.
Ces catégories **ne prédisent ni deux minutes de jeu ni quinze tentatives**. Le
nombre de branches du solveur n'est pas la difficulté ressentie. Un niveau peut
être unique tout en étant évident, ou difficile pour de mauvaises raisons.

Les silhouettes, hauteurs, fosses, plafonds et stocks varient, mais tous les parcours
progressent vers la droite avec les mêmes trois objets. La signature ne prouve pas
une diversité sémantique ou un intérêt humain. Il reste à jouer un échantillon de
chaque catégorie sur iPhone : compréhension, plaisir, difficulté, répétitions,
lecture des petites plateformes et précision des gestes. Le niveau 4 historique
reste la référence humaine, sans avoir servi de matrice imposée au générateur.

## Vérifications reproductibles

`npm run check` couvre types, règles, calendrier, sauvegarde, reproductibilité et
preuves de tous les niveaux du catalogue, puis le build. `npm run test:e2e` conserve
les tests Daily Impossible et ajoute les parcours, gestes et modes Escape.
`npm run test:e2e:webkit` exécute les scénarios Escape sur WebKit après installation
du navigateur Playwright correspondant. `ESCAPE_WEBKIT_EXECUTABLE` permet un
lanceur local adapté aux bibliothèques déjà disponibles, sans installation système.
Les deux tests de toucher natif via CDP sont réservés à Chromium ; WebKit couvre
les Pointer Events et les appuis tactiles. WebKit Linux ne remplace pas Safari iOS
sur appareil réel.
