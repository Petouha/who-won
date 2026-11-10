import { building } from '$app/env';
import { openDatabase } from './connection.ts';

// Pendant `vite build`, SvelteKit importe ce module pour analyser les routes : base en mémoire, rien sur disque.
// Les migrations s'appliquent à l'ouverture : un déploiement = copier le build et relancer.
export const db = openDatabase(building ? ':memory:' : (process.env.DATABASE_URL ?? 'data/who-won.db'));
