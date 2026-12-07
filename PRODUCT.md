# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Des amis qui jouent à EA FC 26 ensemble, sur console ou sur PC, dans le même salon. Ils saisissent le score juste après le match, le plus souvent sur téléphone, parfois sur PC. L'app est pensée pour **plusieurs bandes d'amis séparées**, chacune avec son propre classement (voir « Capabilities and Constraints » : aujourd'hui l'app n'a qu'un seul groupe).

Les utilisateurs ne sont pas des experts : ils veulent régler une dispute (« qui a gagné ? ») et se chambrer, pas gérer des statistiques.

## Product Purpose

Garder la mémoire des matchs entre amis : qui a gagné, avec quelle équipe, contre qui, et le bilan de chaque rivalité. Le succès, c'est que les amis reviennent après chaque match pour enregistrer le score et consulter le classement, parce que c'est rapide et que ça nourrit la rivalité.

## Positioning

Ce n'est pas un tableur de scores. Trois choses font la différence, toutes confirmées :

- **Les rivalités** : face-à-face entre deux joueurs, historique, revanche en un clic.
- **Les vraies équipes FC 26** : 723 équipes avec leurs notes officielles (globale, attaque, milieu, défense) et un tirage au sort pour des duels équilibrés.
- **Le rituel de saisie** : enregistrer un match en quelques secondes, avec un tableau d'affichage en direct.

## Operating Context

- Usage en salon, juste après un match, souvent debout ou manette en main : saisie rapide, grandes zones tactiles.
- Appareils : téléphone en priorité, PC, parfois depuis la console.
- Accès derrière un code partagé donné aux amis ; les joueurs existent déjà comme entités et pourront devenir des comptes plus tard.
- Hébergé sur le web (Docker derrière Caddy, un sous-domaine par application).
- Les équipes FC 26 sont fixes : elles ne seront pas mises à jour.

## Capabilities and Constraints

Fonctionnalités existantes : saisie de match (avec tirs au but), historique avec revanche et suppression, classement par % de victoires, face-à-face, gestion des joueurs, tirage d'équipes équilibré, accès par code partagé.

Contraintes : SvelteKit 3 / Svelte 5, Tailwind 4, composants copiés du portage néo-brutaliste de shadcn-svelte, icônes Material Design, base SQLite. Terminologie : « Who Won », classement, face-à-face, revanche. Le classement n'utilise pas d'Elo (choix de l'utilisateur).

**Décision produit ouverte** : l'audience visée est « plusieurs bandes séparées », mais l'implémentation actuelle n'a qu'un groupe unique derrière un seul code d'accès. La gestion de plusieurs groupes n'est pas conçue ni planifiée.

## Brand Commitments

Non négociables, confirmés par l'utilisateur :

- Le nom **« Who Won »** (avec ou sans point d'interrogation).
- Le **néo-brutalisme** (bordures épaisses, ombres dures, aplats de couleur).

Explicitement **ouverts** (l'utilisateur ne les a pas retenus comme obligatoires) : la palette actuelle (jaune, vert, crème, encre) et l'idée du billet de match. Le logo actuel (billet de match jaune et vert, Archivo Black) est l'incumbent, pas un engagement.

Règle de travail : aucune image ni illustration dessinée à la main ; seulement de vraies ressources (polices, bibliothèques d'icônes libres).

## Evidence on Hand

- Données réelles : `data/team_ratings.csv` (723 équipes FC 26, mise à jour sofifa du 23 juillet 2026).
- Une base de développement avec quelques joueurs et un match de test.
- Aucun témoignage, aucune statistique d'usage ni aucune métrique : ne rien inventer de tel.

## Product Principles

- La saisie d'un match doit être plus rapide qu'une dispute : chaque écran sert ce rituel.
- La rivalité prime sur la statistique : toujours montrer qui bat qui avant les chiffres.
- Un ton d'amis, jamais d'entreprise : humour et chambrage bienvenus, jamais de jargon.
- Les équipes et leurs notes sont de vraies données ; on ne les maquille pas.
