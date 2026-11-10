# Who Won

Suivi des matchs FIFA (EA FC 26) entre amis : saisie rapide, historique, classement, face-à-face, tirage d'équipes équilibrées.

> L'ancienne version Flask est conservée dans [`legacy/`](legacy/) pour référence.

## Stack

SvelteKit 3 (Svelte 5, TypeScript) · SQLite (`better-sqlite3`) + Drizzle ORM · `adapter-node` · Vitest.
Un seul process Node (~100 Mo de RAM) sert le front et le « backend ».

## Lancer en local

```bash
npm install
npm run dev          # http://localhost:5173, code d'accès par défaut : « dev »
npm test             # logique de stats, validation de saisie, randomizer
npm run check        # types
```

La base (`data/who-won.db`) est créée au premier lancement : migrations appliquées automatiquement, 688 équipes importées depuis `data/team_ratings.csv`.

## Modèle de données

- `player` : nom unique (insensible à la casse) ; `password_hash`/`role` déjà là pour de futurs comptes.
- `team` : équipes avec leurs notes (global, attaque, milieu, défense), id sofifa en `source_id`.
- `match` : 1v1, buts, tirs au but optionnels, note des équipes *au moment du match*. Contraintes SQL (joueurs différents, buts ≥ 0, tirs au but cohérents).

Le vainqueur n'est jamais stocké. Classement et face-à-face sont calculés depuis `match` (`src/lib/stats.ts`), donc modifier ou supprimer un match ne désynchronise rien.

## Accès

Tout le site est derrière un code partagé (`ACCESS_CODE`), puis un cookie signé HMAC (90 jours). À l'entrée on peut dire « qui on est » : ça pré-remplit la saisie et trace l'auteur des matchs. 10 essais de code ratés par 10 minutes et par IP, puis blocage temporaire.

## Déploiement (Node derrière Caddy)

```bash
npm ci && npm run build                 # sur ta machine, jamais sur le serveur
rsync -a build drizzle data/team_ratings.csv package.json package-lock.json user@serveur:/opt/who-won/
# sur le serveur : npm ci --omit=dev
```

Variables d'environnement (voir `.env.example`) : `ACCESS_CODE`, `SESSION_SECRET`, **`ORIGIN`** (l'URL publique en https, sinon SvelteKit refuse les formulaires), `PORT`, `DATABASE_URL`. Lancer avec `node build` sous systemd ; Caddy fait `reverse_proxy localhost:3000`. Sauvegarde : copier `data/who-won.db` (SQLite en mode WAL : utiliser `sqlite3 .backup`).

## Équipes FC 26

Les 723 équipes (et leurs notes globale, attaque, milieu, défense) sont dans `data/team_ratings.csv`, produit à partir de sofifa (mise à jour du 23 juillet 2026, voir `data/team_ratings.meta.json`). L'app ne lit jamais ce fichier au démarrage : on le charge dans la base **à la main**, une fois.

```bash
npm run teams:import                 # charge le CSV dans data/who-won.db (ou DATABASE_URL)
```

La commande aligne la table `team` sur le CSV, par id sofifa : ajoute, met à jour, supprime les équipes qui ne sont plus dans le fichier, sauf celles déjà jouées dans un match. Elle est sans risque si on la relance. Sur le serveur, on la lance une fois après le premier déploiement.

### Régénérer le CSV (si besoin)

sofifa est protégé par Cloudflare : un script ne peut pas télécharger les pages seul. On les récupère depuis un navigateur :

1. Ouvre https://sofifa.com/teams?col=oa&sort=desc&set=true dans ton navigateur habituel.
2. Console (F12), colle [`scripts/sofifa-console-snippet.js`](scripts/sofifa-console-snippet.js) (Chrome demande de taper « allow pasting » avant). Il suit les boutons « Suivant » et télécharge `sofifa-teams.json`.
3. Mets ce fichier dans `data/sofifa-pages/`, puis `npm run sync:teams -- --dry` pour vérifier et `npm run sync:teams` pour écrire le CSV.
