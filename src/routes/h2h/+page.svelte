<script lang="ts">
	import { goto } from '$app/navigation';
	import * as Card from '#lib/components/ui/card/index.js';
	import NativeSelect from '#lib/components/NativeSelect.svelte';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import Swords from '~icons/mdi/sword-cross';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	// svelte-ignore state_referenced_locally
	let a = $state<number | null>(data.a);
	// svelte-ignore state_referenced_locally
	let b = $state<number | null>(data.b);

	$effect(() => {
		if (a && b && a !== b) goto(`?a=${a}&b=${b}`, { replaceState: true });
		else if (a || b) goto('?', { replaceState: true });
	});

	const name = (id: number | null) => data.players.find((p) => p.id === id)?.name ?? '';
	const total = $derived(data.h2h?.played || 1);
</script>

<svelte:head><title>Face-à-face · Who Won</title></svelte:head>

<PageTitle icon={Swords} title="Face-à-face" tone="bg-accent" />

<div class="grid gap-6">
	<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
		<NativeSelect bind:value={a} aria-label="Premier joueur">
			<option value={null}>Joueur 1</option>
			{#each data.players as p}<option value={p.id} disabled={p.id === b}>{p.name}</option>{/each}
		</NativeSelect>
		<span class="bg-foreground text-background rounded-sm px-2 py-1 text-sm font-black">VS</span>
		<NativeSelect bind:value={b} aria-label="Second joueur">
			<option value={null}>Joueur 2</option>
			{#each data.players as p}<option value={p.id} disabled={p.id === a}>{p.name}</option>{/each}
		</NativeSelect>
	</div>

	{#if data.h2h && data.h2h.played === 0}
		<Card.Root class="text-muted-foreground p-5">{name(data.a)} et {name(data.b)} ne se sont jamais affrontés.</Card.Root>
	{:else if data.h2h}
		{@const h = data.h2h}
		<Card.Root class="gap-5 p-5">
			<div class="grid grid-cols-3 items-end text-center">
				<div><div class="bg-win mx-auto grid size-20 place-items-center rounded-md border-2 font-mono text-5xl font-black shadow-sm">{h.aWins}</div><div class="mt-2 truncate font-black">{name(data.a)}</div></div>
				<div><div class="bg-draw mx-auto grid size-14 place-items-center rounded-md border-2 font-mono text-3xl font-black shadow-sm">{h.draws}</div><div class="text-muted-foreground mt-2 text-sm">nuls</div></div>
				<div><div class="bg-loss mx-auto grid size-20 place-items-center rounded-md border-2 font-mono text-5xl font-black shadow-sm">{h.bWins}</div><div class="mt-2 truncate font-black">{name(data.b)}</div></div>
			</div>
			<div class="flex h-4 overflow-hidden rounded-sm border-2" role="img" aria-label="{h.aWins} victoires {name(data.a)}, {h.draws} nuls, {h.bWins} victoires {name(data.b)}">
				<span style="flex:{h.aWins}" class="bg-win"></span><span style="flex:{h.draws}" class="bg-draw"></span><span style="flex:{h.bWins}" class="bg-loss"></span>
			</div>
			<p class="text-muted-foreground text-sm">{h.played} matchs · buts {h.aGoals}–{h.bGoals} ({(h.aGoals / total).toFixed(1)} / {(h.bGoals / total).toFixed(1)} par match)</p>
		</Card.Root>

		<Card.Root class="gap-3 p-5">
			<h2 class="text-lg font-black uppercase">Derniers duels</h2>
			<ul class="grid gap-2">
				{#each data.matches as m (m.id)}
					<li class="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
						<span class="truncate {m.winner === 'home' ? 'font-black' : 'text-muted-foreground'}">{m.homePlayer}</span>
						<strong class="bg-foreground text-background rounded-sm px-2.5 py-0.5 font-mono tabular-nums">{m.homeGoals}–{m.awayGoals}</strong>
						<span class="truncate text-right {m.winner === 'away' ? 'font-black' : 'text-muted-foreground'}">{m.awayPlayer}</span>
					</li>
				{/each}
			</ul>
		</Card.Root>
	{:else}
		<Card.Root class="bounce-in text-muted-foreground grid place-items-center gap-3 p-10 text-center">
			<Swords class="size-12 opacity-40" aria-hidden="true" />
			<p class="text-lg font-black text-foreground">Choisis deux joueurs</p>
			<p class="text-sm">Sélectionne un joueur de chaque côté pour voir leur bilan.</p>
		</Card.Root>
	{/if}
</div>
