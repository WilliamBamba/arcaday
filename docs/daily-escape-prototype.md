> Depuis le 24 décembre 2026, le [mode quotidien et le catalogue généré](daily-escape-daily.md)
> prolongent ce prototype. Ce document conserve les règles et l'historique des
> quatre niveaux ; les anciennes exclusions du quotidien et de la persistance sont
> remplacées par le nouveau guide. Ergonomie validée sur iPhone selon l'utilisateur.

# Daily Escape — troisième itération ergonomique

Le 17 décembre 2026, l’utilisateur rapporte un essai du premier prototype sur
**iPhone réel** : règles intuitives, simulation satisfaisante, envie de réessayer
et de découvrir un défi le lendemain. Le concept est validé ; manipulation et
difficulté devaient progresser. Le 19 décembre, le niveau 4 et sa difficulté sont
validés sur iPhone : au moins 15 essais avant de demander la solution. La
manipulation restait inconfortable. Cette troisième itération change uniquement
les gestes ; niveaux, solutions, validation physique et simulation sont conservés.
Daily Impossible reste en pause, avec ses sources et ses travaux préservés.

## Jouer

Ouvrir `/escape.html`. La racine `/` continue d’ouvrir Daily Impossible.
Les quatre niveaux sont librement accessibles hors simulation.

1. Observer le terrain et le drapeau.
2. **Glisser** un objet depuis l’inventaire ou depuis sa position sur le terrain.
   L’objet suit continuellement le doigt, sans sauts de cases, y compris entre
   inventaire et terrain. Le point de saisie est conservé ; seule la position au
   relâchement est aimantée sur la grille invisible. Les zones de saisie invisibles mesurent au moins 44 px ; le terrain
   garde sa taille pendant le geste. Seul l’objet manipulé est prévisualisé, sans cases possibles,
   destinations utiles, indication de validité anticipée ni solution affichée.
   Le nœud touché est conservé au début du geste ; le comportement natif de
   `touchstart` est annulé sur les objets pour que PLAY réponde dès le premier
   appui après un glissement, sans délai artificiel.
   Autre possibilité : **toucher l’objet, puis toucher sa destination** (le centre
   de l’objet à placer). Retoucher l’objet sélectionné annule la sélection, dans
   l’inventaire comme sur le terrain. Les deux gestes cohabitent sans réglage.
3. **PLAY** lance le personnage autonome. Édition, inventaire et navigation sont
   verrouillés pendant la simulation. Une page masquée met l’animation en pause.
4. **MODIFIER** retrouve exactement la disposition préparée après victoire/échec.

Un dépôt invalide fait revenir l’objet vers son emplacement précédent (ou sa
réserve) en 160 ms ; sans animation si la réduction des animations est demandée.
Un geste interrompu conserve aussi la disposition. Une nouvelle manipulation peut
interrompre le retour immédiatement, sans blocage. Pour récupérer un objet, le glisser vers l’inventaire,
ou le sélectionner sur le terrain puis toucher **Ranger**. Retirer d’abord ce
qu’il porte. **Annuler** rétablit le placement précédent ; **↺** restaure le niveau.
Aucun emplacement suggéré : le second toucher désigne librement le terrain, même
sur un objet servant d’appui. Tant qu’un objet est sélectionné, toucher un autre
objet sur le terrain tente ce placement ; retoucher la sélection permet d’en
choisir une autre. La manipulation complète au clavier n’est pas implémentée.

## Inventaire et règles physiques

L’inventaire groupe les objets par type et affiche disponibles / total. Il occupe
une seule rangée adaptée aux types présents. Chaque exemplaire possède son propre
identifiant ; retirer ou déplacer l’un ne crée pas de copie et n’affecte pas l’autre.
Les caisses sont désormais récupérables, y compris dans les trois premiers niveaux.
Leurs géométries restent identiques ; ce changement peut simplifier leur résolution.

- Caisse : sol/appui solide sous toute sa largeur. Peut porter une autre caisse,
  un pont ou un trampoline. Une caisse ne repose pas sur un trampoline.
- Pont : deux cases, chaque extrémité soutenue par le terrain ou une caisse.
  Peut s’ancrer au flanc d’un mur. Deux extrémités de ponts seules ne forment pas
  un appui. Poser un pont sur un sol plat ou plus bas dans une fosse est autorisé.
- Trampoline : appui solide, y compris caisse ou pont ; saut toujours identique.
  Chaque exemplaire se déclenche indépendamment.
- Pas de chevauchement, hors-terrain ou objet en l’air. Le départ est occupé par
  le personnage. Le drapeau peut être bloqué par un objet : c’est un choix autorisé
  qui peut faire échouer le parcours. La validation de placement ne cherche
  jamais si la disposition gagne.
- Retirer/déplacer un support ne doit pas abandonner un objet porté dans le vide.
  L’opération entière est refusée si un autre objet perd son appui.

Les essais comptent les lancements de PLAY. Les actions comptent les changements
effectifs, retours à l’inventaire, annulations et réinitialisations ; sélection,
dépôt invalide et dépôt identique ne comptent pas. Configurations et compteurs
restent indépendants par niveau pendant la session. Recharger la page les efface.

## Quatre expériences

| Niveau | Intention |
| --- | --- |
| 1 — Faites de la place | Déplacer ou récupérer un obstacle |
| 2 — Le grand saut | Pont et choix d’un point de décollage |
| 3 — Tout est une question de place | Composition d’objets et réception dégagée |
| 4 — Les appuis du vertige | Six exemplaires, appuis à différentes hauteurs, deux fosses et plafond bas |

Le niveau 4 utilise deux caisses, deux ponts et deux trampolines, tous nécessaires.
Le saut, la marche et les collisions gardent les paramètres validés. Aucune
nouvelle mécanique : l’emploi des caisses comme appuis, les hauteurs, les fosses
et un plafond bas créent des choix de construction et de trajectoire. Le terrain
passe de 8 à 10 colonnes, mais reste entièrement visible en portrait, sans caméra,
zoom ni défilement. Cible de résolution **2–3 minutes**, à mesurer sur iPhone ;
la durée humaine n’est pas mesurée. La difficulté est validée par le retour
utilisateur ; aucune modification du niveau n’est faite dans l’itération 3.

## Vérification de l’unicité

`tests/escape-audit.test.ts` effectue une énumération exhaustive sur la grille
entière du quatrième niveau, avec les mêmes règles et le même simulateur que le
jeu. Résultat vérifié : **2 235 états d’appuis, 102 960 simulations, une seule
configuration gagnante**, en assimilant les permutations d’exemplaires identiques.
Les inventaires partiellement utilisés sont également explorés.

Les caisses et ponts sont énumérés dans tous les ordres d’assemblage utiles, avec
dédoublonnage des géométries. Leurs appuis sont acycliques : un pont s’appuie sur
le terrain ou une caisse, jamais sur une autre extrémité de pont sans appui.
Les trampolines ne portent rien : les ajouter en dernier couvre donc les mêmes
configurations finales que les autres ordres de placement. Une limite explicite
fait échouer l’audit s’il devenait trop grand ; elle n’a pas été atteinte.

La preuve concerne exactement cette grille, ces règles et ces paramètres, pas
des coordonnées continues, de futurs objets ou une future physique. L’audit est
un test hors jeu, absent du build ; aucune génération ni aide à la résolution
n’est exécutée côté joueur. Les essais de conception avaient révélé des solutions
alternatives ; le plafond du palier a été ajusté et les contournements testés.

## Technique et vérifications

TypeScript/Vite, rendu DOM/SVG sans nouvelle dépendance. Identifiants d’instance
séparés du type d’objet ; simulation pure à pas fixe 1/60 s, trace indépendante
de la fréquence d’écran. Le rendu adapte seulement les limites du quatrième
terrain. Le code Daily Impossible et la prévisualisation restent inchangés.

```sh
npm run check
npm run test:e2e -- --workers=1
npx vitest run tests/escape-audit.test.ts
npx playwright test tests/browser/escape.spec.ts --browser=webkit --workers=1
```

L’audit prend environ 25 secondes sur le serveur de développement. Les tests
navigateur couvrent les quatre victoires, les échecs et leur reprise, les stocks,
les dépôts invalides et le retour à l’origine, récupération, annulation,
réinitialisation, interruptions, absence de destinations proposées et les formats
320 × 568 à 430 × 932. Le glissement tactile natif via CDP est testé sous Chromium ;
WebKit Linux vérifie les Pointer Events, les boutons tactiles et les mêmes règles.
La CI existante reste sous Chromium.

À valider maintenant sur iPhone réel : fluidité perçue, précision du dépôt,
cohabitation des deux méthodes et retour après refus. Le seuil de déplacement est
de 7 px CSS, sans délai temporel ; sous ce seuil le geste reste un toucher. Le
rendu réutilise un seul dessin et modifie uniquement sa transformation à chaque
Pointer Event, sans interpolation ni arrondi. Aucun décalage vertical artificiel
n’est ajouté : le point de saisie reste fidèle au geste. Les tests WebKit Linux
ne constituent pas une mesure de latence ou un essai Safari sur iPhone. Aucun son, backend, comptes, classement,
persistance intersession, génération quotidienne, monétisation, 3D ou distribution
native ajouté. Paysage et très petits écrans hors cible du prototype portrait.
