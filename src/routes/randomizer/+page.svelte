<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import NativeSelect from '#lib/components/NativeSelect.svelte';
	import { pickMatchup } from '#lib/randomizer.ts';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import Dice from '~icons/mdi/dice-multiple';
	import Restart from '~icons/mdi/restart';
	import Soccer from '~icons/mdi/soccer';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	let min = $state(75);
	let max = $state(85);
	let maxDiff = $state(1);
	let league = $state('');
	let result = $state<ReturnType<typeof pickMatchup<(typeof data.teams)[number]>> | undefined>();

	const leagues = $derived([...new Set(data.teams.map((t) => t.league))].sort((a, b) => a.localeCompare(b)));
	const roll = () => (result = pickMatchup(data.teams, { min, max, maxDiff, leagues: league ? [league] : [] }));
</script>

<svelte:head><title>Équipes aléatoires · Who Won</title></svelte:head>

<PageTitle icon={Dice} title="Équipes aléatoires" />

<div class="grid gap-6">
	{#if data.teams.length === 0}
		<Card.Root class="p-5">Aucune équipe en base. Lance <code class="bg-muted rounded px-1.5">npm run teams:import</code> pour charger les équipes FC 26.</Card.Root>
	{/if}
	<Card.Root class="p-5">
		<form class="grid grid-cols-2 gap-4 md:grid-cols-4" onsubmit={(e) => { e.preventDefault(); roll(); }}>
			<label class="grid gap-1.5 text-sm font-bold">Note min<Input type="number" inputmode="numeric" min={40} max={95} bind:value={min} class="h-11" /></label>
			<label class="grid gap-1.5 text-sm font-bold">Note max<Input type="number" inputmode="numeric" min={40} max={95} bind:value={max} class="h-11" /></label>
			<label class="grid gap-1.5 text-sm font-bold">Écart max<Input type="number" inputmode="numeric" min={0} max={20} bind:value={maxDiff} class="h-11" /></label>
			<label class="grid gap-1.5 text-sm font-bold">Ligue
				<NativeSelect bind:value={league}>
					<option value="">Toutes</option>
					{#each leagues as l}<option>{l}</option>{/each}
				</NativeSelect>
			</label>
			<Button type="submit" size="lg" class="col-span-2 h-12 font-black uppercase md:col-span-4"><Dice class="size-6" aria-hidden="true" />Tirer au sort</Button>
		</form>
	</Card.Root>

	{#if result === null}
		<p class="bg-destructive rounded-md border-2 px-4 py-3 font-bold">Aucun duel possible avec ces critères. Élargis la note ou l’écart.</p>
	{:else if result}
		<div class="grid gap-4" aria-live="polite">
			<div class="grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr]">
				{#each result as t, i}
					<Card.Root class="{i === 0 ? 'bg-home' : 'bg-away'} items-center gap-1 p-5 text-center {i === 1 ? 'md:order-3' : ''}">
						<strong class="text-2xl font-black">{t.name}</strong>
						<span class="text-sm">{t.league}</span>
						<span class="bg-background mt-2 grid size-16 place-items-center rounded-md border-2 font-mono text-3xl font-black">{t.overall}</span>
					</Card.Root>
					{#if i === 0}<div class="grid place-items-center md:order-2"><span class="bg-foreground text-background rounded-sm px-3 py-1.5 text-lg font-black">VS</span></div>{/if}
				{/each}
			</div>
			<div class="flex flex-wrap justify-center gap-3">
				<Button variant="outline" onclick={roll}><Restart class="size-4" aria-hidden="true" />Relancer</Button>
				<Button href="/match/new?ht={result[0].id}&at={result[1].id}"><Soccer class="size-4" aria-hidden="true" />Jouer ce match</Button>
			</div>
		</div>
	{:else}
		<Card.Root class="bounce-in text-muted-foreground grid place-items-center gap-3 p-10 text-center">
			<Dice class="size-12 opacity-40" aria-hidden="true" />
			<p class="text-lg font-black text-foreground">Prêt à tirer au sort ?</p>
			<p class="text-sm">Règle les critères puis lance le tirage pour deux équipes équilibrées.</p>
		</Card.Root>
	{/if}
</div>
