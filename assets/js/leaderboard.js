import { getLeaderboard, getCurrentUser } from './store.js';

const els = {
    tbody: document.getElementById('leaderboard-body'),
    empty: document.getElementById('leaderboard-empty'),
    search: document.getElementById('leaderboard-search'),
    mode: document.getElementById('leaderboard-mode'),
    sort: document.getElementById('leaderboard-sort'),
};

function renderLeaderboard() {
    const currentUser = getCurrentUser();
    const query = els.search.value.toLowerCase().trim();
    const modeFilter = els.mode.value;
    const sortBy = els.sort.value;

    let list = getLeaderboard().filter((entry) => {
        const matchesSearch = !query || entry.trainer.toLowerCase().includes(query);
        const matchesMode = modeFilter === 'all' || entry.mode === modeFilter;
        return matchesSearch && matchesMode;
    });

    if (sortBy === 'recent') {
        list = [...list].sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.score - a.score);
    } else {
        list = [...list].sort((a, b) => b.score - a.score);
    }

    els.tbody.innerHTML = '';
    els.empty.classList.toggle('hidden', list.length > 0);

    list.forEach((entry, idx) => {
        const isCurrent = currentUser && entry.trainer.toLowerCase() === currentUser.username.toLowerCase();
        const tr = document.createElement('tr');
        tr.className = isCurrent
            ? 'bg-amber-100/80 font-semibold'
            : idx % 2 === 0
              ? 'bg-white hover:bg-amber-50/50'
              : 'bg-slate-50 hover:bg-amber-50/50';

        tr.innerHTML = `
            <td class="p-4 font-pixel text-poke-blue">${idx + 1}</td>
            <td class="p-4 font-medium">
                ${entry.trainer}
                ${isCurrent ? '<span class="ml-2 text-xs bg-poke-yellow text-poke-dark px-2 py-0.5 rounded-full font-bold">You</span>' : ''}
            </td>
            <td class="p-4"><span class="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">${entry.mode || 'Classic'}</span></td>
            <td class="p-4 font-bold text-poke-dark">${entry.score}</td>
            <td class="p-4 text-xs text-slate-500">${entry.date || '-'}</td>
        `;
        els.tbody.appendChild(tr);
    });
}

els.search.addEventListener('input', renderLeaderboard);
els.mode.addEventListener('change', renderLeaderboard);
els.sort.addEventListener('change', renderLeaderboard);

renderLeaderboard();
