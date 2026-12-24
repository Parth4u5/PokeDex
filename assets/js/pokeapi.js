/**
 * PokéAPI client with localStorage caching and offline fallback dataset.
 */
import { getCachedPokemonMap, cachePokemon } from './store.js';

const POKEAPI_BASE = 'https://pokeapi.co/api/v2/pokemon';
let fallbackListCache = null;

function formatDisplayName(name) {
    return name
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function getGenerationLabel(id) {
    if (id <= 151) return 'Gen I (Kanto)';
    if (id <= 251) return 'Gen II (Johto)';
    if (id <= 386) return 'Gen III (Hoenn)';
    if (id <= 493) return 'Gen IV (Sinnoh)';
    if (id <= 649) return 'Gen V (Unova)';
    if (id <= 721) return 'Gen VI (Kalos)';
    if (id <= 809) return 'Gen VII (Alola)';
    return 'Gen VIII+ (Galar/Paldea)';
}

function normalizeApiPokemon(data) {
    const artwork =
        data.sprites?.other?.['official-artwork']?.front_default ||
        data.sprites?.front_default ||
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${data.id}.png`;

    const statMap = {};
    for (const s of data.stats || []) {
        statMap[s.stat.name] = s.base_stat;
    }

    return {
        id: data.id,
        name: data.name.toLowerCase(),
        displayName: formatDisplayName(data.name),
        types: (data.types || []).map((t) => t.type.name),
        generation: getGenerationLabel(data.id),
        height: data.height,
        weight: data.weight,
        artwork,
        stats: {
            hp: statMap.hp || 50,
            attack: statMap.attack || 50,
            defense: statMap.defense || 50,
            speed: statMap.speed || 50,
        },
    };
}

export async function loadFallbackPokemon(root = '..') {
    if (fallbackListCache) return fallbackListCache;
    try {
        const res = await fetch(`${root}/assets/data/fallback-pokemon.json`);
        if (!res.ok) throw new Error('Fallback fetch failed');
        fallbackListCache = await res.json();
        return fallbackListCache;
    } catch {
        return [
            {
                id: 1,
                name: 'bulbasaur',
                displayName: 'Bulbasaur',
                types: ['grass', 'poison'],
                generation: 'Gen I (Kanto)',
                height: 7,
                weight: 69,
                artwork: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
                stats: { hp: 45, attack: 49, defense: 49, speed: 45 },
            },
            {
                id: 25,
                name: 'pikachu',
                displayName: 'Pikachu',
                types: ['electric'],
                generation: 'Gen I (Kanto)',
                height: 4,
                weight: 60,
                artwork: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
                stats: { hp: 35, attack: 55, defense: 40, speed: 90 },
            },
        ];
    }
}

export async function fetchPokemonById(id, root = '..') {
    const cached = getCachedPokemonMap()[id];
    if (cached) return cached;

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`${POKEAPI_BASE}/${id}`, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const normalized = normalizeApiPokemon(data);
        cachePokemon(normalized);
        return normalized;
    } catch {
        const fallback = await loadFallbackPokemon(root);
        return fallback.find((p) => p.id === id) || fallback[Math.floor(Math.random() * fallback.length)];
    }
}

export async function getRandomPokemon(region = 'kanto', excludeId = null, root = '..') {
    const maxId = region === 'all' ? 898 : 151;
    let id;
    let attempts = 0;
    do {
        id = Math.floor(Math.random() * maxId) + 1;
        attempts += 1;
    } while (id === excludeId && attempts < 10);

    return fetchPokemonById(id, root);
}

export async function getChoiceOptions(correctPokemon, region = 'kanto', count = 4, root = '..') {
    const options = [correctPokemon];
    const usedIds = new Set([correctPokemon.id]);
    const fallback = await loadFallbackPokemon(root);

    // Try picking distractors from fallback/cache first for instant responsiveness, then API if needed
    const cachedList = Object.values(getCachedPokemonMap());
    const pool = [...cachedList, ...fallback].filter((p) => !usedIds.has(p.id));

    while (options.length < count && pool.length > 0) {
        const idx = Math.floor(Math.random() * pool.length);
        const pick = pool.splice(idx, 1)[0];
        if (!usedIds.has(pick.id)) {
            usedIds.add(pick.id);
            options.push(pick);
        }
    }

    while (options.length < count) {
        const rand = await getRandomPokemon(region, correctPokemon.id, root);
        if (!usedIds.has(rand.id)) {
            usedIds.add(rand.id);
            options.push(rand);
        } else {
            break;
        }
    }

    // Fisher-Yates shuffle
    for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
    }
    return options;
}
