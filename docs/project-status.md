# Arcaday — mémoire du projet

État consolidé — génération avancée et entraînement Daily Escape V2.

## État actuel — catalogue V2 séparé du quotidien

- **Retour utilisateur sur iPhone** : affichage V2 nettement meilleur ; niveau 4
  « Rien n'est figé » particulièrement réussi. Les supports temporaires, la chute
  du trampoline et le retour sont une référence de conception. Les anciennes
  associations laser/métal et les entrées de téléporteur évidentes sont critiquées.
  Priorité : diversité et réactions en chaîne, avant une refonte artistique.
- PR #11, #12 et #13 revérifiées ouvertes, en brouillon et non fusionnées.
  Branche de cette mission : `feat/daily-escape-v2-generation`, issue de la tête
  de #13 `2e7f2f259312f51dc603ef813b0819437e52e436`, base `feat/daily-escape-v2`.
  Aucune fusion, modification de service ou d'infrastructure.
- `/escape-v2.html` propose le nouveau catalogue et les **dix références historiques**
  séparément. Filtres de difficulté, navigation libre, identifiants stables, préparation,
  annulations, essais, actions et réussite conservés localement. `?level=0..9`
  reste l'accès aux références. Quotidien V1/76 niveaux, quatre historiques V1 et
  Daily Impossible préservés ; aucune bascule quotidienne V2.
- Circularité optionnelle `wrapX` : personnage et caisses traversent horizontalement,
  sans changement de hauteur/direction/état de mouvement. Collisions/appuis périodiques,
  charges laissées derrière, pas d'objets à cheval pendant la préparation. Lasers et
  projectiles s'arrêtent aux bords. Répétitions exactes détectées ; limite 1 800 pas
  conservée. Règles non circulaires et solutions historiques inchangées.
- Catalogue avancé : **21 niveaux**, **2 faciles / 17 intermédiaires / 2 difficiles**,
  sept familles retenues. Sur 5 726 candidats, 94 ont une solution unique et tout le
  stock indispensable avant sélection qualitative. **617 738 configurations**, environ
  **12 min 05 s** pour le lot sur la machine de développement, sous charge variable.
  Chaque inventaire réduit est aussi certifié séparément. Aucun incomplet accepté.
- Sélection : départ non exposé aux dangers, placements propres multiples, au moins
  deux alternatives complètes perdantes parcourant une part significative du trajet,
  empreintes causales distinctes entre retenus et par rapport aux références,
  circularité effectivement utilisée. Les alternatives servent à la qualité, jamais
  à limiter le domaine de certification. Les preuves restent hors du navigateur.
- **Limite majeure** : objectif de 100 non atteint. Peu de nouvelles chaînes profondes ;
  motifs à doubles étages et grands inventaires sous-représentés. La difficulté et la
  qualité sont estimées, pas validées humainement. Les dix anciens niveaux sont
  conservés, même ceux qui ne satisfont pas les nouveaux critères de danger/déduction.
- Commandes : `npm run escape:v2:generate` pour le nouveau catalogue ;
  `escape:v2:certify` pour les dix références ; `escape:v2:explore` pour la recherche
  antérieure. Le guide précise graine, budgets, filtres et limites.
- Vérification : tests de circularité, sauvegarde, sélection qualitative, recertification
  du catalogue et inventaires réduits ; gestes et victoires historiques/nouveaux niveaux
  sous Chromium/WebKit. Le bilan final de livraison/PR fournit les nombres exécutés et
  le SHA exact publié après contrôles isolés. Ne pas assimiler WebKit Linux à Safari iOS.
- Prévisualisation autorisée : `https://openclaw-ubuntu2.tail9183ca.ts.net:8443/escape-v2.html`.
  Avant cette publication, révision `2e7f2f259312f51dc603ef813b0819437e52e436` ;
  `release.json` identifie la version réellement servie. Publication statique privée
  seulement, avec ancienne version conservée et retour arrière en cas d'échec.
- **Prochaine action** : tester les dix niveaux proposés dans le bilan sur iPhone,
  relever choix jugés évidents, répétitions et difficulté ressentie ; améliorer les
  constructions causales avant d'élargir le catalogue ou de valider un quotidien V2.
  La prochaine grande étape artistique reste reportée jusqu'à validation gameplay.
- Documentation : [guide avancé](daily-escape-v2-generation.md),
  [bilan mesuré et sélection iPhone](daily-escape-v2-production-report.md),
  [règles historiques](daily-escape-v2.md), ADR-026/027, vision actualisée.

## État V1 conservé — Daily Escape quotidien

### Validation produit et périmètre

- **Rapporté par l'utilisateur :** concept, simulation autonome, difficulté du niveau 4,
  unicité et ergonomie de manipulation sont désormais validés sur iPhone réel.
  Le niveau 4 avait demandé au moins 15 essais. Conserver ces gestes et ces règles.
- Nouvelle étape autorisée : moteur de génération hors navigateur, solveur général,
  catalogue précalculé, quotidien UTC persistant et entraînement indépendant.
  Daily Impossible reste en pause, intact à `/`. Aucun compte, backend, classement,
  monétisation, nouvelle mécanique, changement artistique ou infrastructure ajouté.
- PR #11 vérifiée **ouverte, brouillon, non fusionnée**, tête `0d8cb04e92f289d3f803a337a8ab4b52af6ae059`,
  base `feat/daily-impossible-level-design`. Nouvelle branche dédiée
  `feat/daily-escape-daily` issue de cette tête ; [PR #12](https://github.com/WilliamBamba/arcaday/pull/12)
  en brouillon, empilée sur `codex/daily-escape-prototype`. Ni #10 ni #11 à fusionner pour débloquer cette mission.

### Fonctionnement

- `/escape.html` ouvre le défi quotidien. Date commune UTC, numéro, essais, actions
  et temps actif ; changement automatique à minuit UTC même si une simulation tourne.
  Le défi 1 correspond au 24 décembre 2026. Le catalogue v1 est fini, figé et cyclique.
  Ne pas modifier son ordre/taille sans préserver explicitement les affectations.
- Sauvegarde locale du plan, des compteurs, de 50 annulations et du résultat ; reprise
  après fermeture/rechargement. Une simulation interrompue garde son essai et revient
  à la préparation. Victoire quotidienne figée. Temps monotone de page visible,
  incluant réflexion et simulation, arrêté hors page et après réussite.
- Entraînement : filtre de difficulté, choix de niveau, tirage aléatoire et reprise
  libre, sans écriture dans la progression quotidienne. États d'entraînement conservés
  dans la session seulement. MODES et Niveaux tests donnent accès aux quatre historiques ;
  accès direct `?mode=history` pour les régressions.
- Gestes conservés : glissement continu, capture, seuil 7 px, aimantement au relâchement,
  retour 160 ms après refus, sélection puis toucher libre du terrain, récupération et
  annulation. Aucun emplacement possible ni indice de solution affiché.

### Moteur et preuves

- `scripts/escape/solver.ts` généralise la preuve : appuis dédupliqués puis trampolines,
  sous-inventaires inclus, copies identiques équivalentes. Même intégrateur et mêmes
  placements que le joueur. Recherche interrompue = `incomplete`, jamais unique.
- Le niveau 4 conserve **2 235 états d'appuis, 102 960 simulations, une seule solution**,
  avec les six objets nécessaires. Les trois autres niveaux sont inchangés.
- Générateur déterministe de profils, fosses, montées/descentes et plafonds ; réduction
  de l'inventaire à partir d'un témoin puis nouvelle preuve exhaustive. Rejet des
  doublons de silhouette et des mêmes dispositions gagnantes normalisées, ainsi que
  des puzzles triviaux. Quotas pour éviter un remplissage artificiel par niveaux faciles.
- Lot final : **76 niveaux certifiés sur 1 800 candidats**, 25 faciles, 45 intermédiaires,
  6 difficiles ; 1 724 rejets. Objectif de 100 non atteint pour conserver les filtres
  de diversité et les quotas ; seuls six défis difficiles ont été retenus. Environ
  17 min 9 s et 5 983 739 simulations de solveur pour ce lot, hors navigateur.
- Artefact de développement : `data/escape/catalogue-audit.json`, avec graines,
  solutions, preuves, répartition, rejets et performances du lot. Projection publique
  explicite dans `src/escape/catalogue.json` ; ni solutions ni solveur dans le build.
  Commande : `npm run escape:generate`. Guide : [quotidien et génération](daily-escape-daily.md).
- Difficulté heuristique (objets, dépendances, configurations légales, fosses/montées),
  sans promesse de temps humain. L'unicité ne prouve ni plaisir ni diversité ressentie.

### Vérification, publication et suite

- Contrôles : types, tests unitaires avec preuve de chaque entrée du catalogue,
  Chromium incluant Daily Impossible, WebKit Escape ; gestes, quatre solutions,
  changement UTC, stockage, temps masqué, résultat figé, entraînement et petits portraits.
  Les deux scénarios CDP natifs sont réservés à Chromium. Résultats finaux et SHA exact
  à consulter dans le rapport de livraison et la PR de cette branche.
- Prévisualisation : `https://openclaw-ubuntu2.tail9183ca.ts.net:8443/escape.html`
  (Tailscale requis). Dernière révision vérifiée avant cette mission : `0d8cb04e92f289d3f803a337a8ab4b52af6ae059`.
  La révision effectivement servie est dans `/release.json` ; ne pas la déduire d'un
  commit documentaire. Publication isolée, ancienne release conservée et restauration
  selon `ops/README.md`. Aucun service ou réseau modifié, aucune fusion.
- Limites : catalogue fini ; horloge locale sans serveur ; stockage lié au navigateur
  et à l'appareil, un seul onglet actif recommandé ; fermeture brutale = jusqu'à une
  seconde perdue. Pas de service worker, synchronisation ou actualisation automatique
  du code d'un onglet ancien. WebKit Linux ne remplace pas Safari iOS réel.
- **Prochaine action :** jouer un échantillon de chaque difficulté sur iPhone et tester
  reprise/retour du lendemain. Calibrer plaisir, répétitions et difficulté des niveaux
  générés avant d'élargir le catalogue ; préserver le niveau 4 historique et ses gestes.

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

1. Valider les dix références V2 et leur ergonomie sur iPhone (voir section 0).
2. Améliorer la grammaire V2 à partir des retours, sans remplacer le quotidien V1.
3. Préserver les travaux Daily Impossible en pause ; aucune fusion automatique.
4. Comptes, classements, backend et distribution native restent hors périmètre.

## 8. Prochaine action exacte

- Vérifier la branche `feat/daily-escape-v2`, sa revue et la révision servie.
- Jouer le laboratoire V2, les références avancées et les jonctions tactiles sur iPhone.
- Conserver les branches des PR #10 et #11, ainsi que les quatre niveaux historiques.
- Toute correction publiée suit `ops/README.md`, sans modification d'infrastructure.

## 9. Journal récent

| Date | Résultat |
| --- | --- |
| 2026-12-24 | Ergonomie rapportée validée ; génération, catalogue certifié et mode quotidien UTC avec entraînement indépendant |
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
