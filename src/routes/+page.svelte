<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import FormDots from '#lib/components/FormDots.svelte';
	import IconTile from '#lib/components/IconTile.svelte';
	import Soccer from '~icons/mdi/soccer';
	import Podium from '~icons/mdi/podium';
	import Scoreboard from '~icons/mdi/scoreboard';
	import Swords from '~icons/mdi/sword-cross';
	import Dice from '~icons/mdi/dice-multiple';
	import Trophy from '~icons/mdi/trophy';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	const medal = ['bg-secondary', 'bg-accent', 'bg-primary/60'];
</script>

<svelte:head><title>Who Won</title></svelte:head>

<h1 class="mb-5 text-4xl font-black tracking-tight uppercase sm:text-5xl">Qui a gagné ?</h1>

<div class="grid gap-6">
	<Button href="/match/new" size="lg" class="h-16 text-xl font-black uppercase"><Soccer class="size-8" aria-hidden="true" />Enregistrer un match</Button>

	<Card.Root class="gap-4 p-5">
		<h2 class="flex items-center gap-3 text-xl font-black uppercase"><IconTile icon={Podium} class="bg-secondary" />Podium</h2>
		{#if data.standings.length === 0}
			<p class="text-muted-foreground">Pas encore de match. {#if data.totalPlayers < 2}<a class="font-bold underline" href="/players">Ajoute des joueurs</a> puis{/if} lance le premier !</p>
		{:else}
			<ol class="grid gap-3">
				{#each data.standings as s, i (s.playerId)}
					<li class="grid grid-cols-[2.5rem_1fr_auto_auto] items-center gap-3">
						<span class="{medal[i]} grid size-10 place-items-center rounded-md border-2 text-lg font-black shadow-xs">{i + 1}</span>
						<a href="/history?p={s.playerId}" class="flex items-center gap-2 truncate text-lg font-black hover:underline">{s.name}{#if i === 0}<Trophy class="size-5 shrink-0" aria-label="Premier" />{/if}</a>
						<span class="hidden sm:block"><FormDots form={s.form} /></span>
						<span class="font-mono text-xl font-black tabular-nums">{s.winRate.toFixed(0)} %</span>
					</li>
				{/each}
			</ol>
			<a class="text-sm font-bold underline" href="/leaderboard">Classement complet →</a>
		{/if}
	</Card.Root>

	<Card.Root class="gap-4 p-5">
		<h2 class="flex items-center gap-3 text-xl font-black uppercase"><IconTile icon={Scoreboard} class="bg-accent" />Derniers matchs</h2>
		{#if data.recent.length === 0}
			<p class="text-muted-foreground">Rien pour l’instant.</p>
		{:else}
			<ul class="grid gap-2">
				{#each data.recent as m (m.id)}
					<li class="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
						<span class="truncate {m.winner === 'home' ? 'font-black' : 'text-muted-foreground'}">{m.homePlayer}</span>
						<strong class="bg-foreground text-background rounded-sm px-2.5 py-0.5 font-mono tabular-nums">{m.homeGoals}–{m.awayGoals}</strong>
						<span class="truncate text-right {m.winner === 'away' ? 'font-black' : 'text-muted-foreground'}">{m.awayPlayer}</span>
					</li>
				{/each}
			</ul>
			<a class="text-sm font-bold underline" href="/history">Tout l’historique →</a>
		{/if}
	</Card.Root>

	<div class="grid gap-6 sm:grid-cols-2">
		<a href="/h2h" class="bg-accent block rounded-md border-2 p-5 shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5"><div class="flex items-center gap-2 text-lg font-black uppercase"><Swords class="size-6" aria-hidden="true" />Face-à-face</div><div class="text-sm">Le bilan entre deux joueurs</div></a>
		<a href="/randomizer" class="bg-secondary block rounded-md border-2 p-5 shadow-md transition-transform hover:-translate-y-0.5 active:translate-y-0.5"><div class="flex items-center gap-2 text-lg font-black uppercase"><Dice class="size-6" aria-hidden="true" />Équipes aléatoires</div><div class="text-sm">Un duel équilibré, tiré au sort</div></a>
	</div>
</div>
