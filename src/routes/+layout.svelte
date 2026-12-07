<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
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
	import Menu from '~icons/mdi/menu';
	import Close from '~icons/mdi/close';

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

	// Mode de nav mobile à tester : ?nav=drawer | hybrid (défaut: hybrid)
	const navMode = $derived(page.url.searchParams.get('nav') === 'drawer' ? 'drawer' : 'hybrid');
	const setNav = (m: string) => {
		const u = new URL(page.url.href);
		u.searchParams.set('nav', m);
		goto(u.pathname + u.search);
	};

	let menuOpen = $state(false);
	$effect(() => { menuOpen = false; });
</script>

<svelte:head><title>Who Won</title></svelte:head>

{#if data.authed}
	<header class="bg-secondary sticky top-0 z-20 border-b-4">
		<div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
			<div class="flex items-center gap-2">
				{#if navMode === 'drawer'}
					<button type="button" onclick={() => (menuOpen = true)} aria-expanded={menuOpen} aria-label="Menu"
						class="bg-background grid size-10 place-items-center rounded-md border-2 shadow-xs md:hidden">
						<Menu class="size-6" aria-hidden="true" />
					</button>
				{/if}
				<a href="/" class="shrink-0 pr-1" aria-label="Who Won, accueil"><Logo size={19} /></a>
			</div>
			<nav aria-label="Principal" class="hidden gap-1.5 md:flex lg:gap-2">
				{#each links as l}
					{@const Icon = l.icon}
					<Button href={l.href} size="sm" variant={l.primary ? 'default' : active(l.href) ? 'outline' : 'ghost'} aria-current={active(l.href) ? 'page' : undefined} class={active(l.href) && !l.primary ? 'bg-background' : ''} aria-label={l.label} title={l.label}><Icon class="size-4" aria-hidden="true" /><span class="hidden xl:inline">{l.label}</span></Button>
				{/each}
			</nav>
			<div class="flex items-center gap-2">
				<div class="flex gap-1 md:hidden" aria-label="Changer de style de menu">
					{#each [['drawer','▤'],['hybrid','⊞']] as [m, icon]}
						<button type="button" onclick={() => setNav(m)} aria-label="Mode {m}"
							class="grid size-8 place-items-center rounded-sm border-2 text-xs font-black {navMode === m ? 'bg-primary' : 'bg-background'}">{icon}</button>
					{/each}
				</div>
				<form method="POST" action="/logout" class="flex items-center gap-2">
					{#if data.me}<span class="hidden text-sm font-semibold sm:inline">{data.me.name}</span>{/if}
					<Button type="submit" size="sm" variant="outline" class="bg-background" aria-label="Quitter"><Logout class="size-4" aria-hidden="true" /><span class="hidden xl:inline">Quitter</span></Button>
				</form>
			</div>
		</div>
	</header>
{/if}

<main class={data.authed ? 'mx-auto max-w-5xl px-4 pt-6 pb-28 md:pb-12' : ''}>{@render children()}</main>

{#if data.authed}
	<!-- Backdrop + drawer animé (toujours dans le DOM, toggle par classe) -->
	<div class="nav-backdrop fixed inset-0 z-30 bg-foreground/50 md:hidden {menuOpen ? 'opened' : ''}"
		onclick={() => (menuOpen = false)} aria-hidden="true" style="pointer-events: {menuOpen ? 'auto' : 'none'}"></div>
	<aside
		class="nav-drawer bg-background fixed top-0 bottom-0 z-40 flex w-72 max-w-[85vw] flex-col border-4 shadow-lg md:hidden {navMode === 'drawer' ? 'left-0 border-r-4 border-l-0' : 'right-0 border-l-4 border-r-0'} {menuOpen ? 'opened' : ''}"
		role="dialog" aria-label="Menu" aria-hidden={!menuOpen}
	>
		<div class="bg-secondary flex items-center justify-between border-b-4 px-4 py-3">
			{#if navMode === 'drawer'}<Logo size={16} />{:else}<span class="font-black uppercase">Plus</span>{/if}
			<button type="button" onclick={() => (menuOpen = false)} aria-label="Fermer" class="bg-background grid size-9 place-items-center rounded-md border-2" tabindex={menuOpen ? 0 : -1}><Close class="size-5" aria-hidden="true" /></button>
		</div>
		<nav class="grid gap-1 p-3" aria-label="Principal">
			{#each (navMode === 'drawer' ? links : links.filter((l) => l.more)) as l, i}
				{@const Icon = l.icon}
				<a href={l.href} onclick={() => (menuOpen = false)} aria-current={active(l.href) ? 'page' : undefined} tabindex={menuOpen ? 0 : -1}
					class="nav-item flex items-center gap-3 rounded-md border-2 px-4 py-3 text-base font-black uppercase shadow-xs {active(l.href) || l.primary ? 'bg-primary' : 'bg-card'}"
					style="--stagger: {i * 50}ms">
					<Icon class="size-6" aria-hidden="true" />{l.label}
				</a>
			{/each}
		</nav>
	</aside>

	<!-- HYBRID : bottom nav 3 onglets + bouton Plus -->
	{#if navMode === 'hybrid'}
		<nav aria-label="Principal" class="bg-secondary fixed inset-x-0 bottom-0 z-20 grid grid-flow-col auto-cols-fr border-t-4 pb-[env(safe-area-inset-bottom)] md:hidden">
			{#each links.filter((l) => !l.more) as l}
				{@const Icon = l.icon}
				<a href={l.href} aria-current={active(l.href) ? 'page' : undefined}
					class="border-foreground/0 px-0.5 py-2.5 text-center text-[0.68rem] font-bold tracking-tight uppercase {active(l.href) ? 'bg-primary border-x-2 border-x-foreground' : ''} {l.primary && !active(l.href) ? 'bg-background' : ''}"><Icon class="mx-auto mb-0.5 size-5" aria-hidden="true" />{l.label}</a>
			{/each}
			<button type="button" onclick={() => (menuOpen = !menuOpen)} aria-expanded={menuOpen} aria-label="Plus"
				class="border-foreground/0 px-0.5 py-2.5 text-center text-[0.68rem] font-bold tracking-tight uppercase {menuOpen ? 'bg-primary border-x-2 border-x-foreground' : ''}">
				<Menu class="mx-auto mb-0.5 size-5" aria-hidden="true" />Plus
			</button>
		</nav>
	{/if}
{/if}

<Toaster
	position="bottom-center"
	toastOptions={{
		style: 'width:100%;max-width:420px;background:transparent;border:none;box-shadow:none;padding:0;'
	}}
/>

<style>
	/* Drawer : slide horizontal + fondu backdrop, courbe iOS-like */
	.nav-drawer {
		transform: translateX(var(--drawer-x, -100%));
		transition: transform 280ms cubic-bezier(0.32, 0.72, 0, 1);
		visibility: hidden;
	}
	.nav-drawer.right-0 { --drawer-x: 100%; }
	.nav-drawer.opened { transform: translateX(0); visibility: visible; }
	.nav-backdrop { visibility: hidden; }
	.nav-backdrop.opened { visibility: visible; }

	.nav-backdrop {
		opacity: 0;
		transition: opacity 200ms ease-out;
	}
	.nav-backdrop.opened { opacity: 1; }

	/* Items du menu : stagger subtil */
	.nav-item {
		opacity: 0;
		transform: translateX(var(--item-x, -12px));
		transition: opacity 200ms ease-out var(--stagger, 0ms), transform 250ms cubic-bezier(0.23, 1, 0.32, 1) var(--stagger, 0ms);
	}
	.nav-drawer.right-0 .nav-item { --item-x: 12px; }
	.nav-drawer.opened .nav-item { opacity: 1; transform: translateX(0); }

	@media (prefers-reduced-motion: reduce) {
		.nav-drawer, .nav-backdrop, .nav-item { transition-duration: 0.01ms !important; transition-delay: 0ms !important; }
		.nav-item { transform: none; opacity: 1; }
	}
</style>
