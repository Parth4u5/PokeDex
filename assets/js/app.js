/**
 * Shared layout shell (Header, Mobile Drawer, Footer) and Toast Notifications.
 */
(function () {
    const body = document.body;
    const root = body.dataset.root || '.';
    const active = body.dataset.active || '';
    const layout = body.dataset.layout || 'public';

    const publicLinks = [
        { id: 'home', label: 'Home', href: `${root}/index.html` },
        { id: 'game', label: 'Play Game', href: `${root}/pages/game.html` },
        { id: 'pokedex', label: 'Pokédex', href: `${root}/pages/pokedex.html` },
        { id: 'leaderboard', label: 'Leaderboard', href: `${root}/pages/leaderboard.html` },
        { id: 'about', label: 'About', href: `${root}/pages/about.html` },
        { id: 'admin', label: 'Admin Panel', href: `${root}/pages/admin/dashboard.html` },
    ];

    let currentUser = null;
    let siteSettings = { siteName: 'PokéPuzzle', maintenanceMode: false, welcomeMessage: '' };
    try {
        const rawUser = localStorage.getItem('pokepuzzle_current_user');
        currentUser = rawUser ? JSON.parse(rawUser) : null;
        const rawSettings = localStorage.getItem('pokepuzzle_settings');
        if (rawSettings) siteSettings = { ...siteSettings, ...JSON.parse(rawSettings) };
    } catch {
        currentUser = null;
    }

    const adminLinks = [
        { id: 'dashboard', label: 'Dashboard', href: `${root}/pages/admin/dashboard.html` },
        { id: 'users', label: 'Manage Users', href: `${root}/pages/admin/users.html` },
        { id: 'puzzles', label: 'Manage Puzzles', href: `${root}/pages/admin/puzzles.html` },
        { id: 'leaderboard', label: 'Leaderboard', href: `${root}/pages/admin/leaderboard.html` },
        { id: 'settings', label: 'Settings', href: `${root}/pages/admin/settings.html` },
        { id: 'site', label: 'View Site', href: `${root}/index.html` },
    ];

    const links = layout === 'admin' ? adminLinks : publicLinks;
    const brandBase = siteSettings.siteName || 'PokéPuzzle';
    const brandText = layout === 'admin' ? `${brandBase} Admin` : brandBase;
    const brandHref = layout === 'admin' ? `${root}/pages/admin/dashboard.html` : `${root}/index.html`;

    const navLinkHtml = (link, isMobile = false) => {
        const isActive = link.id === active;
        const base = isMobile
            ? 'block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors'
            : 'px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap';
        const state = isActive
            ? 'bg-poke-yellow text-poke-dark font-bold'
            : 'text-white hover:bg-poke-yellow hover:text-poke-dark';
        return `<a href="${link.href}" class="${base} ${state}">${link.label}</a>`;
    };

    const authHtml = (isMobile = false) => {
        if (layout === 'admin') return '';
        if (currentUser) {
            const cls = isMobile
                ? 'flex items-center justify-between px-4 py-2.5 rounded-lg bg-poke-blue/40 text-white text-sm'
                : 'flex items-center gap-2 ml-2 pl-3 border-l border-poke-blue/60 text-sm';
            return `
                <div class="${cls}">
                    <span class="text-poke-yellow font-bold truncate max-w-[120px]">${currentUser.username}</span>
                    <button type="button" data-logout-btn
                        class="px-2.5 py-1 rounded bg-poke-red text-white text-xs font-bold hover:bg-poke-red-dark transition-colors">
                        Logout
                    </button>
                </div>
            `;
        }
        return navLinkHtml({ id: 'login', label: 'Login', href: `${root}/pages/login.html` }, isMobile);
    };

    const headerEl = document.getElementById('site-header');
    const mainTarget = document.querySelector('main');
    if (mainTarget && !mainTarget.id) {
        mainTarget.id = 'main-content';
    }
    if (headerEl) {
        headerEl.className = 'bg-poke-dark/95 backdrop-blur-sm border-b-4 border-poke-yellow sticky top-0 z-50 shadow-md';
        headerEl.innerHTML = `
            <a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-poke-yellow text-poke-dark font-bold px-3 py-2 rounded-md">
                Skip to main content
            </a>
            <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between h-16">
                    <a href="${brandHref}" class="font-pixel text-poke-yellow text-base sm:text-xl tracking-tight hover:opacity-90 transition-opacity">
                        ${brandText}
                    </a>
                    <nav class="hidden md:flex items-center gap-1.5" aria-label="Main navigation">
                        ${links.map((l) => navLinkHtml(l, false)).join('')}
                        ${authHtml(false)}
                    </nav>
                    <button id="mobile-menu-btn" type="button"
                        class="md:hidden inline-flex items-center justify-center p-2 rounded-md text-poke-yellow hover:bg-poke-blue focus:outline-none focus:ring-2 focus:ring-poke-yellow"
                        aria-controls="mobile-menu" aria-expanded="false" aria-label="Toggle navigation menu">
                        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>
                <nav id="mobile-menu" class="hidden md:hidden pb-4 pt-2 border-t border-poke-blue/60 space-y-1" aria-label="Mobile navigation">
                    ${links.map((l) => navLinkHtml(l, true)).join('')}
                    ${authHtml(true)}
                </nav>
            </div>
        `;

        headerEl.querySelectorAll('[data-logout-btn]').forEach((btn) => {
            btn.addEventListener('click', () => {
                localStorage.removeItem('pokepuzzle_current_user');
                window.location.href = `${root}/index.html`;
            });
        });

        const menuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');
        if (menuBtn && mobileMenu) {
            menuBtn.addEventListener('click', () => {
                const isOpen = !mobileMenu.classList.contains('hidden');
                mobileMenu.classList.toggle('hidden', isOpen);
                menuBtn.setAttribute('aria-expanded', String(!isOpen));
            });
        }
    }

    const footerEl = document.getElementById('site-footer');
    if (footerEl) {
        footerEl.className = 'bg-poke-dark/95 text-white text-center py-6 mt-auto border-t-4 border-poke-yellow';
        const suffix = layout === 'admin'
            ? 'Admin Panel.'
            : 'All rights reserved. Not affiliated with Nintendo or The Pokémon Company.';
        footerEl.innerHTML = `
            <div class="max-w-6xl mx-auto px-4 text-sm text-white/90">
                <p>&copy; 2026 Pokémon Puzzle Game. ${suffix}</p>
            </div>
        `;
    }

    // Apply site settings (welcome message & maintenance mode)
    const welcomeEl = document.getElementById('home-welcome-message');
    if (welcomeEl && siteSettings.welcomeMessage) {
        welcomeEl.textContent = siteSettings.welcomeMessage;
    }

    if (layout === 'public' && active === 'game' && siteSettings.maintenanceMode) {
        const mainEl = document.querySelector('main');
        if (mainEl) {
            mainEl.innerHTML = `
                <div class="max-w-xl mx-auto px-4">
                    <section class="bg-white/95 border-4 border-poke-red rounded-2xl p-8 shadow-2xl text-center space-y-4">
                        <h1 class="font-pixel text-poke-red text-xl">Under Maintenance</h1>
                        <p class="text-slate-600">The PokéPuzzle game arena is temporarily closed for maintenance. Please check back soon!</p>
                        <div class="flex justify-center gap-3 pt-2">
                            <a href="${root}/index.html" class="bg-poke-yellow text-poke-dark font-pixel text-xs px-5 py-3 rounded-lg shadow-pixel">Back Home</a>
                            <a href="${root}/pages/pokedex.html" class="bg-poke-blue text-white font-pixel text-xs px-5 py-3 rounded-lg">View Pokédex</a>
                        </div>
                    </section>
                </div>
            `;
        }
    }

    // Global Toast Utility
    window.showToast = function (message, type = 'info') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none';
            document.body.appendChild(container);
        }

        const palette = {
            success: 'bg-emerald-600 border-emerald-300 text-white',
            error: 'bg-poke-red border-red-300 text-white',
            info: 'bg-poke-dark border-poke-yellow text-white',
        };

        const toast = document.createElement('div');
        toast.setAttribute('role', 'status');
        toast.className = `pointer-events-auto rounded-xl border-2 px-4 py-3 shadow-xl text-sm font-medium transition-all duration-300 ${palette[type] || palette.info}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('opacity-0', 'translate-y-2');
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    };
})();
