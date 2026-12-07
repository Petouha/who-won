<script lang="ts">
	import Soccer from '~icons/mdi/soccer';
	import { cn } from '#lib/utils.js';

	// Le billet de match. Tout est en `em` : `size` (px) règle la taille de l'ensemble, bordure et ombre comprises.
	let { size = 20, class: className }: { size?: number; class?: string } = $props();
</script>

<span
	role="img"
	aria-label="Who Won"
	class={cn('font-display inline-flex -rotate-3 items-stretch overflow-hidden leading-none uppercase', className)}
	style="font-size: {size}px; border: 0.14em solid var(--border); border-radius: 0.32em; box-shadow: 0.16em 0.16em 0 var(--border)"
>
	<span class="bg-secondary flex items-center" style="padding: 0.32em 0.5em 0.2em" aria-hidden="true">WHO WON?</span>
	<span class="bg-primary flex items-center" style="padding: 0 0.34em; border-left: 0.1em dashed var(--border)" aria-hidden="true">
		<span class="relative grid -rotate-[14deg]" style="width: 1.45em; height: 1.45em">
			<span class="absolute rounded-full bg-white" style="inset: 8.3%"></span>
			<Soccer class="relative size-full" />
		</span>
	</span>
</span>
