import {
    getUsers,
    updateUser,
    deleteUser,
    getCustomPuzzles,
    addCustomPuzzle,
    togglePuzzleActive,
    deleteCustomPuzzle,
    getLeaderboard,
    updateLeaderboardScore,
    deleteLeaderboardScore,
    resetLeaderboard,
    getGamesPlayed,
    getSettings,
    saveSettings,
} from './store.js';

const page = document.body.dataset.active;

// === 1. Dashboard ===
if (page === 'dashboard') {
    const usersEl = document.getElementById('kpi-users');
    const puzzlesEl = document.getElementById('kpi-puzzles');
    const gamesEl = document.getElementById('kpi-games');
    const topEl = document.getElementById('kpi-top-score');

    const users = getUsers();
    const puzzles = getCustomPuzzles().filter((p) => p.active);
    const lb = getLeaderboard();

    if (usersEl) usersEl.textContent = users.length;
    if (puzzlesEl) puzzlesEl.textContent = puzzles.length;
    if (gamesEl) gamesEl.textContent = getGamesPlayed();
    if (topEl) topEl.textContent = lb[0]?.score ?? 0;
}

// === 2. Manage Users ===
if (page === 'users') {
    const tbody = document.getElementById('admin-users-body');
    const searchInput = document.getElementById('admin-users-search');
    const modal = document.getElementById('edit-user-modal');
    const editForm = document.getElementById('edit-user-form');
    const editCancel = document.getElementById('edit-user-cancel');

    const renderUsers = () => {
        const query = (searchInput?.value || '').toLowerCase().trim();
        const list = getUsers().filter(
            (u) => !query || u.username.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)
        );
        tbody.innerHTML = '';
        list.forEach((u, idx) => {
            const tr = document.createElement('tr');
            tr.className = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
            tr.innerHTML = `
                <td class="p-4 font-pixel text-poke-blue text-xs">${u.id}</td>
                <td class="p-4 font-medium">${u.username}</td>
                <td class="p-4 text-slate-600">${u.email}</td>
                <td class="p-4 text-xs text-slate-500">${u.createdAt || '-'}</td>
                <td class="p-4 flex flex-wrap gap-2">
                    <button type="button" data-edit="${u.id}" class="bg-poke-yellow text-poke-dark font-pixel text-xs px-3 py-1.5 rounded shadow-pixel hover:-translate-y-0.5 transition-all">Edit</button>
                    <button type="button" data-delete="${u.id}" class="bg-poke-red text-white font-pixel text-xs px-3 py-1.5 rounded shadow-pixel-red hover:-translate-y-0.5 transition-all">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('[data-edit]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const user = getUsers().find((u) => String(u.id) === btn.dataset.edit);
                if (!user) return;
                document.getElementById('edit-user-id').value = user.id;
                document.getElementById('edit-username').value = user.username;
                document.getElementById('edit-email').value = user.email;
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            });
        });

        tbody.querySelectorAll('[data-delete]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (!confirm('Delete this user?')) return;
                deleteUser(Number(btn.dataset.delete));
                window.showToast?.('User deleted.', 'info');
                renderUsers();
            });
        });
    };

    searchInput?.addEventListener('input', renderUsers);
    editCancel?.addEventListener('click', () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    });
    editForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = Number(document.getElementById('edit-user-id').value);
        const username = document.getElementById('edit-username').value.trim();
        const email = document.getElementById('edit-email').value.trim();
        if (!username || !email) return;
        updateUser(id, { username, email });
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        window.showToast?.('User updated!', 'success');
        renderUsers();
    });

    renderUsers();
}

// === 3. Manage Puzzles ===
if (page === 'puzzles') {
    const form = document.getElementById('add-puzzle-form');
    const nameInput = document.getElementById('pokename');
    const urlInput = document.getElementById('poke-img-url');
    const previewImg = document.getElementById('puzzle-preview');
    const tbody = document.getElementById('admin-puzzles-body');

    urlInput?.addEventListener('input', () => {
        const url = urlInput.value.trim();
        if (url) {
            previewImg.src = url;
            previewImg.classList.remove('hidden');
        } else {
            previewImg.classList.add('hidden');
        }
    });

    const renderPuzzles = () => {
        const list = getCustomPuzzles();
        tbody.innerHTML = '';
        list.forEach((p, idx) => {
            const tr = document.createElement('tr');
            tr.className = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
            tr.innerHTML = `
                <td class="p-4 font-pixel text-poke-blue text-xs">${p.id}</td>
                <td class="p-4 font-medium flex items-center gap-3">
                    <img src="${p.artwork}" alt="${p.name}" class="w-10 h-10 object-contain bg-slate-100 rounded p-1">
                    <span>${p.name}</span>
                </td>
                <td class="p-4">
                    <button type="button" data-toggle="${p.id}"
                        class="text-xs font-bold px-2.5 py-1 rounded-full ${p.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}">
                        ${p.active ? 'Active' : 'Disabled'}
                    </button>
                </td>
                <td class="p-4">
                    <button type="button" data-remove="${p.id}" class="bg-poke-red text-white font-pixel text-xs px-3 py-1.5 rounded shadow-pixel-red hover:-translate-y-0.5 transition-all">Remove</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('[data-toggle]').forEach((btn) => {
            btn.addEventListener('click', () => {
                togglePuzzleActive(Number(btn.dataset.toggle));
                renderPuzzles();
            });
        });

        tbody.querySelectorAll('[data-remove]').forEach((btn) => {
            btn.addEventListener('click', () => {
                deleteCustomPuzzle(Number(btn.dataset.remove));
                window.showToast?.('Puzzle removed.', 'info');
                renderPuzzles();
            });
        });
    };

    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();
        const artwork = urlInput.value.trim();
        if (!name || !artwork) return;
        addCustomPuzzle({ name, artwork });
        form.reset();
        previewImg.classList.add('hidden');
        window.showToast?.(`${name} added to puzzle pool!`, 'success');
        renderPuzzles();
    });

    renderPuzzles();
}

// === 4. Manage Leaderboard ===
if (page === 'leaderboard') {
    const tbody = document.getElementById('admin-leaderboard-body');
    const resetBtn = document.getElementById('reset-leaderboard-btn');

    const renderLb = () => {
        const list = getLeaderboard();
        tbody.innerHTML = '';
        list.forEach((entry, idx) => {
            const tr = document.createElement('tr');
            tr.className = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
            tr.innerHTML = `
                <td class="p-4 font-pixel text-poke-blue">${idx + 1}</td>
                <td class="p-4 font-medium">${entry.trainer}</td>
                <td class="p-4 font-bold">${entry.score}</td>
                <td class="p-4 flex flex-wrap gap-2">
                    <button type="button" data-edit="${entry.id}" class="bg-poke-yellow text-poke-dark font-pixel text-xs px-3 py-1.5 rounded shadow-pixel hover:-translate-y-0.5 transition-all">Edit</button>
                    <button type="button" data-delete="${entry.id}" class="bg-poke-red text-white font-pixel text-xs px-3 py-1.5 rounded shadow-pixel-red hover:-translate-y-0.5 transition-all">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('[data-edit]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.edit);
                const entry = getLeaderboard().find((e) => e.id === id);
                if (!entry) return;
                const next = prompt(`Enter new score for ${entry.trainer}:`, String(entry.score));
                if (next === null) return;
                const num = Number(next);
                if (Number.isNaN(num) || num < 0) {
                    window.showToast?.('Please enter a valid non-negative number.', 'error');
                    return;
                }
                updateLeaderboardScore(id, num);
                window.showToast?.('Score updated!', 'success');
                renderLb();
            });
        });

        tbody.querySelectorAll('[data-delete]').forEach((btn) => {
            btn.addEventListener('click', () => {
                deleteLeaderboardScore(Number(btn.dataset.delete));
                window.showToast?.('Score entry deleted.', 'info');
                renderLb();
            });
        });
    };

    resetBtn?.addEventListener('click', () => {
        if (!confirm('Reset leaderboard to default trainers?')) return;
        resetLeaderboard();
        window.showToast?.('Leaderboard reset to defaults.', 'info');
        renderLb();
    });

    renderLb();
}

// === 5. Site Settings ===
if (page === 'settings') {
    const form = document.getElementById('settings-form');
    const siteNameInput = document.getElementById('sitename');
    const maintInput = document.getElementById('maintenance-mode');
    const welcomeInput = document.getElementById('welcome-message');

    const current = getSettings();
    siteNameInput.value = current.siteName || 'PokéPuzzle';
    maintInput.checked = Boolean(current.maintenanceMode);
    welcomeInput.value = current.welcomeMessage || '';

    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        saveSettings({
            siteName: siteNameInput.value.trim() || 'PokéPuzzle',
            maintenanceMode: maintInput.checked,
            welcomeMessage: welcomeInput.value.trim(),
        });
        window.showToast?.('Site settings saved!', 'success');
    });
}
