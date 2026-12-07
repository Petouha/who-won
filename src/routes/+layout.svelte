<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import Logo from '#lib/components/Logo.svelte';
	import type { LayoutProps } from './$types';
	import Soccer from '~icons/mdi/soccer';
	import Podium from '~icons/mdi/podium';
	import History from '~icons/mdi/history';
	import Players from '~icons/mdi/account-group';
	import Swords from '~icons/mdi/sword-cross';
	import Dice from '~icons/mdi/dice-multiple';
	import Logout from '~icons/mdi/logout';

	let { data, children }: LayoutProps = $props();

	const links = [
		{ href: '/leaderboard', label: 'Classement', icon: Podium },
		{ href: '/match/new', label: 'Match', icon: Soccer, primary: true },
		{ href: '/history', label: 'Historique', icon: History },
		{ href: '/players', label: 'Joueurs', icon: Players, more: true },
		{ href: '/h2h', label: 'Face-à-face', icon: Swords, more: true },
		{ href: '/randomizer', label: 'Aléatoire', icon: Dice, more: true }
	];
	const active = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));
	let moreOpen = $state(false);
</script>

<svelte:head><title>Who Won</title></svelte:head>

{#if data.authed}
	<header class="bg-secondary sticky top-0 z-20 border-b-4">
		<div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
			<a href="/" class="shrink-0 pr-1" aria-label="Who Won, accueil"><Logo size={19} /></a>
			<nav aria-label="Principal" class="hidden gap-1.5 md:flex lg:gap-2">
				{#each links as l}
					{@const Icon = l.icon}
					<Button href={l.href} size="sm" variant={l.primary ? 'default' : active(l.href) ? 'outline' : 'ghost'} aria-current={active(l.href) ? 'page' : undefined} class={active(l.href) && !l.primary ? 'bg-background' : ''} aria-label={l.label} title={l.label}><Icon class="size-4" aria-hidden="true" /><span class="hidden xl:inline">{l.label}</span></Button>
				{/each}
			</nav>
			<form method="POST" action="/logout" class="flex items-center gap-2">
				{#if data.me}<span class="hidden text-sm font-semibold sm:inline">{data.me.name}</span>{/if}
				<Button type="submit" size="sm" variant="outline" class="bg-background" aria-label="Quitter"><Logout class="size-4" aria-hidden="true" /><span class="hidden xl:inline">Quitter</span></Button>
			</form>
		</div>
	</header>
{/if}

<main class={data.authed ? 'mx-auto max-w-5xl px-4 pt-6 pb-28 md:pb-12' : ''}>{@render children()}</main>

{#if data.authed}
	<nav aria-label="Principal" class="bg-secondary fixed inset-x-0 bottom-0 z-20 grid grid-flow-col auto-cols-fr border-t-4 pb-[env(safe-area-inset-bottom)] md:hidden">
		{#each links.filter((l) => !l.more) as l}
			{@const Icon = l.icon}
			<a href={l.href} aria-current={active(l.href) ? 'page' : undefined}
				class="border-foreground/0 px-0.5 py-2.5 text-center text-[0.68rem] font-bold tracking-tight uppercase {active(l.href) ? 'bg-primary border-x-2 border-x-foreground' : ''} {l.primary && !active(l.href) ? 'bg-background' : ''}"><Icon class="mx-auto mb-0.5 size-5" aria-hidden="true" />{l.label}</a>
		{/each}
		<button type="button" onclick={() => (moreOpen = !moreOpen)} aria-expanded={moreOpen} aria-label="Plus"
			class="border-foreground/0 px-0.5 py-2.5 text-center text-[0.68rem] font-bold tracking-tight uppercase {moreOpen ? 'bg-primary border-x-2 border-x-foreground' : ''}">
			<svg class="mx-auto mb-0.5 size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>
			Plus
		</button>
	</nav>

	{#if moreOpen}
		<div class="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 mx-4 grid gap-2 md:hidden" role="menu">
			{#each links.filter((l) => l.more) as l}
				{@const Icon = l.icon}
				<a href={l.href} onclick={() => (moreOpen = false)} role="menuitem"
					class="bg-card flex items-center gap-3 rounded-md border-2 px-4 py-3 text-sm font-black uppercase shadow-md {active(l.href) ? 'bg-primary' : ''}">
					<Icon class="size-5" aria-hidden="true" />{l.label}
				</a>
			{/each}
		</div>
	{/if}
{/if}

<Toaster
	position="bottom-center"
	toastOptions={{
		style: 'width:100%;max-width:420px;background:transparent;border:none;box-shadow:none;padding:0;'
	}}
/>
