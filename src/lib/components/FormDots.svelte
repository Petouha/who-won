<script lang="ts">
	import type { Result } from '#lib/stats.ts';
	let { form }: { form: Result[] } = $props();
	const label = { W: 'Victoire', D: 'Nul', L: 'Défaite' };
	const letter = { W: 'V', D: 'N', L: 'D' };
	const color = { W: 'bg-win', D: 'bg-draw', L: 'bg-loss' };
</script>

<span class="inline-flex gap-1" aria-label={form.map((r) => label[r]).join(', ') || 'Aucun match'}>
	{#each form as r}
		<span class="{color[r]} inline-grid size-6 place-items-center rounded-sm border-2 text-[0.7rem] font-black" title={label[r]}>{letter[r]}</span>
	{/each}
</span>
