# Arcaday — registre des décisions architecturales

Registre initial établi le **8 novembre 2026** à partir d’[AGENTS.md](../../AGENTS.md), de la [vision](../vision.md) et des instructions explicites de l’utilisateur pour la mémoire persistante. Voir l’[état du projet](../project-status.md) pour les preuves d’implémentation et la prochaine action.

**Validée** signifie règle ou direction explicitement retenue, pas implémentation terminée. Les dates d’adoption initiale ne sont pas connues ; la date de consignation n’est pas une date historique inventée. Les choix techniques non tranchés sont regroupés à la fin.

## ADR-001 — Codex CLI comme outil principal

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée par les instructions utilisateur.
- **Contexte** : développement assisté par IA et réduction des interventions manuelles.
- **Décision** : utiliser principalement Codex CLI pour les opérations qu’il peut réaliser en sécurité.
- **Justification** : intégrer l’assistance au travail sur le dépôt et progresser vers le Harness Engineering.
- **Conséquences** : expliciter les consignes et vérifier les résultats ; conserver une mémoire autonome. La présence de Codex CLI est vérifiée, pas l’automatisation complète du développement.

## ADR-002 — GitHub pour le code et les Pull Requests

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée ; remote et historique de PR vérifiés localement.
- **Contexte** : besoin de versionner, revoir et intégrer les changements.
- **Décision** : utiliser Git et le dépôt GitHub `WilliamBamba/arcaday`, avec intégration par Pull Request.
- **Justification** : conserver un historique traçable et utiliser la revue et les contrôles natifs.
- **Conséquences** : vérifier les PR et leurs contrôles avant intégration. Le workflow GitHub App a depuis été vérifié (voir mémoire du projet) ; les protections distantes restent à auditer indépendamment.

## ADR-003 — Branches dédiées

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée dans `AGENTS.md`.
- **Contexte** : préserver `main` pendant le développement.
- **Décision** : travailler sur une branche dédiée à chaque tâche, jamais directement sur `main` ; utiliser des commits petits et significatifs au format Conventional Commits.
- **Justification** : rendre les changements isolables et faciles à revoir.
- **Conséquences** : inspecter branche et état Git avant toute modification. Respecter le périmètre autorisé et les autorisations natives de Codex (ADR-005) ; toute fusion dans `main` requiert une validation humaine explicite (ADR-004).

## ADR-004 — Validation humaine des fusions et déploiements

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée dans `AGENTS.md` et réaffirmée par l’utilisateur.
- **Contexte** : l’autonomie de l’assistant ne vaut pas autorisation d’intégration ou de mise en production.
- **Décision** : ne jamais fusionner dans `main` ni déployer sans approbation humaine ; autorisation explicite requise pour la fusion.
- **Justification** : garder le contrôle humain sur les changements intégrés et livrés.
- **Conséquences** : préparer les résultats vérifiables avant approbation. Depuis le 2026-11-24, l’utilisateur donne une autorisation permanente limitée aux publications de développement sur la prévisualisation privée existante (ADR-015). La fusion et les autres déploiements restent soumis à autorisation explicite. Aucune protection GitHub ni chaîne de déploiement n’est présumée configurée.

## ADR-005 — Sandbox et autorisations natives de Codex

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée par les instructions utilisateur, cohérente avec `AGENTS.md`.
- **Contexte** : certaines opérations nécessitent des droits dépassant le périmètre courant.
- **Décision** : conserver le sandbox et utiliser les autorisations natives ; ne jamais désactiver un mécanisme de sécurité pour simplifier une opération.
- **Justification** : respecter les restrictions et appliquer le moindre privilège.
- **Conséquences** : demander l’autorisation adaptée aux opérations privilégiées et signaler les blocages sans contournement. L’essai historique 13.3 est rapporté, pas une preuve des permissions actuelles.

## ADR-006 — Protection des secrets vis-à-vis des agents

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée par l’utilisateur et les règles de sécurité d’`AGENTS.md`.
- **Contexte** : les opérations GitHub peuvent nécessiter une authentification.
- **Décision** : ne jamais committer de secrets ni les exposer dans les documents ou les sorties destinées aux agents ; limiter les accès au strict nécessaire.
- **Justification** : éviter la divulgation de moyens d’accès et de données sensibles.
- **Conséquences** : conserver une authentification adaptée sans copier de jeton dans la mémoire. Le workflow utilise désormais le helper Git existant et un jeton temporaire de l’App pour `gh`, sans stockage dans le dépôt. L’isolation de la clé privée est rapportée, non auditée ; aucun service de publication isolé supplémentaire n’est déclaré installé.

## ADR-007 — Préférence pour les capacités natives

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée comme orientation par l’utilisateur.
- **Contexte** : ambition d’automatiser progressivement tests, revue, cycle Git et déploiements contrôlés.
- **Décision** : privilégier Codex, Git/GitHub et leurs capacités natives plutôt que développer un orchestrateur personnalisé.
- **Justification** : limiter la complexité et la maintenance.
- **Conséquences** : justifier tout nouvel outil ; ajouter progressivement les agents spécialisés et contrôles utiles. Leur organisation n’est pas encore définie.

## ADR-008 — Web/PWA, mobile-first et portrait-first

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée comme direction produit ; Web/PWA et mobile-first documentés dans la vision, portrait-first précisé par l’utilisateur.
- **Contexte** : parties courtes et commandes adaptées au mobile.
- **Décision** : cibler d’abord une application Web/PWA conçue pour le mobile et le portrait ; envisager ensuite iOS et Android.
- **Justification** : concentrer le premier développement sur une expérience mobile lisible et performante.
- **Conséquences** : évaluer ergonomie tactile et performances dans les futurs prototypes. Le prototype Web est précisé par ADR-010 ; distribution mobile et capacités PWA installables restent à définir.

## ADR-009 — Plusieurs jeux quotidiens indépendants

- **Date** : adoption initiale inconnue ; consignée le 2026-11-08.
- **Statut** : validée comme exigence produit et objectif architectural, pas comme architecture détaillée.
- **Contexte** : Daily Impossible et Daily Crime doivent coexister sous la marque NUSINI.
- **Décision** : concevoir une architecture extensible à plusieurs jeux indépendants, chacun proposant un défi quotidien identique pour tous.
- **Justification** : permettre l’ajout de jeux tout en maintenant une expérience cohérente et des composants réutilisables.
- **Conséquences** : définir les frontières entre jeux et services communs avant l’implémentation. ADR-010 choisit le moteur du premier prototype ; monorepo, backend, stockage, calcul des défis et classements restent à définir.

## ADR-010 — Premier prototype Daily Impossible statique

- **Date** : 2026-11-15.
- **Statut** : validée explicitement par l’utilisateur pour le premier incrément.
- **Contexte** : tester le plaisir de déplacement avant les services quotidiens et les finitions.
- **Décision** : TypeScript strict, Vite, Phaser 3 et Arcade Physics ; application Web statique, sans backend ni framework UI. Sources séparées entre scène, mouvement et commandes ; dépendances verrouillées par npm.
- **Justification** : moteur adapté aux collisions 2D et structure minimale, sans infrastructure supplémentaire.
- **Conséquences** : build dans `dist/`, Node pour le développement uniquement. Vitest teste les règles pures et Playwright les interactions dans Chromium ; les commandes locales vérifient types, tests et build. La CI applicative a été ajoutée à la PR #8 après le refus initial de publication du workflow par l’App : elle vérifie types, tests, build et Chromium, en conservant le contrôle documentaire. Aucun élargissement des permissions de l’App n’est déduit de cet ajout. PWA, distribution native et hébergement public restent ultérieurs. Ce choix précise ADR-008/009 pour ce seul prototype.

## ADR-011 — Commandes portrait et saut variable

- **Date** : 2026-11-15.
- **Statut** : exigences validées par l’utilisateur ; modalités techniques retenues dans le périmètre de l’implémentation.
- **Contexte** : jouer sur mobile avec déplacement et saut simultanés.
- **Décision** : terrain logique 360 × 550 ajusté sans déformation, boutons HTML gauche/droite/saut en bas avec Pointer Events et capture par doigt. Clavier de développement parallèle. Impulsion au sol, gravité Arcade, vitesse ascendante limitée au relâchement pour le saut variable.
- **Justification** : commandes indépendantes de la résolution du canvas, multitouch explicite et règles de mouvement testables sans moteur.
- **Précision validée le 2026-11-16** : le rectangle du bouton initial est vérifié aux coordonnées de chaque pointeur capturé. Sortir désactive, revenir réactive, glisser vers un autre bouton ne le déclenche pas. Les interruptions suppriment l’association. Flèche ↑ accessible comme « Sauter », aide clavier masquée sur tactile et protection des appuis prolongés limitée aux commandes.
- **Évolution demandée le 2026-11-24** : un doigt posé sur une direction peut glisser vers l’autre direction, avec arrêt dans les espaces et hors des boutons. La capture reste sur le bouton d’origine ; le hit-test utilise les coordonnées sur les deux rectangles. Un doigt de saut reste réservé au saut. Mort, victoire et interruptions suppriment toujours les associations ; les anciens doigts ne peuvent pas réactiver les commandes. La protection WebKit contre sélection/callout/tap-highlight couvre désormais toute l’interface du jeu, en conservant activation des boutons et focus-visible. Ces évolutions remplacent les restrictions de glissement et de portée CSS ci-dessus ; confirmation Safari iPhone encore nécessaire.
- **Conséquences** : les sources clavier/tactile sont indépendantes ; directions opposées neutres, pas de double saut ni rebond automatique. Annulation, perte de capture, focus ou visibilité libèrent les entrées. Plateformes solides sur toutes les faces. Déplacements, collisions, saut variable et ergonomie validés sur iPhone réel par l’utilisateur le 2026-11-16.

## ADR-012 — Priorité au gameplay et graphisme provisoire

- **Date** : 2026-11-15.
- **Statut** : validée explicitement par l’utilisateur.
- **Contexte** : premier incrément jouable, pas une version de distribution.
- **Décision** : sol, quatre plateformes, silhouette géométrique ; palette beige/noir provisoire. Aucun asset externe. Reporter quotidien, backend, classements, obstacles complexes et décorations détaillées.
- **Justification** : concentrer la validation sur déplacement, collision, saut et ergonomie tactile.
- **Conséquences** : terrain libre sans sortie ni condition de victoire pour cet incrément ; la vision quotidienne reste un objectif futur. Aucune décision de monétisation ou de distribution App Store/Google Play.

## ADR-013 — Prévisualisation privée persistante

- **Date** : 2026-11-15.
- **Statut** : objectif validé par l’utilisateur ; service, linger, HTTPS privé et lien Homepage vérifiés le 2026-11-16 après intervention administrative.
- **Contexte** : tester le prototype depuis un iPhone via Tailscale et Homepage, piloté par l’agent sans commandes manuelles.
- **Décision** : service systemd utilisateur non privilégié, serveur statique Python standard sur loopback, releases identifiées par SHA et lien `current` atomique ; proxy Tailscale Serve privé persistant dédié à 8443, sans modifier 443 ni activer Funnel. Configuration Homepage privée hors Git.
- **Justification** : réutiliser Python, systemd et Tailscale existants, sans infrastructure publique ni serveur Vite permanent.
- **Conséquences** : le linger utilisateur nécessite une autorisation système ciblée ; pas de sudoers général. Logs dans le journal utilisateur. La prévisualisation PR reste distincte d’une future version stable ; l’automatisation de main n’est qu’une proposition dans `ops/README.md`, sans timer activé.

## ADR-014 — Boucle de gameplay locale et transitions uniques

- **Date** : 2026-11-24.
- **Statut** : boucle implémentée et validée sur iPhone selon l’utilisateur ; PR #9 intégrée dans main à `3484110` ; la phase 17 poursuit le level design, avec validation iPhone finale à effectuer.
- **Contexte** : prolonger le prototype validé par une boucle courte sans services ni niveau quotidien.
- **Décision** : trois zones de pics fixes, détection par overlap Arcade, drapeau sur la dernière plateforme. Une petite classe `Run` porte les états playing/respawning/won et le compteur de morts. Seul playing accepte mort ou victoire ; une mort précède la réapparition de 180 ms. Rejouer remet toute la partie à zéro, sans recharger la page.
- **Justification** : transitions testables sans moteur, garde contre les collisions répétées, parcours réalisable par les commandes existantes. La scène reste responsable de la physique et de l’affichage minimal HTML.
- **Conséquences** : mort et victoire arrêtent le corps physique et nettoient touches, doigts, captures et saut en attente. Une nouvelle pression est requise après réapparition. Les paramètres de mouvement et la géométrie des plateformes restent inchangés. Hitboxes rectangulaires couvrant les petits groupes de pics ; lisibilité et tolérance à valider sur iPhone. Cette décision prolonge le terrain libre d’ADR-012, sans checkpoints, persistance ni backend.

## ADR-015 — Autorisation permanente de publication privée de développement

- **Date** : 2026-11-24.
- **Statut** : explicitement autorisée par l’utilisateur ; consignée dans `AGENTS.md`.
- **Contexte** : permettre les essais iPhone et corrections sans nouvelle demande d’accord à chaque publication privée.
- **Décision** : les agents peuvent publier et republier les versions de développement sur la prévisualisation Tailscale existante. Autorisation limitée aux releases statiques ; production, accès public, fusion, infrastructure, services, réseau et permissions sont exclus.
- **Justification** : conserver une boucle de test courte avec les mécanismes déjà installés.
- **Conséquences** : SHA identifié, préparation isolée, contrôles types/unitaires/navigateur/build, publication atomique, vérification HTTPS et révision servie, ancienne release conservée et restauration en cas d’échec. Les approbations natives du sandbox restent applicables. Aucun déclencheur automatique n’est installé ; un changement documentaire seul ne déclenche pas de publication. Cette décision précise l’autorisation humaine d’ADR-004 pour ce seul environnement.

## ADR-016 — Niveaux déclaratifs et scène commune

- **Date** : 2026-11-25.
- **Statut** : implémentée dans la branche de phase 17 ; revue et validation iPhone à effectuer.
- **Contexte** : agrandir le parcours et préparer un éditeur et des défis quotidiens sans les développer maintenant.
- **Décision** : interface `Level` sérialisable, géométries rectangulaires en coordonnées monde, départ au centre du joueur ; `GameScene` reçoit le niveau. Validation géométrique à la création, ancien terrain conservé en fixture de développement, premier parcours original dans `src/levels/first.ts`.
- **Justification** : rendre les données indépendantes de Phaser, sans DSL, ECS, backend ni format d’éditeur prématuré.
- **Conséquences** : types et tests unitaires pour la cohérence, test navigateur sans téléportation pour la faisabilité ; les imports non fiables nécessiteront un parseur dédié. Voir [format](../level-format.md).

## ADR-017 — Caméra bornée et anticipation douce

- **Date** : 2026-11-25.
- **Statut** : implémentée ; confort mobile à valider.
- **Contexte** : conserver le portrait et trois commandes fixes dans un monde plus grand que l’écran.
- **Décision** : caméra Phaser avec suivi interpolé horizontal/vertical, zone de tolérance, anticipation horizontale réversible progressivement, limites du niveau. Recentrage immédiat au départ lors de la réapparition ; interface HTML fixe.
- **Justification** : montrer le prochain danger sans suivre chaque petit mouvement, en utilisant le moteur existant.
- **Conséquences** : pas de changement physique, zoom ou secousse ; tests des limites, deux axes, retour au départ et invariance des commandes. Valider lisibilité et confort sur iPhone.

## ADR-018 — Cadre de game design Daily Impossible

- **Date** : 2026-11-25.
- **Statut** : règles produit explicitement validées ; livraison partielle en phase 17.
- **Contexte** : précision et potentiel speedrun inspirés de Celeste, défi commun et résultat définitif inspirés de Wordle, adaptés au mobile sans copie de contenu.
- **Décision** : règles, objectifs de calibration et évolutions décrits dans [Daily Impossible — design](../daily-impossible-design.md). Portrait, trois boutons, vies illimitées sans checkpoint, difficulté élevée croissante dans la semaine ; objectifs 20–40 s sans erreur et 2–3 min pour la première réussite.
- **Justification** : disposer d’un cadre cohérent avant la bêta et le système quotidien.
- **Conséquences** : résultat quotidien définitif, suspension/reprise/abandon, persistance et classement morts puis temps sont décidés mais non implémentés. Rejouer reste provisoire. Wall Slide/Jump, éditeur et Perfect Run sont reportés ; double saut et dash non retenus. Taux de réussite inférieur à 25 % à calibrer, pas une mesure acquise.

## ADR-019 — Daily Escape isolé, déterministe et entièrement visible

- **Date** : 2026-12-16.
- **Statut** : priorité et périmètre explicitement demandés ; choix techniques implémentés pour le premier prototype ; concept validé sur iPhone selon l’utilisateur le 2026-12-17. Placement et inventaire remplacés par ADR-020.
- **Contexte** : Daily Impossible passe en pause. Évaluer un nouveau premier jeu de réflexion où l’environnement est préparé avant une simulation autonome, avec trois niveaux et sans systèmes quotidiens.
- **Décision** : ajouter `/escape.html` et `src/escape/` sur une branche dédiée issue du dernier travail conservé, sans fusion. Garder la page racine et toutes les sources Daily Impossible intactes. Réutiliser TypeScript/Vite, Vitest/Playwright et la prévisualisation existante ; rendu SVG et DOM sans dépendance supplémentaire ni chargement de Phaser pour Escape.
- **Justification** : un petit parcours entièrement visible et une simulation pure à pas fixe répondent aux besoins de lisibilité, déterminisme et faible poids. Une grille de placement, des Pointer Events et une alternative par deux appuis limitent la précision demandée au doigt. Aucun besoin de caméra, moteur physique complexe ou architecture générale de futurs jeux.
- **Conséquences** : trois niveaux manuscrits, inventaire limité, placement transactionnel (ne pas retirer un support occupé), trace autonome à 60 Hz calculée au lancement, animation indépendante de la fréquence d’écran. Configuration et compteurs conservés par niveau pendant la session ; rechargement = remise à zéro. Navigation/édition bloquées pendant le parcours. Tests Chromium et WebKit possibles, sans assimiler WebKit Linux à une validation sur appareil iPhone. Guide dans [Daily Escape](../daily-escape-prototype.md).
- **Périmètre** : aucun backend, compte, génération, classement, série, monétisation, mécanique avancée ni changement d’infrastructure. La prévisualisation utilise l’autorisation permanente ADR-015. Aucune fusion n’est autorisée. ADR-010 à ADR-018 restent l’historique de Daily Impossible ; les règles de caméra et commandes de ce jeu ne s’appliquent pas à Escape.

## ADR-020 — Placement libre, exemplaires multiples et défi à solution vérifiée

- **Date** : 2026-12-17.
- **Statut** : implémentée ; niveau 4 et difficulté ensuite validés sur iPhone par l’utilisateur. Ergonomie remplacée par ADR-021, règles et niveaux conservés.
- **Contexte** : les destinations suggérées facilitent excessivement les premiers niveaux ; l’utilisateur veut manipuler librement les objets et évaluer un véritable défi avec au moins six exemplaires.
- **Décision** : supprimer les cibles de placement et conserver une grille invisible avec aimantement. Pointer Events avec capture et conservation du point de saisie ; refus transactionnel avec retour à l’origine. Séparer identifiant d’instance et type, grouper le stock par type, autoriser la récupération de chaque objet y compris les caisses. Aucun indice de destination utile ; un placement physique peut être perdant.
- **Justification** : garder un modèle déterministe simple, lisible et manipulable au doigt sans inventaire occupant plusieurs rangées. Caisses, ponts et trampolines suffisent au défi ; pas de nouvelle mécanique générale.
- **Conséquences** : les ponts acceptent terrain plat, ancrages dans les murs et caisses comme appuis. Une jonction de deux ponts sans appui ne constitue pas un ancrage. Le départ est occupé, mais bloquer le drapeau est permis. Les supports occupés ne peuvent pas être retirés. Les trois anciennes géométries sont préservées, la récupération des caisses peut en simplifier la résolution.
- **Niveau 4** : terrain fini 10 × 11 cases, visible en portrait, deux caisses/deux ponts/deux trampolines, appuis à différentes hauteurs et plafond bas. Un test hors jeu énumère 2 235 états d’appuis et 102 960 simulations ; une configuration gagnante, copies identiques interchangeables et inventaires incomplets inclus. Les dépendances d’appui sont acycliques ; les trampolines ne portant rien, leur placement en dernier suffit à couvrir les configurations. Aucun générateur ni solveur embarqué.
- **Limites** : preuve liée à la grille, aux règles et aux paramètres actuels. Objectif humain 2–3 minutes non mesuré, nouvelle ergonomie à tester sur iPhone. Placement par deux appuis suggérés d’ADR-019 retiré ; manipulation complète au clavier hors de cette itération. Aucun changement de backend, infrastructure, déploiement ou fusion ; autorisation privée ADR-015 conservée.

## ADR-021 — Deux gestes de placement sans modification du gameplay

- **Date** : 2026-12-19.
- **Statut** : implémenté ; ergonomie validée sur iPhone selon l’utilisateur lors de la demande du 24 décembre.
- **Contexte** : niveau 4 et difficulté validés sur appareil réel, mais glisser-déposer inconfortable. Niveaux, solutions, règles et simulation explicitement gelés pour cette itération.
- **Décision** : aperçu SVG dans une couche couvrant l’écran, créé une fois par glissement et déplacé directement en coordonnées continues. Aucun arrondi pendant le mouvement ; grille invisible appliquée au relâchement. Point de saisie conservé, sans décalage ajouté. Retour de 160 ms après refus, interrompable et désactivé si réduction des animations.
- **Deux touchers** : sélection d’un exemplaire puis toucher du terrain pour positionner son centre. Retoucher la sélection annule ; un seuil de 7 px CSS distingue glissement et toucher sans délai de maintien. Un appui sur un autre objet pendant une sélection est une tentative de placement, permettant d’utiliser les appuis. Aucun indice de destination, mode, confirmation ou validation différente.
- **Justification** : supprimer les sauts de case et offrir une alternative qui ne masque pas la destination avec le doigt, en conservant le modèle de placement transactionnel existant. Pas de dépendance ni système gestuel général.
- **Conséquences** : remplace les interactions d’ADR-020 seulement. Tests des deux méthodes, du suivi sous la taille d’une case, du stock, des refus, interruptions, quatre solutions et audit d’unicité conservé. La preuve reste liée aux mêmes règles discrètes. Pas de modification de Daily Impossible ou de l’infrastructure.

## ADR-022 — Solveur exhaustif hors navigateur et simulation commune

- **Date** : 2026-12-24.
- **Statut** : implémenté et vérifié sur les quatre niveaux historiques.
- **Contexte** : transformer la preuve spécifique du niveau 4 en validation réutilisable sans changer les règles du joueur.
- **Décision** : énumérer les appuis par parcours avec déduplication des configurations spatiales, puis les trampolines, qui ne portent aucun objet. Inclure les inventaires incomplets et quotienter les permutations des copies identiques. Une deuxième victoire suffit à rejeter ; atteindre le budget sans terminer donne `incomplete`, jamais `unique`.
- **Simulation** : le solveur appelle le même intégrateur à 60 Hz, sans conserver les images intermédiaires. Le jeu conserve sa trace animée ; paramètres, ordre des collisions et règles de placement restent identiques. L'audit historique retrouve 2 235 états d'appuis et 102 960 simulations.
- **Nécessité** : une solution unique utilisant tout le stock, dans une recherche couvrant aussi les sous-inventaires, prouve qu'aucun objet ni chaîne d'appuis ne peut simplement être retiré en conservant une victoire valide.
- **Limites** : preuve liée à la grille et aux règles actuelles, dépendances assemblables sans cycle. Le budget borne les simulations, pas une promesse de temps universel. Le solveur reste dans `scripts/escape`, hors du graphe du build navigateur.

## ADR-023 — Catalogue précalculé, quotidien UTC et entraînement séparé

- **Date** : 2026-12-24.
- **Statut** : implémenté pour une première version statique ; calibration humaine des niveaux générés à effectuer.
- **Contexte** : concept, difficulté du niveau 4 et gestes désormais validés sur iPhone selon l'utilisateur. Livrer un rendez-vous autonome sans backend ni générateur coûteux sur téléphone.
- **Décision** : générer des profils de terrain déterministes, réduire l'inventaire à partir d'un témoin gagnant, puis prouver l'unicité sur l'inventaire final. Écarter recherches incomplètes, puzzles triviaux, doublons de silhouette ou de disposition gagnante ; plafonner la part des difficultés les plus simples. Conserver un rapport et les solutions dans `data/escape`, distribuer seulement la projection publique du catalogue.
- **Qualité** : score heuristique basé sur objets nécessaires, dépendances, configurations légales perdantes et complexité du parcours. Ne pas assimiler coût de recherche, unicité et difficulté ressentie ; ne pas remplir artificiellement un objectif de quantité.
- **Quotidien** : jour UTC depuis le 24 décembre 2026, catalogue v1 figé et cyclique. Date, numéro, essais, temps actif et résultat ; sauvegarde locale validée par les mêmes règles de placement. Résultat figé après victoire. Au changement de jour, interrompre l'ancien défi et ouvrir le nouveau. Une extension future devra préserver les anciennes affectations plutôt que modifier le modulo v1.
- **Entraînement** : filtre, choix et tirage aléatoire sur le catalogue ; compteurs et plans indépendants, non persistés. Les quatre niveaux historiques restent accessibles pour régression. Gestes et règles inchangés.
- **Conséquences** : pas de synchronisation, de protection anti-triche ou d'horloge serveur. Le temps monotone compte uniquement la page visible, sauvegardé chaque seconde et aux transitions. Stockage refusé = jeu maintenu avec avertissement. Code et calendrier d'un onglet ancien ne sont pas automatiquement mis à jour. Pas de service worker, compte ou infrastructure supplémentaire.
- **Références** : [guide et limites](../daily-escape-daily.md), `data/escape/catalogue-audit.json` pour les mesures du lot exact. Remplace les exclusions de génération/quotidien/persistance d'ADR-019 à ADR-021, sans modifier leur gameplay.

## ADR-024 — Laboratoire V2 isolé et noyau d'interactions déterministe

- **Statut** : implémenté dans la branche V2 ; validation iPhone à effectuer.
- **Contexte** : variété V1 insuffisante selon l'utilisateur ; enrichir les objets et
  parcours sans casser le quotidien ni les quatre historiques.
- **Décision** : page statique `/escape-v2.html`, modules `src/escape/v2`, accès depuis
  l'entraînement V1. Réutiliser sprites, CSS de base et gestes ; garder le moteur V1
  et son catalogue inchangés. Aucun service ou dépendance supplémentaire.
- **Interactions** : volumes simples, pas fixe 60 Hz ; bois poussé, métal non poussé,
  charges laissées en place puis gravité ; pont sans deux ancrages tombe et se brise
  sur contact incomplet. Plaques évaluées par blocs, portes temporaires, dangers
  déterministes. Inverseur avec verrou de sortie de zone ; entrée utilisable une
  fois par simulation, sortie fixe, sens conservé, vitesse verticale annulée.
- **Compromis** : pas de train de caisses, rotation, friction ou téléportation des
  blocs. Limite de 1 800 images et échec hors terrain ; boucle traitée comme échec.
  Ordre de calcul explicite, partagé par animation et solveur. Règles détaillées
  dans [le contrat V2](../daily-escape-v2.md).
- **Ergonomie** : silhouettes touchées prioritaires, tolérance extérieure 6 px,
  pas de menu ni grandes zones invisibles. Déplacer un support range transitivement
  ses dépendants invalides ; une annulation restaure la transaction entière.
  Disposition V2 compacte et zones sûres iOS, deux gestes conservés.
- **Conséquences** : V2 indépendante, sans persistance intersession ni quotidien ;
  ne pas migrer V1 avant validation humaine. Pas de direction artistique finale.

## ADR-025 — Références V2 certifiées et exploration contrôlée

- **Statut** : dix références implémentées et certifiées ; qualité humaine à valider.
- **Contexte** : les nouveaux états dynamiques élargissent les possibilités, mais
  rendent une génération universelle coûteuse et une solution unique insuffisante.
- **Décision** : sélectionner des familles et des chaînes souhaitées, explorer de
  façon reproductible, puis certifier chaque référence sans élagage de pertinence.
  DFS dédupliquée sur configurations spatiales, supports puis objets non porteurs,
  copies identiques équivalentes. Tous les sous-inventaires sont simulés.
- **Nécessité** : aucun gagnant dans chaque classe d'omission après recherche complète ;
  les tests résolvent aussi les inventaires réduits indépendamment, tous placements
  autorisés. Une recherche interrompue n'est jamais déclarée unique/impossible.
- **Livraison** : dix niveaux, 34 067 configurations, projection publique sans preuves.
  Les audits/solutions restent dans `data/escape/v2` et les outils hors bundle.
  Le coût est borné par budget, pas par une heuristique cachant des alternatives.
- **Qualité** : compter choix perdants, stock et événements aide la comparaison ;
  cela ne prouve ni plaisir, ni concurrence des usages, ni difficulté ressentie.
  Deux introductions sont volontairement simples ; plusieurs références combinent
  trois à cinq objets. Les variantes d'une même chaîne restent identifiées comme
  telles, sans prétendre être dix concepts entièrement indépendants.
- **Conséquences** : pas de remplacement automatique du quotidien V1, pas de quantité
  artificielle. Enrichir les familles après les retours sur iPhone, conserver les
  certificats et recalculer dès qu'une règle physique ou un terrain change.

## ADR-026 — Connexion horizontale et collisions périodiques V2

- **Statut** : implémentée, réservée aux niveaux `wrapX: true` ; anciennes cartes inchangées.
- **Contexte** : retour iPhone favorable aux chaînes du niveau 4 ; demande de parcours circulaires sans physique complexe.
- **Décision** : boucler l'abscisse uniquement, conserver hauteur, direction, vitesse et état de saut/chute. Les solides, appuis et volumes de contact ont des images périodiques aux deux bords ; pas de remise sur le sol ni de mur invisible à la jonction.
- **Caisses** : la poussée peut faire traverser une caisse ; collision et gravité continuent de part et d'autre. Une charge n'est toujours pas transportée horizontalement. Pendant la préparation, tous les objets sont entiers dans le terrain ; pas de pont à cheval sur le bord.
- **Dangers** : lasers et projectiles s'arrêtent aux limites. Leurs contacts avec les corps déjà à cheval sur la jonction restent évalués des deux côtés. Pics, portes et terrain conservent leurs volumes. Pas de propagation circulaire infinie d'un rayon.
- **Déterminisme** : abscisses bouclées arrondies à 10⁻⁹ case, règle partagée par jeu et solveur. Détection d'états exactement répétés comprenant objets, vitesses verticales, verrous, téléporteurs utilisés, tirs et phase des tourelles. Pas de détection approximative déclarée comme preuve. La limite existante de 1 800 pas reste une règle d'échec, même sans répétition démontrée.
- **Affichage** : marques ↔ aux bords, silhouettes dupliquées et découpées à la jonction pendant la simulation. Aucune commande nouvelle ni placement suggéré.
- **Conséquences** : aucun changement de la simulation des cartes non circulaires ; recertification des dix références historiques et tests de jonction obligatoires.

## ADR-027 — Présélection qualitative, catalogue V2 séparé et progression locale

- **Statut** : implémentée pour un catalogue expérimental ; calibration humaine requise, aucune bascule quotidienne.
- **Contexte** : les dix preuves d'unicité ne garantissent pas la diversité ; l'utilisateur valide les supports mobiles mais relève des lasers et téléporteurs trop évidents.
- **Décision** : génération hors navigateur par motifs constructifs et profils déterministes, certification exhaustive suivie de filtres qualitatifs. Rejeter départs exposés, alternatives insuffisantes, téléportation immédiatement déductible, circularité inutilisée et empreintes causales déjà retenues/historiques. Les seuils et limites sont explicités dans le guide de génération.
- **Preuves** : sous-inventaires inclus, puis résolution indépendante des retraits d'un exemplaire par type. Toute recherche incomplète exclut le candidat. Les alternatives échantillonnées n'interviennent jamais dans la preuve d'unicité. Audits et solutions privés, projection publique explicite.
- **Produit** : nouveau catalogue et dix références accessibles séparément ; filtres et progression locale validée, annulations bornées à 50. Identifiants stables, résultat et préparation conservés ; stockage indépendant du quotidien V1. Aucun backend.
- **Compromis** : livrer moins de 100 si les constructions et les filtres ne donnent pas assez de diversité. Les indicateurs mesurent des propriétés de parcours, pas le plaisir. Conserver les anciens lasers/téléporteurs dans les références de comparaison sans les compter comme nouveaux niveaux conformes.
- **Suite** : vérifier les familles retenues sur iPhone, améliorer les chaînes constructives avant toute utilisation quotidienne V2 ; ne pas modifier le calendrier V1.

## Orientations et choix encore à confirmer

- Architecture au-delà du prototype statique, hébergement public et distribution iOS/Android.
- Audit de l’isolation des identifiants GitHub et des protections de branche ; le workflow App est opérationnel.
- Organisation des agents de test et de revue, couverture de tests et futurs contrôles de livraison.
- Détails des classements, séries et partage, et leur intégration éventuelle. Le calendrier Daily Escape v1 est fixé par ADR-023.

Ces sujets ne sont pas des décisions techniques adoptées. À chaque arbitrage explicite, ajouter une décision avec contexte, justification et conséquences ; conserver les identifiants existants et marquer les décisions remplacées avec un lien vers leur successeur. Ne jamais transformer une hypothèse ou une configuration observée en décision validée sans source.
