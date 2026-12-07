<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import NativeSelect from '#lib/components/NativeSelect.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Accès · Who Won</title></svelte:head>

<div class="bg-secondary grid min-h-dvh place-items-center p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title class="pt-2 pb-4"><Logo size={30} /></Card.Title>
			<Card.Description>Entre le code pour accéder au site.</Card.Description>
		</Card.Header>
		<Card.Content>
			<form method="POST" use:enhance class="grid gap-4">
				<label class="grid gap-1.5 text-sm font-bold">Code d’accès
					<Input type="password" name="code" required autocomplete="current-password" class="h-11" />
				</label>
				{#if data.players.length}
					<label class="grid gap-1.5 text-sm font-bold">Qui es-tu ? <span class="text-muted-foreground -mt-1 text-xs font-normal">Optionnel</span>
						<NativeSelect name="player">
							<option value="">— Je ne dis pas —</option>
							{#each data.players as p}<option value={p.id}>{p.name}</option>{/each}
						</NativeSelect>
					</label>
				{/if}
				{#if form?.error}<p class="bg-destructive rounded-md border-2 px-3 py-2 text-sm font-bold" role="alert">{form.error}</p>{/if}
				<Button type="submit" size="lg" class="h-12 text-base font-black uppercase">Entrer</Button>
			</form>
		</Card.Content>
	</Card.Root>
</div>
