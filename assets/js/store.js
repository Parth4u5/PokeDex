/**
 * LocalStorage data layer for PokéPuzzle.
 * Keeps all persistence isolated so it can later be swapped for a REST API.
 */
const KEYS = {
    CAUGHT: 'pokepuzzle_caught',
    BEST_SCORE: 'pokepuzzle_best_score',
    LEADERBOARD: 'pokepuzzle_leaderboard',
    POKE_CACHE: 'pokepuzzle_poke_cache',
    PUZZLES: 'pokepuzzle_puzzles',
    USERS: 'pokepuzzle_users',
    CURRENT_USER: 'pokepuzzle_current_user',
    GAMES_PLAYED: 'pokepuzzle_games_played',
    SETTINGS: 'pokepuzzle_settings',
};

const DEFAULT_PUZZLES = [
    { id: 1, name: 'Bulbasaur', artwork: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png', active: true },
    { id: 4, name: 'Charmander', artwork: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png', active: true },
    { id: 7, name: 'Squirtle', artwork: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png', active: true },
    { id: 25, name: 'Pikachu', artwork: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png', active: true },
];

const DEFAULT_USERS = [
    { id: 1, username: 'AshKetchum1', email: 'ash@email.com', password: 'password123', role: 'user', createdAt: '2026-09-15' },
    { id: 2, username: 'MistyFan', email: 'misty@email.com', password: 'password123', role: 'user', createdAt: '2026-09-14' },
    { id: 3, username: 'BrockSolid', email: 'brock@email.com', password: 'password123', role: 'user', createdAt: '2026-09-14' },
];

const DEFAULT_LEADERBOARD = [
    { id: 1, trainer: 'AshKetchum1', score: 9850, mode: 'Classic', date: '2026-10-01' },
    { id: 2, trainer: 'MistyFan', score: 9500, mode: 'Classic', date: '2026-10-02' },
    { id: 3, trainer: 'BrockSolid', score: 9210, mode: 'Blitz', date: '2026-10-03' },
    { id: 4, trainer: 'GaryOak', score: 9150, mode: 'Classic', date: '2026-10-04' },
    { id: 5, trainer: 'RocketGrunt89', score: 8800, mode: 'Multiple Choice', date: '2026-10-05' },
];

function readJson(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function writeJson(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignore storage quota errors gracefully
    }
}

export function getCaughtIds() {
    return readJson(KEYS.CAUGHT, []);
}

export function markCaught(id) {
    const caught = getCaughtIds();
    if (!caught.includes(id)) {
        caught.push(id);
        writeJson(KEYS.CAUGHT, caught);
    }
    return caught;
}

export function getBestScore() {
    return Number(localStorage.getItem(KEYS.BEST_SCORE) || 0);
}

export function updateBestScore(score) {
    const best = getBestScore();
    if (score > best) {
        localStorage.setItem(KEYS.BEST_SCORE, String(score));
        return score;
    }
    return best;
}

export function getLeaderboard() {
    const list = readJson(KEYS.LEADERBOARD, null);
    if (!list) {
        writeJson(KEYS.LEADERBOARD, DEFAULT_LEADERBOARD);
        return [...DEFAULT_LEADERBOARD];
    }
    return list;
}

export function addLeaderboardScore(trainer, score, mode = 'Classic') {
    if (!score || score <= 0) return getLeaderboard();
    const list = getLeaderboard();
    const entry = {
        id: Date.now(),
        trainer: trainer || 'GuestTrainer',
        score,
        mode,
        date: new Date().toISOString().slice(0, 10),
    };
    list.push(entry);
    list.sort((a, b) => b.score - a.score);
    const trimmed = list.slice(0, 50);
    writeJson(KEYS.LEADERBOARD, trimmed);
    return trimmed;
}

export function getGamesPlayed() {
    return Number(localStorage.getItem(KEYS.GAMES_PLAYED) || 0);
}

export function incrementGamesPlayed() {
    const count = getGamesPlayed() + 1;
    localStorage.setItem(KEYS.GAMES_PLAYED, String(count));
    return count;
}

export function updateLeaderboardScore(id, newScore) {
    const list = getLeaderboard().map((entry) =>
        entry.id === id ? { ...entry, score: Number(newScore) } : entry
    );
    list.sort((a, b) => b.score - a.score);
    writeJson(KEYS.LEADERBOARD, list);
    return list;
}

export function deleteLeaderboardScore(id) {
    const list = getLeaderboard().filter((entry) => entry.id !== id);
    writeJson(KEYS.LEADERBOARD, list);
    return list;
}

export function resetLeaderboard() {
    writeJson(KEYS.LEADERBOARD, DEFAULT_LEADERBOARD);
    return [...DEFAULT_LEADERBOARD];
}

export function updateUser(id, updates) {
    const users = getUsers().map((u) => (u.id === id ? { ...u, ...updates } : u));
    writeJson(KEYS.USERS, users);
    return users;
}

export function deleteUser(id) {
    const users = getUsers().filter((u) => u.id !== id);
    writeJson(KEYS.USERS, users);
    return users;
}

export function getCustomPuzzles() {
    const list = readJson(KEYS.PUZZLES, null);
    if (!list) {
        writeJson(KEYS.PUZZLES, DEFAULT_PUZZLES);
        return [...DEFAULT_PUZZLES];
    }
    return list;
}

export function addCustomPuzzle({ name, artwork }) {
    const list = getCustomPuzzles();
    const item = {
        id: Date.now(),
        name: name.trim(),
        artwork: artwork.trim(),
        active: true,
    };
    list.push(item);
    writeJson(KEYS.PUZZLES, list);
    return list;
}

export function togglePuzzleActive(id) {
    const list = getCustomPuzzles().map((p) => (p.id === id ? { ...p, active: !p.active } : p));
    writeJson(KEYS.PUZZLES, list);
    return list;
}

export function deleteCustomPuzzle(id) {
    const list = getCustomPuzzles().filter((p) => p.id !== id);
    writeJson(KEYS.PUZZLES, list);
    return list;
}

export function saveSettings(settings) {
    const merged = { ...getSettings(), ...settings };
    writeJson(KEYS.SETTINGS, merged);
    return merged;
}

export function getCurrentUser() {
    return readJson(KEYS.CURRENT_USER, null);
}

export function getUsers() {
    const users = readJson(KEYS.USERS, null);
    if (!users) {
        writeJson(KEYS.USERS, DEFAULT_USERS);
        return [...DEFAULT_USERS];
    }
    return users;
}

export function registerUser({ username, email, password }) {
    const users = getUsers();
    const exists = users.some(
        (u) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
        return { ok: false, error: 'Username or email is already registered.' };
    }
    const newUser = {
        id: Date.now(),
        username,
        email,
        password,
        role: 'user',
        createdAt: new Date().toISOString().slice(0, 10),
    };
    users.push(newUser);
    writeJson(KEYS.USERS, users);
    const sessionUser = { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role };
    writeJson(KEYS.CURRENT_USER, sessionUser);
    return { ok: true, user: sessionUser };
}

export function loginUser(username, password) {
    const users = getUsers();
    const found = users.find(
        (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    if (!found) {
        return { ok: false, error: 'Invalid username or password.' };
    }
    const sessionUser = { id: found.id, username: found.username, email: found.email, role: found.role };
    writeJson(KEYS.CURRENT_USER, sessionUser);
    return { ok: true, user: sessionUser };
}

export function logoutUser() {
    localStorage.removeItem(KEYS.CURRENT_USER);
}

export function getCachedPokemonMap() {
    return readJson(KEYS.POKE_CACHE, {});
}

export function cachePokemon(pokemon) {
    if (!pokemon || !pokemon.id) return;
    const map = getCachedPokemonMap();
    map[pokemon.id] = pokemon;
    writeJson(KEYS.POKE_CACHE, map);
}

export function getSettings() {
    return readJson(KEYS.SETTINGS, {
        siteName: 'PokéPuzzle',
        maintenanceMode: false,
        welcomeMessage: 'Test your Pokémon knowledge! Can you guess the Pokémon from its shadow?',
    });
}
