<script lang="ts">
	import type { Component } from 'svelte';
	import { cn } from '#lib/utils.js';
	import IconTile from './IconTile.svelte';

	let { icon, title, tone = 'bg-primary', class: className = 'mb-5' }: { icon: Component<any>; title: string; tone?: string; class?: string } = $props();
</script>

<div class={cn('flex items-center gap-3', className)}>
	<IconTile {icon} size="lg" class={tone} />
	<h1 class="text-3xl font-black tracking-tight uppercase">{title}</h1>
</div>
