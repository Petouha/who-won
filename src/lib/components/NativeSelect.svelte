<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';

	// Un <select> natif au style du kit : sur téléphone, le sélecteur du système est bien plus agréable qu'un menu déroulant maison.
	let { value = $bindable(), class: className, children, ...rest }: HTMLSelectAttributes = $props();
</script>

<select
	bind:value
	class={cn(
		'border-input bg-background focus-visible:ring-ring h-11 w-full rounded-md border px-3 text-base shadow-xs outline-none focus-visible:ring focus-visible:ring-offset-2 disabled:opacity-50',
		className
	)}
	{...rest}
>
	{@render children?.()}
</select>
