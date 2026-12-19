# Arcaday — mémoire du projet

État consolidé le **19 décembre 2026 (UTC)** pour la troisième itération Daily Escape.
Commencer par la section 0, puis vérifier Git, la PR et `release.json`.
**Vérifié** désigne les observations des outils ; **rapporté** les confirmations
utilisateur. La validation humaine du plaisir et du confort iPhone reste distincte
des tests automatiques.

## 0. Priorité actuelle — Daily Escape, itération 3

### Validation produit et livraison

- **Rapporté par l’utilisateur le 17 décembre :** le premier prototype a été testé
  sur iPhone réel. Concept validé : règles intuitives, simulation satisfaisante,
  envie de recommencer et de découvrir le niveau du lendemain. Manipulation et
  difficulté devaient être améliorées.
- **Rapporté ensuite, confirmé le 19 décembre :** le niveau 4 et sa difficulté sont
  validés sur iPhone réel ; au moins 15 essais avant de demander la solution. Le
  glisser-déposer reste inconfortable. L’itération 3 porte uniquement sur les gestes :
  ne modifier ni niveaux, ni solutions, ni validation physique, ni simulation.
- **Daily Impossible reste en pause.** Son implémentation, ses niveaux et ses tests
  restent intacts. Aucun merge, backend, classement, compte, quotidien ou 3D ajouté.
- Branche `codex/daily-escape-prototype`, poursuite explicite de la **PR #11**, ouverte
  en brouillon contre `feat/daily-impossible-level-design`. Base historique `d48127a`,
  premier prototype `cbbd77b3d3e1070dbbc92e02b2026ae8df934eb8`. PR #10 et ses travaux
  conservés. Ne fusionner aucune PR sans instruction humaine explicite.
- Page `/escape.html`, quatre niveaux libres d’accès. Les trois premiers gardent
  leurs géométries. Le quatrième dispose de deux caisses, deux ponts et deux
  trampolines : appuis à construire, deux fosses, plafond bas, deux trajectoires
  de saut à préparer. Aucun nouveau type d’objet ni changement des paramètres de saut.
- Glisser-déposer continu : aperçu SVG fidèle suivant les coordonnées du doigt
  sans arrondi ni reconstruction à chaque mouvement, y compris entre réserve et
  terrain. Aimantement uniquement au relâchement ; refus = retour animé de 160 ms
  (immédiat avec réduction des animations). Aucun délai de maintien.
- Deuxième méthode : toucher l’objet puis sa destination sur le terrain. Retoucher
  l’objet sélectionné annule la sélection, y compris dans la réserve. Un seuil de
  7 px distingue le glissement du toucher. Un glissement sur du terrain vide ne
  dépose rien. Les deux gestes cohabitent sans mode ni confirmation.
- Grille invisible, point de saisie conservé, zones de
  saisie d’au moins 44 px et terrain stable pendant le geste. Aucune case
  disponible ou destination suggérée. Dépôt invalide/interruption = retour à la
  position précédente, sans consommation de stock/action. Les placements inutiles
  mais physiques sont autorisés (pont au sol, drapeau bloqué…).
- Correction issue du contrôle de publication : conserver le nœud saisi au début
  du geste et annuler le comportement natif de `touchstart` sur les objets évite
  que le navigateur absorbe le premier appui sur PLAY juste après un glissement.
  Un scénario tactile natif sans attente entre dépôt et PLAY couvre ce cas.
- Inventaire compact groupé par type, exemplaires identifiés et comptés séparément,
  récupération par glissement vers l’inventaire ou sélection + Ranger. Caisses
  récupérables elles aussi ; cela simplifie parfois les anciens niveaux. Supports
  occupés protégés, Annuler et réinitialisation conservés. Deux appuis sur des
  destinations suggérées toujours absents ; placement par deux touchers libres
  réintroduit, sans cibles. Déplacement complet au clavier non implémenté.
- Personnage autonome, PLAY manuel, aucune édition pendant la simulation ; victoire
  au drapeau, MODIFIER conserve le plan après échec. Configurations et compteurs par
  niveau conservés pendant la session seulement ; rechargement = remise à zéro.

### Vérifications et limites

- Types, tests unitaires et build ; suite Chromium avec les 19 scénarios historiques
  Daily Impossible et les tests Escape : quatre victoires, stocks, déplacements,
  dépôts invalides, retour à l’origine, récupération, interruptions, reprise et
  portrait 320 × 568 à 430 × 932. Résultats finaux et SHA exact dans la PR #11.
- Audit exhaustif reproductible dans `tests/escape-audit.test.ts` : **2 235 états
  d’appuis, 102 960 simulations, une seule configuration gagnante** pour le niveau 4,
  indépendamment de l’ordre d’assemblage et des identifiants des copies identiques.
  L’inventaire partiellement utilisé est inclus ; les six objets sont nécessaires.
  La preuve est limitée à la grille et aux règles implémentées, pas à une physique future.
- L’audit est uniquement dans les tests, absent du build. Ni solveur d’aide dans
  le jeu ni générateur de niveaux. Choix et justification dans ADR-020 et le
  [guide du prototype](daily-escape-prototype.md).
- WebKit Linux utilise les dépendances et le lanceur temporaires de la mission
  précédente, sans installation système. Les deux tests tactiles natifs CDP
  restent réservés à Chromium ; WebKit teste les Pointer Events et boutons tactiles.
- **2–3 minutes de résolution reste une cible humaine**, pas une mesure obtenue.
  La difficulté est désormais validée par l’utilisateur ; confirmer uniquement
  le confort des nouveaux gestes sur iPhone. Les tests ne mesurent pas la latence
  perçue ni la fluidité sur appareil réel.

### Publication et prochaine action

- Prévisualisation : `https://openclaw-ubuntu2.tail9183ca.ts.net:8443/escape.html`
  (Tailscale requis). `/` conserve Daily Impossible.
- Suivre `ops/README.md` : commit exact, archive isolée, installation verrouillée,
  types/unitaires/navigateur/build, ancienne release conservée, vérifications HTTPS
  et navigateur, restauration si échec. Aucun service ni réseau modifié.
- Dernière révision vérifiée avant cette itération :
  `5ac5a6da55fdf0037a97257b2dcd9afce09528f4`. Pour la nouvelle révision effectivement
  servie, lire `/release.json` et le rapport de la PR #11. Ne pas déduire le SHA
  déployé d’un HEAD documentaire ni créer de commit d’horodatage.
- **Prochaine action : essai iPhone de l’itération 3**, comparer le suivi continu
  au placement par deux touchers, la précision du dépôt et le retour après refus.
  Conserver strictement le niveau 4 validé et sa solution ; aucune fusion.

Les sections suivantes conservent le contexte et l’historique Daily Impossible.
La priorité et l’état courant ci-dessus remplacent son ancienne feuille de route.

## 1. Instructions de reprise

- Lire [AGENTS.md](../AGENTS.md), la [vision](vision.md) et les [décisions](architecture/decisions.md).
- Préserver les changements locaux ; branche dédiée, jamais développer sur main ; Conventional Commits et PR.
- L’utilisateur pilote le projet depuis ChatGPT, Codex Desktop et GitHub, sans recopier de commandes serveur. Exécuter les opérations autorisées ; conserver les approbations natives et le moindre privilège.
- Aucune fusion sans instruction humaine explicite. Depuis le 24 novembre, publication et correction des versions de développement autorisées de manière permanente sur la seule prévisualisation privée Tailscale existante (AGENTS.md, ADR-015).
- Cette autorisation exclut production/public, infrastructure, services, réseau et nouveaux privilèges. Ne jamais afficher/committer de secrets. Configurations privées hors Git.
- Un changement documentaire seul ne déclenche ni livraison ni autre commit d’horodatage.

## 2. Produit et règles Daily Impossible conservées

Arcaday, sous **NUSINI**, réunit des mini-jeux quotidiens mobile-first et portrait-first.
Daily Escape est la priorité expérimentale (section 0). Daily Impossible est un jeu
de plateforme 2D désormais en pause ; Daily Crime reste ultérieur.
Web/PWA est la direction produit, iOS/Android envisagés ensuite.

Les [règles Daily Impossible](daily-impossible-design.md) consignent les décisions
utilisateur de phase 17 : précision et speedrun inspirés de Celeste, défi commun et
résultat définitif inspirés de Wordle, sans reprise de contenu. Trois boutons,
parcours horizontaux/verticaux/mixtes, vies illimitées, pas de checkpoint standard,
réapparition rapide, aucun piège imposant une mort inévitable.

Difficulté élevée dès le lundi et croissante jusqu’au dimanche ; objectifs 20–40 s
sans erreur et 2–3 min pour la première réussite. Moins de 25 % capables de terminer
rapidement et sans mourir est une cible de bêta, pas une mesure acquise.

Résultat quotidien définitif, suspension/reprise/abandon définitif, temps et morts
conservés entre sessions, classement morts puis temps et absence d’archives jouables
sont des décisions **non implémentées**. Rejouer reste provisoirement disponible.
Wall Slide/Jump, éditeur, raccourcis techniques et Perfect Run restent futurs ;
double saut et dash ne sont pas retenus. Aucun backend, compte ou classement livré.

## 3. Architecture Daily Impossible conservée

- TypeScript strict, Vite, Phaser 3 et Arcade Physics, application statique sans framework UI ni backend. Beige/noir, formes géométriques provisoires.
- `src/levels/types.ts` : données sérialisables et validation géométrique ; `first.ts` : premier parcours original. [Format](level-format.md).
- `GameScene` construit monde, plateformes/murs, obstacles, zones mortelles et arrivée à partir du niveau injecté. `Run` porte les transitions ; `movement.ts` garde les paramètres validés.
- Caméra bornée avec suivi interpolé sur les deux axes, zone de tolérance et anticipation horizontale réversible ; retour immédiat au départ après mort/Rejouer. Interface HTML fixe.
- Ancien terrain de phase 16 conservé en fixture de tests, uniquement en développement (`?test&level=prototype`). Sonde et fixture absentes du build publié.
- Pas d’orchestrateur ni déploiement/fusion automatique ; la publication privée est exécutée par l’agent suivant la procédure existante.

## 4. Environnement et opérations

- Dépôt `/home/arcaday/arcaday`, GitHub `WilliamBamba/arcaday`, utilisateur Linux `arcaday`.
- Node `20.20.1`, npm `10.8.2`, Python `3.12.3` observés ; CI sous Node 22. Dépendances dans le lockfile.
- GitHub App opérationnelle : publication Git par le helper existant ; jeton temporaire pour `gh` via `sudo -n -u william /usr/local/libexec/arcaday/github-token`, sans affichage ni stockage. Identité SSH, auteur Git et identité GitHub distincts.
- Protection de la clé App et règles Protect main rapportées par l’utilisateur, non réauditées. Aucun élargissement de permissions effectué. Déclenchement automatique de Codex Code Review à confirmer indépendamment de la CI.
- `arcaday-preview.service` : systemd utilisateur, serveur statique Python sur `127.0.0.1:4173`, active/enabled, Restart=on-failure (3 s), Linger=yes vérifiés lors des publications précédentes. Reboot non testé volontairement.
- Tailscale Serve privé persistant sur 8443, routes 443 préservées, Funnel inactif lors des contrôles précédents ; carte Arcaday dans Homepage. Ne pas reconfigurer ces services.
- Releases sous `~/.local/share/arcaday-preview/releases/<SHA>`, liens atomiques current/previous. Préparation isolée, contrôles et restauration : [ops/README.md](../ops/README.md).
- Chromium local utilise les bibliothèques temporaires sous `/tmp/arcaday-browser-libs/runtime/usr/lib/x86_64-linux-gnu` ; à préparer à nouveau si elles disparaissent. La CI installe ses dépendances navigateur normalement.

## 5. Historique Git utile

- PR #1–#5 : fondations et mémoire, main jusqu’à `a257311` ; PR #6 : workflow App testé, fermée sans fusion, branche distante nettoyée.
- PR #7 fermée sans fusion ; ses informations utiles ont été reprises par #8, ne pas refusionner son ancien instantané.
- PR #8 intégrée à `438abbb` : prototype, CI, publication privée ; corrections `c09e955` et `7140d23`.
- PR #9 **fusionnée à `3484110234747e7b062f8bd361dcc4984cb4c515`**, vérifié sur GitHub et après fetch le 25 novembre. Boucle de gameplay `ed5f05f`, autorisation permanente `436cf60`, glissements et sélection `ba56461`.
- Phase 17 : main synchronisée par avance rapide à `3484110`, dépôt initial propre, branche `feat/daily-impossible-level-design`. Ne pas recréer les anciennes PR squashées.

## 6. État fonctionnel et validation Daily Impossible (historique)

La boucle de phase 16 est **validée sur iPhone selon l’utilisateur** : déplacements,
collisions, saut variable, pics, réapparition, compteur, commandes, drapeau et Rejouer.
Les glissements gauche/droite et protections Safari ont des tests Chromium ; la
confirmation spécifique de disparition de la sélection bleue n’est pas enregistrée.

Phase 17 : Traverse 01, monde 4 800 × 800, pics de largeur croissante, fossés,
murs bas, ligne élevée et montée de précision. Aucun changement de `movement.ts`
ni de `controls.ts`. Les objectifs de difficulté et de première réussite humaine
restent à calibrer ; la validation finale du nouveau parcours est réservée à l’iPhone.

La suite conserve les 14 scénarios historiques sur la fixture et ajoute cohérence
des données, parcours par commandes seules, caméra, collisions et réapparition.
TypeScript, 16 tests unitaires, 19 tests Chromium et build réussis localement. Les
deux lignes ont été terminées sans mort ni téléportation en environ 27,3 et 27,0 s ;
caméra bornée, plus de 178 px visibles devant le joueur hors bords. Captures portrait
examinées et revue du code effectuée. Les contrôles CI du dernier SHA sont à consulter dans
la PR de phase 17 ; ne pas leur attribuer ceux d’un commit précédent.

Prévisualisation **vérifiée avant publication de phase 17** : `ba5646155fe3bb878b4061c814e8762128c63fab`.
La mission prévoit de publier le nouveau SHA après contrôles. À la reprise, lire
`release.json` et current/previous, puis le rapport de PR pour la révision effectivement
servie et la restauration. Ne pas déduire la version servie du HEAD documentaire.

Limites : tests Chromium, pas de couverture exhaustive Safari/Android ; bundle
Phaser environ 344 ko gzip, performances et temps de chargement mobile à mesurer.
Ni persistance intersession ni chronométrage produit ne sont livrés.

## 7. Roadmap

1. Évaluer l’itération 2 Daily Escape sur iPhone : placement libre, inventaire et difficulté du niveau 4.
2. Ajuster les quatre expériences selon les retours, puis décider de la suite produit.
3. Les travaux Daily Impossible restent disponibles, mais en pause. Leur validation
   finale Traverse 01 et les évolutions futures ne sont pas la prochaine mission.
4. Aucun système quotidien, backend, classement ou distribution native à anticiper
   pendant cette validation du prototype.

## 8. Prochaine action exacte

- Lire la section 0, vérifier `codex/daily-escape-prototype` et sa revue, puis la
  révision servie par la prévisualisation privée.
- Recueillir l’essai iPhone de `/escape.html` ; ne pas assimiler les tests WebKit
  à une validation sur appareil réel ou à une mesure du plaisir.
- Conserver `feat/daily-impossible-level-design`, PR #10 et ses travaux intacts.
  Aucune fusion automatique ; une correction privée suit toujours `ops/README.md`.

## 9. Journal récent

| Date | Résultat |
| --- | --- |
| 2026-12-17 | Concept initial validé sur iPhone selon l’utilisateur ; placement libre, inventaire multiple et quatrième niveau avec unicité vérifiée dans l’itération 2 |
| 2026-12-16 | Daily Impossible en pause ; prototype Daily Escape isolé, trois niveaux et simulation déterministe, validation Chromium/WebKit, essai iPhone à effectuer |
| 2026-11-24 | Boucle phase 16 validée iPhone, corrections ergonomiques et autorisation permanente de publication privée |
| 2026-11-25 | Fusion #9 vérifiée à 3484110 ; architecture déclarative, caméra et premier parcours de phase 17 préparés sur nouvelle branche |

## 10. Maintenance

Actualiser pour un jalon, changement d’environnement/workflow/roadmap/prochaine action,
pas pour chaque opération mineure. Conserver preuves et limites ; décisions dans
le registre. Vérifier cohérence, liens, secrets, diff et contrôles pertinents avant
commit. Ne jamais prétendre qu’un test non exécuté a réussi. Aucun commit de simple
horodatage ni publication automatique à la suite d’une mise à jour documentaire.
