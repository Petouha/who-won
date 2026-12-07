<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import FormDots from '#lib/components/FormDots.svelte';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import Podium from '~icons/mdi/podium';
	import Trophy from '~icons/mdi/trophy';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	type Key = 'wins' | 'winRate' | 'goalDiff' | 'played';
	let sort = $state<Key>('winRate');
	// Tri choisi par clic ; à égalité on garde l'ordre par défaut (% de victoires, victoires, différence de buts).
	const rows = $derived([...data.rows].sort((a, b) => b[sort] - a[sort]));
	const cols: { k: Key; label: string; title: string }[] = [
		{ k: 'played', label: 'J', title: 'Matchs joués' }, { k: 'wins', label: 'V', title: 'Victoires' },
		{ k: 'winRate', label: '%V', title: 'Pourcentage de victoires' }, { k: 'goalDiff', label: '+/-', title: 'Différence de buts' }
	];
	const medal = ['bg-secondary', 'bg-accent', 'bg-primary/60'];
</script>

<svelte:head><title>Classement · Who Won</title></svelte:head>

<PageTitle icon={Podium} title="Classement" tone="bg-secondary" />

{#if data.rows.length === 0}
	<Card.Root class="p-5">Aucun joueur. <a class="font-bold underline" href="/players">En ajouter</a></Card.Root>
{:else}
	<Card.Root class="gap-0 overflow-hidden py-0">
		<div class="overflow-x-auto">
			<table class="w-full text-right text-sm whitespace-nowrap">
				<thead class="bg-secondary border-b-2 text-xs tracking-wider uppercase">
					<tr>
						<th class="w-12 px-3 py-3 text-left">#</th><th class="px-3 py-3 text-left">Joueur</th>
						{#each cols as c}
							<th class="px-1 py-1" aria-sort={sort === c.k ? 'descending' : 'none'}>
								<button class="hover:bg-background/60 rounded-sm px-2 py-2 font-black uppercase {sort === c.k ? 'bg-background underline underline-offset-4' : ''}" title={c.title} onclick={() => (sort = c.k)}>{c.label}</button>
							</th>
						{/each}
						<th class="hidden px-3 py-3 sm:table-cell" title="Nuls">N</th><th class="hidden px-3 py-3 sm:table-cell" title="Défaites">D</th><th class="hidden px-3 py-3 sm:table-cell" title="Buts pour">BP</th><th class="hidden px-3 py-3 sm:table-cell" title="Buts contre">BC</th><th class="hidden px-3 py-3 text-left sm:table-cell">Forme</th>
					</tr>
				</thead>
				<tbody class="font-mono tabular-nums">
					{#each rows as r, i (r.playerId)}
						<tr class="border-b last:border-b-0">
							<td class="px-3 py-3 text-left"><span class="{medal[i] ?? 'bg-muted'} inline-grid size-8 place-items-center rounded-sm border-2 font-black">{i + 1}</span></td>
							<td class="px-3 py-3 text-left font-sans"><a class="inline-flex items-center gap-2 text-base font-black hover:underline" href="/history?p={r.playerId}">{r.name}{#if i === 0 && r.played > 0}<Trophy class="size-5" aria-label="Premier" />{/if}</a></td>
							<td class="px-3 py-3">{r.played}</td>
							<td class="px-3 py-3 font-black">{r.wins}</td>
							<td class="px-3 py-3 font-black">{r.winRate.toFixed(0)}</td>
							<td class="px-3 py-3 font-bold {r.goalDiff > 0 ? 'text-green-700' : r.goalDiff < 0 ? 'text-red-700' : ''}">{r.goalDiff > 0 ? '+' : ''}{r.goalDiff}</td>
							<td class="hidden px-3 py-3 sm:table-cell">{r.draws}</td><td class="hidden px-3 py-3 sm:table-cell">{r.losses}</td><td class="hidden px-3 py-3 sm:table-cell">{r.goalsFor}</td><td class="hidden px-3 py-3 sm:table-cell">{r.goalsAgainst}</td>
							<td class="hidden px-3 py-3 text-left sm:table-cell"><FormDots form={r.form} /></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</Card.Root>
	<p class="text-muted-foreground mt-3 text-sm">Classé par % de victoires. Une victoire aux tirs au but compte comme une victoire.</p>
{/if}
