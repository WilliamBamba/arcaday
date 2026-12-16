# Daily Escape — prototype expérimental

Demandé le 16 décembre 2026 comme nouveau premier jeu **envisagé** pour Arcaday.
Daily Impossible est en pause ; ses sources, niveaux et tests sont conservés.
Ce prototype valide la boucle et le confort mobile, pas encore une offre quotidienne.

## Jouer

Ouvrir `/escape.html` sur le serveur Vite ou la prévisualisation privée existante.
La racine `/` continue d’ouvrir Daily Impossible pour préserver son accès.
Les trois boutons de niveaux permettent une navigation libre hors simulation.

1. Observer le personnage immobile, les plateformes, les fosses et le drapeau.
2. Toucher un objet du terrain ou de l’inventaire, puis une zone pointillée.
   On peut aussi le glisser avec un seul doigt ; l’aperçu indique les dépôts valides.
3. Appuyer sur **PLAY**. Le personnage avance toujours à droite ; aucun contrôle
   directionnel ni placement n’est disponible pendant la simulation.
4. Après le résultat, **MODIFIER** retrouve exactement la disposition préparée.
   Réajuster puis relancer. Les victoires permettent aussi d’avancer au niveau suivant.

La caisse doit rester sur le terrain. Le pont couvre deux cases avec un appui
à gauche et un appui ou mur à droite. Le trampoline peut reposer sur un pont et
produit toujours le même saut. Un objet porteur ne peut pas être retiré tant qu’il
porte un autre objet. **Ranger** remet pont/trampoline dans l’inventaire ; **Annuler**
rétablit le placement précédent ; **↺** restaure la disposition initiale du niveau.

Les essais comptent les lancements de PLAY. Les actions comptent les changements
effectifs, retours à l’inventaire, annulations et réinitialisations ; sélection,
dépôt invalide et dépôt identique ne comptent pas. Les compteurs et dispositions
sont indépendants par niveau et conservés pendant la session. Recharger la page
les efface. Une interruption de glissement l’annule ; un onglet masqué met
l’animation en pause et la reprend sans consommer une autre tentative.

## Trois expériences

| Niveau | Intention | Réflexion proposée |
| --- | --- | --- |
| 1 — Faites de la place | Découvrir le déplacement d’une caisse | Trouver un rangement hors de la route |
| 2 — Le grand saut | Comprendre pont et trampoline | Franchir une fosse puis choisir un point de décollage |
| 3 — Tout est une question de place | Combiner les trois objets | Préparer un support au-dessus de la fosse, choisir le saut et dégager l’atterrissage |

Le saut est fixe : un trampoline trop tôt ou trop près du mur fait échouer le
niveau 3. Les emplacements pointillés indiquent des placements **autorisés**, pas
une solution. La troisième expérience introduit la composition d’objets ; elle
ne prétend pas démontrer à elle seule une grande profondeur ou une difficulté élevée.

## Choix techniques

- `src/escape/levels.ts` : trois niveaux finis et leurs inventaires, sans génération.
- `engine.ts` : placement transactionnel et simulation pure à pas fixe de 1/60 s.
  Marche, gravité et impulsion constantes ; collisions rectangulaires, pas de moteur
  physique général. PLAY calcule une trace immuable, puis `requestAnimationFrame`
  la présente. La fréquence d’écran ne change pas le résultat.
- `main.ts` : DOM, SVG, Pointer Events avec capture, alternative par deux appuis,
  états préparation/simulation/victoire/échec. Aucun accès de test privilégié.
- `art.ts`, `style.css` : sprites originaux dessinés en code, marche, saut, ressort,
  drapeau, palette beige/vert/corail et protections tactiles Safari.
- `escape.html` et une entrée Vite supplémentaire ; Daily Impossible garde ses
  propres fichiers et Phaser. Aucun paquet ajouté, aucune infrastructure changée.

## Vérifier et évaluer

```sh
npm run check
npm run test:e2e -- --workers=1
npx playwright install webkit
npx playwright test tests/browser/escape.spec.ts --browser=webkit --workers=1
```

WebKit nécessite ses bibliothèques Linux ; la CI existante reste sous Chromium.
Le test de glissement tactile natif via CDP est réservé à Chromium ; WebKit exécute
les tests de taps tactiles, glissement par Pointer Events, règles et mise en page.
Les tests couvrent les trois solutions, les échecs, le déterminisme, les dépôts
invalides, l’inventaire, annulation/retour/réinitialisation, le verrouillage pendant
PLAY, la reprise après interruption et les formats 320 × 568 à 430 × 932.

Essai iPhone réel restant à réaliser : ouvrir le lien avec Tailscale, tenter chaque
niveau sans lire les solutions, puis noter compréhension du premier geste, erreurs
de manipulation, satisfaction du saut et envie de recommencer. Comparer glissement
et deux appuis. Vérifier aussi les barres Safari, les encoches et le passage en
arrière-plan. La simulation teste la faisabilité ; elle ne mesure pas le plaisir.

Pas de son, persistance intersession, génération, backend, comptes, classement,
séries, monétisation, 3D, distribution native ou PWA installable. Le paysage et
les très petits écrans ne sont pas la cible de ce prototype portrait.
