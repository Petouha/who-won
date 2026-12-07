<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import NeoToast from '#lib/components/NeoToast.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import NativeSelect from '#lib/components/NativeSelect.svelte';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import History from '~icons/mdi/history';
	import Restart from '~icons/mdi/restart';
	import Delete from '~icons/mdi/delete';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	$effect(() => {
		if (page.url.searchParams.get('added') === '1') {
			toast.custom(NeoToast, { componentProps: { title: 'Match enregistré !', description: 'Le classement est à jour.' }, duration: 4000 } as never);
			goto('?', { replaceState: true });
		}
	});

	const day = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
	const groups = $derived.by(() => {
		const out: { label: string; items: typeof data.matches }[] = [];
		for (const m of data.matches) {
			const label = day.format(new Date(m.playedAt * 1000));
			(out.at(-1)?.label === label ? out.at(-1)! : out[out.push({ label, items: [] }) - 1]).items.push(m);
		}
		return out;
	});

	let toDelete = $state<(typeof data.matches)[number] | null>(null);
</script>

<svelte:head><title>Historique · Who Won</title></svelte:head>

<div class="mb-5 flex flex-wrap items-center justify-between gap-3">
	<PageTitle icon={History} title="Historique" tone="bg-accent" class="mb-0" />
	<NativeSelect class="w-auto min-w-48" aria-label="Filtrer par joueur" value={data.pid ?? ''} onchange={(e) => goto(e.currentTarget.value ? `?p=${e.currentTarget.value}` : '?')}>
		<option value="">Tous les joueurs</option>
		{#each data.players as p}<option value={p.id}>{p.name}</option>{/each}
	</NativeSelect>
</div>

{#if groups.length === 0}
	<Card.Root class="p-5">Aucun match. <a class="font-bold underline" href="/match/new">Enregistrer le premier</a></Card.Root>
{/if}

<div class="grid gap-6">
	{#each groups as g}
		<section class="grid gap-3">
			<h2 class="text-sm font-black tracking-wider uppercase first-letter:capitalize">{g.label}</h2>
			<ul class="grid gap-3">
				{#each g.items as m (m.id)}
					<li>
						<Card.Root class="gap-3 p-4">
							<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
								<div class="min-w-0 rounded-sm px-2 py-1 {m.winner === 'home' ? 'bg-win border-2' : ''}"><div class="truncate font-black">{m.homePlayer}</div><div class="text-muted-foreground truncate text-xs">{m.homeTeam}</div></div>
								<div class="bg-foreground text-background rounded-sm px-3 py-1 text-center font-mono text-2xl font-black tabular-nums">
									{m.homeGoals}–{m.awayGoals}
									{#if m.homePens !== null}<small class="block text-[0.65rem] font-normal opacity-70">tab {m.homePens}–{m.awayPens}</small>{/if}
								</div>
								<div class="min-w-0 rounded-sm px-2 py-1 text-right {m.winner === 'away' ? 'bg-win border-2' : ''}"><div class="truncate font-black">{m.awayPlayer}</div><div class="text-muted-foreground truncate text-xs">{m.awayTeam}</div></div>
							</div>
							<div class="flex justify-end gap-2">
								<Button size="sm" variant="secondary" href="/match/new?home={m.homePlayerId}&away={m.awayPlayerId}&ht={m.homeTeamId}&at={m.awayTeamId}"><Restart class="size-4" aria-hidden="true" />Revanche</Button>
								<Button size="sm" variant="outline" onclick={() => (toDelete = m)}><Delete class="size-4" aria-hidden="true" />Supprimer</Button>
							</div>
						</Card.Root>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>

<Dialog.Root open={toDelete !== null} onOpenChange={(o) => { if (!o) toDelete = null; }}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Supprimer ce match ?</Dialog.Title>
			<Dialog.Description>
				{#if toDelete}{toDelete.homePlayer} {toDelete.homeGoals}–{toDelete.awayGoals} {toDelete.awayPlayer}.{' '}{/if}Cette action est définitive et le classement sera recalculé.
			</Dialog.Description>
		</Dialog.Header>
		<form method="POST" action="?/delete" use:enhance={() => async ({ update }) => { await update(); toDelete = null; }} class="flex justify-end gap-2">
			<input type="hidden" name="id" value={toDelete?.id ?? ''} />
			<Button type="button" variant="outline" onclick={() => (toDelete = null)}>Annuler</Button>
			<Button type="submit" variant="destructive">Supprimer</Button>
		</form>
	</Dialog.Content>
</Dialog.Root>
