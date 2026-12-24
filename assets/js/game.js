import {
    getBestScore,
    updateBestScore,
    markCaught,
    getCaughtIds,
    addLeaderboardScore,
    incrementGamesPlayed,
    getCurrentUser,
} from './store.js';
import { getRandomPokemon, getChoiceOptions } from './pokeapi.js';

const state = {
    mode: 'classic', // 'classic' | 'choice'
    region: 'kanto', // 'kanto' | 'all' | 'blitz'
    currentPokemon: null,
    score: 0,
    streak: 0,
    bestScore: getBestScore(),
    roundResolved: false,
    hintsUsed: new Set(),
    blitzSeconds: 60,
    blitzTimerId: null,
    blitzActive: false,
};

const els = {
    modeClassic: document.getElementById('mode-classic'),
    modeChoice: document.getElementById('mode-choice'),
    regionSelect: document.getElementById('region-select'),
    scoreVal: document.getElementById('stat-score'),
    streakVal: document.getElementById('stat-streak'),
    bestVal: document.getElementById('stat-best'),
    caughtVal: document.getElementById('stat-caught'),
    timerWrap: document.getElementById('timer-wrap'),
    timerVal: document.getElementById('stat-timer'),
    image: document.getElementById('pokemon-image'),
    loading: document.getElementById('pokemon-loading'),
    hintOutput: document.getElementById('hint-output'),
    resultMsg: document.getElementById('result-message'),
    classicForm: document.getElementById('guess-form'),
    guessInput: document.getElementById('guess-input'),
    choiceGrid: document.getElementById('choice-grid'),
    hintTypeBtn: document.getElementById('hint-type'),
    hintLetterBtn: document.getElementById('hint-letter'),
    hintGenBtn: document.getElementById('hint-gen'),
    skipBtn: document.getElementById('skip-btn'),
    nextBtn: document.getElementById('next-btn'),
    saveScoreBtn: document.getElementById('save-score-btn'),
};

function normalizeGuess(text) {
    return text.toLowerCase().trim().replace(/[\s_]+/g, '-');
}

function updateStatsUI() {
    els.scoreVal.textContent = state.score;
    const multiplier = Math.min(3, 1 + Math.floor(state.streak / 3) * 0.5);
    els.streakVal.textContent = `${state.streak} (x${multiplier})`;
    els.bestVal.textContent = state.bestScore;
    els.caughtVal.textContent = getCaughtIds().length;
    els.timerVal.textContent = `${state.blitzSeconds}s`;
}

function setMode(mode) {
    state.mode = mode;
    const activeClasses = 'bg-poke-yellow text-poke-dark font-bold shadow-pixel';
    const inactiveClasses = 'bg-slate-100 text-slate-600 hover:bg-slate-200';

    els.modeClassic.className = `px-4 py-2 rounded-lg text-xs font-pixel transition-all ${mode === 'classic' ? activeClasses : inactiveClasses}`;
    els.modeChoice.className = `px-4 py-2 rounded-lg text-xs font-pixel transition-all ${mode === 'choice' ? activeClasses : inactiveClasses}`;

    els.classicForm.classList.toggle('hidden', mode !== 'classic');
    els.choiceGrid.classList.toggle('hidden', mode !== 'choice');

    if (mode === 'choice' && state.currentPokemon && !state.roundResolved) {
        renderChoices();
    }
}

function stopBlitzTimer() {
    if (state.blitzTimerId) {
        clearInterval(state.blitzTimerId);
        state.blitzTimerId = null;
    }
    state.blitzActive = false;
}

function startBlitzTimer() {
    stopBlitzTimer();
    state.blitzSeconds = 60;
    state.blitzActive = true;
    state.score = 0;
    state.streak = 0;
    updateStatsUI();

    state.blitzTimerId = setInterval(() => {
        state.blitzSeconds -= 1;
        updateStatsUI();
        if (state.blitzSeconds <= 0) {
            stopBlitzTimer();
            state.roundResolved = true;
            revealPokemon();
            const user = getCurrentUser();
            const trainer = user?.username || 'GuestTrainer';
            if (state.score > 0) {
                addLeaderboardScore(trainer, state.score, 'Timed Blitz');
            }
            els.resultMsg.textContent = `Time's up! Final Blitz Score: ${state.score}`;
            els.resultMsg.className = 'min-h-[1.75rem] font-bold text-lg mb-4 text-poke-blue';
            window.showToast?.(`Blitz finished! Score ${state.score} saved.`, 'success');
        }
    }, 1000);
}

function revealPokemon() {
    els.image.classList.remove('pokemon-silhouette');
    els.image.classList.add('pokemon-revealed');
}

function hidePokemon() {
    els.image.classList.remove('pokemon-revealed');
    els.image.classList.add('pokemon-silhouette');
}

async function renderChoices() {
    const region = state.region === 'all' ? 'all' : 'kanto';
    const options = await getChoiceOptions(state.currentPokemon, region, 4, '..');
    els.choiceGrid.innerHTML = '';
    options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = opt.displayName;
        btn.className = 'px-4 py-3 bg-slate-50 border-2 border-poke-blue rounded-xl font-bold text-poke-dark hover:bg-poke-yellow hover:border-poke-dark transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-poke-yellow';
        btn.addEventListener('click', () => handleGuess(opt.name, btn));
        els.choiceGrid.appendChild(btn);
    });
}

async function loadNextRound() {
    state.roundResolved = false;
    state.hintsUsed.clear();
    els.hintOutput.textContent = '';
    els.resultMsg.textContent = '';
    els.guessInput.value = '';
    els.nextBtn.classList.add('hidden');
    els.skipBtn.classList.remove('hidden');

    [els.hintTypeBtn, els.hintLetterBtn, els.hintGenBtn].forEach((b) => {
        b.disabled = false;
        b.classList.remove('opacity-50', 'cursor-not-allowed');
    });

    hidePokemon();
    els.loading.classList.remove('hidden');
    els.image.classList.add('opacity-0');

    const regionArg = state.region === 'all' ? 'all' : 'kanto';
    const pokemon = await getRandomPokemon(regionArg, state.currentPokemon?.id, '..');
    state.currentPokemon = pokemon;

    els.image.src = pokemon.artwork;
    els.image.alt = 'Mystery Pokémon Silhouette';
    els.image.onload = () => {
        els.loading.classList.add('hidden');
        els.image.classList.remove('opacity-0');
    };

    if (state.mode === 'choice') {
        await renderChoices();
    } else {
        els.guessInput.focus();
    }
}

function handleGuess(rawGuess, clickedBtn = null) {
    if (state.roundResolved || !state.currentPokemon) return;

    const guess = normalizeGuess(rawGuess);
    if (!guess) {
        window.showToast?.('Enter a Pokémon name first!', 'info');
        return;
    }

    if (guess === state.currentPokemon.name) {
        state.roundResolved = true;
        revealPokemon();
        state.streak += 1;

        const basePoints = state.mode === 'classic' ? 100 : 60;
        const multiplier = Math.min(3, 1 + Math.floor((state.streak - 1) / 3) * 0.5);
        const hintPenalty = state.hintsUsed.size * 15;
        const earned = Math.max(10, Math.round(basePoints * multiplier) - hintPenalty);

        state.score += earned;
        state.bestScore = updateBestScore(state.score);
        markCaught(state.currentPokemon.id);
        incrementGamesPlayed();
        updateStatsUI();

        els.resultMsg.textContent = `Correct! It's ${state.currentPokemon.displayName}! (+${earned} pts)`;
        els.resultMsg.className = 'min-h-[1.75rem] font-bold text-lg mb-4 text-emerald-600';

        if (clickedBtn) {
            clickedBtn.classList.remove('bg-slate-50', 'border-poke-blue');
            clickedBtn.classList.add('bg-emerald-500', 'text-white', 'border-emerald-700');
        }

        els.skipBtn.classList.add('hidden');
        els.nextBtn.classList.remove('hidden');

        if (state.blitzActive) {
            setTimeout(() => {
                if (state.blitzActive) loadNextRound();
            }, 900);
        }
    } else {
        state.streak = 0;
        updateStatsUI();
        els.resultMsg.textContent = 'Not quite! Try again or use a hint.';
        els.resultMsg.className = 'min-h-[1.75rem] font-bold text-lg mb-4 text-poke-red';

        if (clickedBtn) {
            clickedBtn.disabled = true;
            clickedBtn.classList.add('bg-red-100', 'border-poke-red', 'text-poke-red', 'opacity-60');
        }
    }
}

function useHint(type, btn) {
    if (state.roundResolved || !state.currentPokemon || state.hintsUsed.has(type)) return;
    state.hintsUsed.add(type);
    btn.disabled = true;
    btn.classList.add('opacity-50', 'cursor-not-allowed');

    const p = state.currentPokemon;
    const hints = [];
    if (state.hintsUsed.has('type')) hints.push(`Type: ${p.types.map((t) => t.toUpperCase()).join(' / ')}`);
    if (state.hintsUsed.has('letter')) hints.push(`Starts with: "${p.displayName.charAt(0)}" (${p.displayName.length} chars)`);
    if (state.hintsUsed.has('gen')) hints.push(`Era: ${p.generation} (#${p.id})`);

    els.hintOutput.textContent = hints.join('  •  ');
}

// Event Listeners
els.modeClassic.addEventListener('click', () => setMode('classic'));
els.modeChoice.addEventListener('click', () => setMode('choice'));

els.regionSelect.addEventListener('change', (e) => {
    state.region = e.target.value;
    const isBlitz = state.region === 'blitz';
    els.timerWrap.classList.toggle('hidden', !isBlitz);
    if (isBlitz) {
        startBlitzTimer();
    } else {
        stopBlitzTimer();
    }
    loadNextRound();
});

els.classicForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleGuess(els.guessInput.value);
});

els.hintTypeBtn.addEventListener('click', () => useHint('type', els.hintTypeBtn));
els.hintLetterBtn.addEventListener('click', () => useHint('letter', els.hintLetterBtn));
els.hintGenBtn.addEventListener('click', () => useHint('gen', els.hintGenBtn));

els.skipBtn.addEventListener('click', () => {
    if (!state.currentPokemon || state.roundResolved) return;
    state.roundResolved = true;
    state.streak = 0;
    revealPokemon();
    updateStatsUI();
    els.resultMsg.textContent = `Skipped! It was ${state.currentPokemon.displayName}.`;
    els.resultMsg.className = 'min-h-[1.75rem] font-bold text-lg mb-4 text-slate-600';
    els.skipBtn.classList.add('hidden');
    els.nextBtn.classList.remove('hidden');
});

els.nextBtn.addEventListener('click', () => loadNextRound());

els.saveScoreBtn.addEventListener('click', () => {
    if (state.score <= 0) {
        window.showToast?.('Score some points before saving to the leaderboard!', 'info');
        return;
    }
    const user = getCurrentUser();
    const trainer = user?.username || 'GuestTrainer';
    const modeLabel = state.region === 'blitz' ? 'Timed Blitz' : state.mode === 'choice' ? 'Multiple Choice' : 'Classic';
    addLeaderboardScore(trainer, state.score, modeLabel);
    window.showToast?.(`Saved ${state.score} pts for ${trainer}!`, 'success');
});

// Initialize Game
updateStatsUI();
setMode('classic');
loadNextRound();
