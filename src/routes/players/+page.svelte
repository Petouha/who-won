<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import PageTitle from '#lib/components/PageTitle.svelte';
	import Players from '~icons/mdi/account-group';
	import Plus from '~icons/mdi/account-plus';
	import Delete from '~icons/mdi/delete';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Joueurs · Who Won</title></svelte:head>

<PageTitle icon={Players} title="Joueurs" tone="bg-secondary" />
<div class="grid gap-6">
	<Card.Root class="p-5">
		<form method="POST" action="?/add" use:enhance class="grid gap-3">
			<label class="grid gap-1.5 text-sm font-bold">Nouveau joueur
				<Input type="text" name="name" maxlength={40} required autocomplete="off" class="h-11" value={form && 'name' in form ? form.name : ''} />
			</label>
			{#if form?.error}<p class="bg-destructive rounded-md border-2 px-3 py-2 text-sm font-bold" role="alert">{form.error}</p>{/if}
			<Button type="submit" size="lg"><Plus class="size-5" aria-hidden="true" />Ajouter</Button>
		</form>
	</Card.Root>

	<Card.Root class="gap-0 overflow-hidden py-0">
		{#if data.players.length === 0}
			<p class="text-muted-foreground p-5">Aucun joueur pour l’instant.</p>
		{:else}
			<ul>
				{#each data.players as p (p.id)}
					<li class="flex items-center gap-3 border-b px-4 py-3 last:border-b-0">
						<a class="min-w-0 flex-1 truncate text-lg font-black hover:underline" href="/history?p={p.id}">{p.name}</a>
						<span class="bg-secondary rounded-sm border-2 px-2 py-0.5 font-mono text-sm font-black">{p.played} match{p.played > 1 ? 's' : ''}</span>
						{#if p.played === 0}
							<form method="POST" action="?/remove" use:enhance>
								<input type="hidden" name="id" value={p.id} />
								<Button type="submit" size="sm" variant="outline" aria-label="Supprimer {p.name}"><Delete class="size-4" aria-hidden="true" />Supprimer</Button>
							</form>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</Card.Root>
</div>
