<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import Minus from '~icons/mdi/minus';
	import Plus from '~icons/mdi/plus';

	let { value = $bindable(0), name, label, max = 99 }: { value: number; name: string; label: string; max?: number } = $props();
</script>

<div class="grid grid-cols-[3.5rem_1fr_3.5rem] items-stretch gap-2" role="group" aria-label={label}>
	<Button type="button" variant="outline" class="h-14" aria-label="Moins" onclick={() => (value = Math.max(0, value - 1))} disabled={value <= 0}><Minus class="size-7" aria-hidden="true" /></Button>
	<input
		{name} type="number" inputmode="numeric" min="0" {max} bind:value aria-label={label}
		class="bg-background h-14 w-full rounded-md border-2 text-center font-mono text-4xl font-black tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-offset-2 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
	/>
	<Button type="button" variant="outline" class="h-14" aria-label="Plus" onclick={() => (value = Math.min(max, value + 1))} disabled={value >= max}><Plus class="size-7" aria-hidden="true" /></Button>
</div>
