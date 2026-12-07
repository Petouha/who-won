<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';

	interface T { id: number; name: string; league: string; overall: number }
	let { teams, favorites = [], value = $bindable(null), name, label }: {
		teams: T[]; favorites?: number[]; value: number | null; name: string; label: string;
	} = $props();

	let query = $state('');
	let open = $state(false);

	const byId = $derived(new Map(teams.map((t) => [t.id, t])));
	const selected = $derived(value === null ? null : (byId.get(value) ?? null));
	const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
	const results = $derived.by(() => {
		const q = norm(query.trim());
		if (!q) return [];
		return teams.filter((t) => norm(t.name).includes(q)).slice(0, 8);
	});
	const favTeams = $derived(favorites.map((id) => byId.get(id)).filter((t): t is T => !!t));

	function pick(t: T) {
		value = t.id;
		query = '';
		open = false;
	}
</script>

<div class="relative grid gap-2">
	<span class="text-sm font-bold">{label}</span>
	<input type="hidden" {name} value={value ?? ''} />
	{#if selected}
		<div class="bg-background flex items-center gap-3 rounded-md border-2 p-2.5 pl-3 shadow-sm">
			<div class="min-w-0 flex-1">
				<div class="truncate font-black">{selected.name}</div>
				<div class="text-muted-foreground truncate text-xs">{selected.league}</div>
			</div>
			<span class="bg-secondary grid size-11 shrink-0 place-items-center rounded-md border-2 font-mono text-xl font-black" title="Note globale">{selected.overall}</span>
			<Button type="button" size="sm" variant="outline" onclick={() => (value = null)}>Changer</Button>
		</div>
	{:else}
		<Input
			type="text" placeholder="Chercher une équipe…" autocomplete="off" bind:value={query} class="h-11"
			onfocus={() => (open = true)} onblur={() => setTimeout(() => (open = false), 120)}
			aria-label="{label} : chercher une équipe"
		/>
		{#if open && results.length}
			<ul class="bg-card absolute top-full right-0 left-0 z-10 mt-1 grid gap-0.5 rounded-md border-2 p-1 shadow-lg">
				{#each results as t (t.id)}
					<li>
						<button type="button" class="hover:bg-secondary focus-visible:bg-secondary flex w-full items-center justify-between gap-3 rounded-sm px-2.5 py-2.5 text-left outline-none" onmousedown={(e) => e.preventDefault()} onclick={() => pick(t)}>
							<span class="truncate"><span class="font-bold">{t.name}</span> <span class="text-muted-foreground text-xs">· {t.league}</span></span>
							<span class="font-mono font-black">{t.overall}</span>
						</button>
					</li>
				{/each}
			</ul>
		{:else if !query && favTeams.length}
			<div class="flex flex-wrap gap-2">
				{#each favTeams as t (t.id)}
					<button type="button" class="bg-background hover:bg-secondary min-h-9 rounded-full border-2 px-3 text-sm font-semibold shadow-xs" onclick={() => pick(t)}>{t.name}</button>
				{/each}
			</div>
		{/if}
	{/if}
</div>
