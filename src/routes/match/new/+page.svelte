<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import NativeSelect from '#lib/components/NativeSelect.svelte';
	import ScoreStepper from '#lib/components/ScoreStepper.svelte';
	import TeamPicker from '#lib/components/TeamPicker.svelte';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import Soccer from '~icons/mdi/soccer';
	import Whistle from '~icons/mdi/whistle';
	import Shirt from '~icons/mdi/tshirt-crew';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// Valeurs initiales issues de l'URL (revanche, tirage aléatoire) : lire `data` une seule fois est voulu.
	// svelte-ignore state_referenced_locally
	let homePlayer = $state<number | null>(data.prefill.home);
	// svelte-ignore state_referenced_locally
	let awayPlayer = $state<number | null>(data.prefill.away);
	// svelte-ignore state_referenced_locally
	let homeTeam = $state<number | null>(data.prefill.homeTeam);
	// svelte-ignore state_referenced_locally
	let awayTeam = $state<number | null>(data.prefill.awayTeam);
	let homeGoals = $state(0);
	let awayGoals = $state(0);
	let pens = $state(false);
	let homePens = $state(0);
	let awayPens = $state(0);
	let busy = $state(false);
	let scorePulse = $state(false);
	let pulseTimer: ReturnType<typeof setTimeout>;
	$effect(() => {
		homeGoals; awayGoals;
		scorePulse = true;
		clearTimeout(pulseTimer);
		pulseTimer = setTimeout(() => (scorePulse = false), 200);
	});

	const draw = $derived(homeGoals === awayGoals);
	const showPens = $derived(pens && draw);
	const ready = $derived(
		homePlayer !== null && awayPlayer !== null && homePlayer !== awayPlayer && homeTeam !== null && awayTeam !== null &&
			(!showPens || homePens !== awayPens)
	);
	const nameOf = (id: number | null) => data.players.find((p) => p.id === id)?.name;
	const teamOf = (id: number | null) => data.teams.find((t) => t.id === id)?.name;

	const sides = [
		{ key: 'home', title: 'Domicile', band: 'bg-home' },
		{ key: 'away', title: 'Extérieur', band: 'bg-away' }
	] as const;
</script>

<svelte:head><title>Nouveau match · Who Won</title></svelte:head>

<PageTitle icon={Soccer} title="Nouveau match" />

{#if data.players.length < 2}
	<Card.Root class="p-5">Il faut au moins deux joueurs. <a class="font-bold underline" href="/players">Ajouter des joueurs</a></Card.Root>
{:else if data.teams.length === 0}
	<Card.Root class="p-5">Aucune équipe en base. Lance <code class="bg-muted rounded px-1.5">npm run teams:import</code> pour charger les équipes FC 26.</Card.Root>
{:else}
	<form
		method="POST"
		use:enhance={() => {
			busy = true;
			return async ({ update }) => {
				await update({ reset: false });
				busy = false;
			};
		}}
		class="grid gap-6"
	>
		<!-- Tableau d'affichage en direct -->
		<div class="bg-foreground text-background grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-md border-2 p-4 shadow-md" aria-live="polite">
			<div class="min-w-0 text-right"><div class="truncate text-lg font-black">{nameOf(homePlayer) ?? 'Domicile'}</div><div class="truncate text-xs opacity-70">{teamOf(homeTeam) ?? '—'}</div></div>
			<div class="font-mono text-5xl font-black tabular-nums sm:text-6xl {scorePulse ? 'score-pulse' : ''} inline-block">{homeGoals}<span class="opacity-50"> – </span>{awayGoals}</div>
			<div class="min-w-0"><div class="truncate text-lg font-black">{nameOf(awayPlayer) ?? 'Extérieur'}</div><div class="truncate text-xs opacity-70">{teamOf(awayTeam) ?? '—'}</div></div>
		</div>
		{#if showPens}
			<p class="-mt-3 text-center font-mono text-sm font-bold" aria-live="polite">Tirs au but : {homePens} – {awayPens}</p>
		{/if}

		<div class="grid gap-6 md:grid-cols-2">
			{#each sides as side}
				{@const home = side.key === 'home'}
				<Card.Root class="gap-0 overflow-hidden py-0">
					<div class="{side.band} flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-black tracking-wider uppercase"><Shirt class="size-5" aria-hidden="true" />{side.title}</div>
					<div class="grid gap-4 p-4">
						<label class="grid gap-1.5 text-sm font-bold">Joueur
							{#if home}
								<NativeSelect name="homePlayerId" bind:value={homePlayer}>
									<option value={null}>— Choisir —</option>
									{#each data.players as p}<option value={p.id} disabled={p.id === awayPlayer}>{p.name}</option>{/each}
								</NativeSelect>
							{:else}
								<NativeSelect name="awayPlayerId" bind:value={awayPlayer}>
									<option value={null}>— Choisir —</option>
									{#each data.players as p}<option value={p.id} disabled={p.id === homePlayer}>{p.name}</option>{/each}
								</NativeSelect>
							{/if}
						</label>
						{#if home}
							<TeamPicker teams={data.teams} favorites={data.favorites[homePlayer ?? -1] ?? []} bind:value={homeTeam} name="homeTeamId" label="Équipe" />
							<ScoreStepper bind:value={homeGoals} name="homeGoals" label="Buts {nameOf(homePlayer) ?? 'domicile'}" />
						{:else}
							<TeamPicker teams={data.teams} favorites={data.favorites[awayPlayer ?? -1] ?? []} bind:value={awayTeam} name="awayTeamId" label="Équipe" />
							<ScoreStepper bind:value={awayGoals} name="awayGoals" label="Buts {nameOf(awayPlayer) ?? 'extérieur'}" />
						{/if}
					</div>
				</Card.Root>
			{/each}
		</div>

		<Card.Root class="gap-4 p-4">
			<label class="flex items-center gap-3 font-bold">
				<Switch name="pens" bind:checked={pens} disabled={!draw} />
				Tirs au but {#if !draw}<span class="text-muted-foreground text-sm font-normal">(seulement si égalité)</span>{/if}
			</label>
			{#if showPens}
				<div class="grid gap-4 md:grid-cols-2">
					<ScoreStepper bind:value={homePens} name="homePens" label="Tirs au but {nameOf(homePlayer) ?? 'domicile'}" />
					<ScoreStepper bind:value={awayPens} name="awayPens" label="Tirs au but {nameOf(awayPlayer) ?? 'extérieur'}" />
				</div>
				{#if homePens === awayPens}<p class="text-muted-foreground text-sm">Les tirs au but doivent désigner un vainqueur.</p>{/if}
			{/if}
		</Card.Root>

		{#if form?.error}<p class="bg-destructive rounded-md border-2 px-3 py-2 font-bold" role="alert">{form.error}</p>{/if}
		<Button type="submit" size="lg" class="h-14 text-lg font-black uppercase" disabled={!ready || busy}><Whistle class="size-6" aria-hidden="true" />{busy ? 'Enregistrement…' : 'Enregistrer le match'}</Button>
	</form>
{/if}
