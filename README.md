# Who Won

Suivi des matchs FIFA (EA FC 26) entre amis : saisie rapide, historique, classement, face-à-face, tirage d'équipes équilibrées.

> L'ancienne version Flask est conservée dans [`legacy/`](legacy/) pour référence.

## Aperçu

| Accueil | Classement |
|---|---|
| ![Accueil mobile](docs/screenshots/home-mobile.png) | ![Classement mobile](docs/screenshots/leaderboard-mobile.png) |

| Historique | Nouveau match | Face-à-face |
|---|---|---|
| ![Historique](docs/screenshots/history-mobile.png) | ![Nouveau match](docs/screenshots/match-new-mobile.png) | ![Face-à-face](docs/screenshots/h2h-mobile.png) |

*Version desktop :* [accueil](docs/screenshots/home-desktop.png) · [classement](docs/screenshots/leaderboard-desktop.png)

> Données de démonstration générées par `npx tsx scripts/seed-demo.ts`.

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

## Déploiement (Docker + Caddy)

L'app tourne dans un conteneur (`Dockerfile`, `compose.yaml`) qui n'écoute que sur `127.0.0.1:3000`. Le Caddy du serveur reçoit le https et lui passe les requêtes, un sous-domaine par application.

**Première installation sur le serveur** (Docker installé) :

```bash
git clone https://github.com/Petouha/who-won.git && cd who-won && git checkout revamp
cp .env.example .env        # puis éditer : ACCESS_CODE, SESSION_SECRET (openssl rand -base64 32), ORIGIN
docker compose up -d --build
docker compose exec who-won node scripts/import-teams.ts   # charge les équipes FC 26, une seule fois
```

**Caddy** : ajouter un bloc au `Caddyfile` du serveur, créer l'enregistrement DNS (type A) du sous-domaine vers le serveur, puis recharger Caddy. Le https est automatique.

```
whowon.exemple.com {
	reverse_proxy 127.0.0.1:3000
}
```

`ORIGIN` du `.env` doit être exactement l'URL publique (`https://whowon.exemple.com`), sinon SvelteKit refuse les formulaires.

**Mettre à jour l'application** : `git pull && docker compose up -d --build`. Les migrations de la base s'appliquent toutes seules.

**La base** (`/data/who-won.db`) vit dans le volume Docker `who-won-data`. **Ne jamais lancer `docker compose down -v`** : l'option `-v` supprime le volume, donc tous les matchs. `down` seul est sans danger.

**Sauvegarde** (copie cohérente, l'app peut tourner) :

```bash
docker compose exec who-won node scripts/backup-db.ts /data/backups/who-won-$(date +%F).db
```

À mettre dans un cron, et à copier régulièrement hors du serveur : un volume Docker sur le même disque ne protège pas d'une panne du disque.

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
