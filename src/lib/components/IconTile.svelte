<script lang="ts">
	import type { Component } from 'svelte';
	import { cn } from '#lib/utils.js';

	// Une icône dans une case à bordure épaisse et ombre dure : c'est la case, autant que le dessin, qui fait le style néo-brutaliste.
	let { icon: Icon, size = 'md', class: className }: { icon: Component<any>; size?: 'sm' | 'md' | 'lg'; class?: string } = $props();
	const sizes = { sm: 'size-8 [&_svg]:size-5', md: 'size-10 [&_svg]:size-6', lg: 'size-12 [&_svg]:size-7' };
</script>

<span class={cn('inline-grid shrink-0 place-items-center rounded-md border-2 shadow-xs', sizes[size], className)} aria-hidden="true"><Icon /></span>
