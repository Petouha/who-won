<script lang="ts">
	import { toast } from 'svelte-sonner';
	import Check from '~icons/mdi/check-circle';
	import Close from '~icons/mdi/close';

	let { id, title, description }: { id: string | number; title: string; description?: string } = $props();
</script>

<div class="bg-primary text-foreground flex w-full items-center gap-3 rounded-md border-2 p-4 shadow-md" role="status">
	<Check class="size-7 shrink-0" aria-hidden="true" />
	<div class="min-w-0 flex-1">
		<p class="font-black uppercase leading-tight">{title}</p>
		{#if description}<p class="text-sm font-semibold opacity-80">{description}</p>{/if}
	</div>
	<button type="button" onclick={() => toast.dismiss(id)} aria-label="Fermer" class="hover:bg-foreground/10 grid size-8 shrink-0 place-items-center rounded-sm border-2">
		<Close class="size-4" aria-hidden="true" />
	</button>
</div>
