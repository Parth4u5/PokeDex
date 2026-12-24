import { getCaughtIds, getCachedPokemonMap } from './store.js';
import { loadFallbackPokemon, fetchPokemonById } from './pokeapi.js';

const TYPE_COLORS = {
    grass: 'bg-type-grass text-white',
    fire: 'bg-type-fire text-white',
    water: 'bg-type-water text-white',
    electric: 'bg-type-electric text-slate-900',
    psychic: 'bg-type-psychic text-white',
    normal: 'bg-type-normal text-white',
    poison: 'bg-purple-600 text-white',
    flying: 'bg-sky-400 text-slate-900',
    ghost: 'bg-indigo-700 text-white',
    dragon: 'bg-violet-700 text-white',
    fairy: 'bg-pink-400 text-slate-900',
    bug: 'bg-lime-600 text-white',
    rock: 'bg-amber-700 text-white',
    ground: 'bg-yellow-600 text-white',
    ice: 'bg-cyan-400 text-slate-900',
    fighting: 'bg-red-700 text-white',
    steel: 'bg-slate-400 text-slate-900',
    dark: 'bg-slate-800 text-white',
};

const state = {
    pokemonList: [],
    caughtIds: new Set(getCaughtIds()),
    search: '',
    typeFilter: 'all',
    statusFilter: 'all', // 'all' | 'caught' | 'uncaught'
    nextLoadId: 1,
};

const els = {
    grid: document.getElementById('pokedex-grid'),
    emptyState: document.getElementById('pokedex-empty'),
    searchInput: document.getElementById('pokedex-search'),
    statusSelect: document.getElementById('status-filter'),
    typePills: document.getElementById('type-pills'),
    caughtCounter: document.getElementById('caught-counter'),
    loadMoreBtn: document.getElementById('load-more-btn'),
    modal: document.getElementById('pokemon-modal'),
    modalClose: document.getElementById('modal-close'),
    modalBody: document.getElementById('modal-body'),
};

function mergeUniquePokemon(items) {
    const map = new Map(state.pokemonList.map((p) => [p.id, p]));
    items.forEach((p) => {
        if (p && p.id) map.set(p.id, p);
    });
    state.pokemonList = Array.from(map.values()).sort((a, b) => a.id - b.id);
}

function renderTypePills() {
    const types = ['all', 'grass', 'fire', 'water', 'electric', 'psychic', 'normal', 'poison', 'ghost', 'dragon'];
    els.typePills.innerHTML = types
        .map((t) => {
            const active = state.typeFilter === t;
            const cls = active
                ? 'bg-poke-yellow text-poke-dark border-poke-dark font-bold'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200';
            return `<button type="button" data-type="${t}" class="px-3 py-1.5 rounded-full text-xs uppercase border transition-colors ${cls}">${t}</button>`;
        })
        .join('');

    els.typePills.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.typeFilter = btn.dataset.type;
            renderTypePills();
            renderGrid();
        });
    });
}

function openModal(pokemon) {
    const isCaught = state.caughtIds.has(pokemon.id);
    const stats = pokemon.stats || { hp: 50, attack: 50, defense: 50, speed: 50 };
    const statRow = (label, val, color) => {
        const pct = Math.min(100, Math.round((val / 160) * 100));
        return `
            <div>
                <div class="flex justify-between text-xs font-bold mb-1">
                    <span class="text-slate-600">${label}</span>
                    <span class="text-poke-dark">${val}</span>
                </div>
                <div class="w-full bg-slate-200 rounded-full h-2.5">
                    <div class="${color} h-2.5 rounded-full" style="width: ${pct}%"></div>
                </div>
            </div>
        `;
    };

    els.modalBody.innerHTML = `
        <div class="text-center mb-4">
            <span class="text-xs font-pixel text-slate-400">#${String(pokemon.id).padStart(3, '0')}</span>
            <h2 class="font-pixel text-poke-dark text-xl mt-1">${pokemon.displayName}</h2>
            <p class="text-xs text-slate-500 mt-1">${pokemon.generation || 'Kanto'}</p>
            <img src="${pokemon.artwork}" alt="${pokemon.displayName}" class="w-44 h-44 mx-auto object-contain my-3">
            <div class="flex justify-center gap-2 mb-2">
                ${pokemon.types
                    .map((t) => `<span class="px-3 py-1 rounded-md text-xs font-bold uppercase ${TYPE_COLORS[t] || 'bg-slate-600 text-white'}">${t}</span>`)
                    .join('')}
            </div>
            <span class="inline-block text-xs font-bold px-2.5 py-1 rounded-full ${isCaught ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}">
                ${isCaught ? 'Caught in Game' : 'Not Caught Yet'}
            </span>
        </div>
        <div class="grid grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3 mb-4 text-center text-xs">
            <div>
                <span class="block text-slate-400 uppercase font-bold">Height</span>
                <span class="font-bold text-slate-700">${((pokemon.height || 5) / 10).toFixed(1)} m</span>
            </div>
            <div>
                <span class="block text-slate-400 uppercase font-bold">Weight</span>
                <span class="font-bold text-slate-700">${((pokemon.weight || 50) / 10).toFixed(1)} kg</span>
            </div>
        </div>
        <div class="space-y-2.5">
            ${statRow('HP', stats.hp, 'bg-emerald-500')}
            ${statRow('Attack', stats.attack, 'bg-poke-red')}
            ${statRow('Defense', stats.defense, 'bg-poke-blue')}
            ${statRow('Speed', stats.speed, 'bg-amber-500')}
        </div>
    `;
    els.modal.classList.remove('hidden');
    els.modal.classList.add('flex');
}

function closeModal() {
    els.modal.classList.add('hidden');
    els.modal.classList.remove('flex');
}

function renderGrid() {
    const query = state.search.toLowerCase().trim();
    const filtered = state.pokemonList.filter((p) => {
        const matchesSearch = !query || p.displayName.toLowerCase().includes(query) || String(p.id).includes(query);
        const matchesType = state.typeFilter === 'all' || p.types.includes(state.typeFilter);
        const isCaught = state.caughtIds.has(p.id);
        const matchesStatus =
            state.statusFilter === 'all' ||
            (state.statusFilter === 'caught' && isCaught) ||
            (state.statusFilter === 'uncaught' && !isCaught);
        return matchesSearch && matchesType && matchesStatus;
    });

    const caughtCount = state.pokemonList.filter((p) => state.caughtIds.has(p.id)).length;
    els.caughtCounter.textContent = `${caughtCount} / ${state.pokemonList.length} Caught`;

    els.grid.innerHTML = '';
    els.emptyState.classList.toggle('hidden', filtered.length > 0);

    filtered.forEach((p) => {
        const isCaught = state.caughtIds.has(p.id);
        const card = document.createElement('article');
        card.tabIndex = 0;
        card.className = 'bg-slate-50 border-2 border-poke-blue rounded-xl p-5 text-center cursor-pointer hover:-translate-y-1 hover:shadow-lg transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-poke-yellow';
        card.innerHTML = `
            <div class="flex items-center justify-between text-xs mb-2">
                <span class="font-pixel text-slate-400">#${String(p.id).padStart(3, '0')}</span>
                <span class="px-2 py-0.5 rounded-full font-bold ${isCaught ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}">
                    ${isCaught ? 'Caught' : 'Wild'}
                </span>
            </div>
            <img src="${p.artwork}" alt="${p.displayName}" loading="lazy" class="w-32 h-32 mx-auto object-contain">
            <h2 class="font-pixel text-poke-dark text-sm mt-3 mb-2">${p.displayName}</h2>
            <div class="flex flex-wrap justify-center gap-1.5">
                ${p.types
                    .map((t) => `<span class="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${TYPE_COLORS[t] || 'bg-slate-600 text-white'}">${t}</span>`)
                    .join('')}
            </div>
        `;
        card.addEventListener('click', () => openModal(p));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(p);
            }
        });
        els.grid.appendChild(card);
    });
}

async function loadMorePokemon() {
    els.loadMoreBtn.disabled = true;
    els.loadMoreBtn.textContent = 'Loading...';

    // Show loading skeleton cards
    const skeletons = [];
    for (let i = 0; i < 4; i++) {
        const sk = document.createElement('div');
        sk.className = 'bg-slate-100 border-2 border-slate-200 rounded-xl p-5 animate-pulse h-64';
        sk.innerHTML = '<div class="w-32 h-32 bg-slate-200 rounded-full mx-auto mb-4"></div><div class="h-4 bg-slate-200 rounded w-2/3 mx-auto mb-2"></div><div class="h-3 bg-slate-200 rounded w-1/3 mx-auto"></div>';
        els.grid.appendChild(sk);
        skeletons.push(sk);
    }

    const existingIds = new Set(state.pokemonList.map((p) => p.id));
    const batch = [];
    while (batch.length < 8 && state.nextLoadId <= 151) {
        if (!existingIds.has(state.nextLoadId)) {
            batch.push(fetchPokemonById(state.nextLoadId, '..'));
        }
        state.nextLoadId += 1;
    }
    const results = await Promise.all(batch);
    skeletons.forEach((sk) => sk.remove());
    mergeUniquePokemon(results);
    renderGrid();

    if (state.nextLoadId > 151) {
        els.loadMoreBtn.textContent = 'All 151 Kanto Loaded';
    } else {
        els.loadMoreBtn.disabled = false;
        els.loadMoreBtn.textContent = 'Load More from PokéAPI';
    }
}

// Event Listeners
els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderGrid();
});

els.statusSelect.addEventListener('change', (e) => {
    state.statusFilter = e.target.value;
    renderGrid();
});

els.loadMoreBtn.addEventListener('click', loadMorePokemon);
els.modalClose.addEventListener('click', closeModal);
els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) closeModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Initialize
(async function init() {
    const fallback = await loadFallbackPokemon('..');
    const cached = Object.values(getCachedPokemonMap());
    mergeUniquePokemon([...fallback, ...cached]);
    renderTypePills();
    renderGrid();
})();
