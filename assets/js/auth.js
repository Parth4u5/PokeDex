import { loginUser, registerUser } from './store.js';

function setFieldError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message || '';
    el.classList.toggle('hidden', !message);
}

// Password visibility toggles
document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePassword);
        if (!input) return;
        const isPwd = input.type === 'password';
        input.type = isPwd ? 'text' : 'password';
        btn.textContent = isPwd ? 'Hide' : 'Show';
    });
});

const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        setFieldError('login-error', '');
        if (username.length < 3) {
            setFieldError('login-error', 'Username must be at least 3 characters.');
            return;
        }
        if (!password) {
            setFieldError('login-error', 'Please enter your password.');
            return;
        }

        const result = loginUser(username, password);
        if (!result.ok) {
            setFieldError('login-error', result.error);
            return;
        }

        window.showToast?.(`Welcome back, ${result.user.username}!`, 'success');
        setTimeout(() => {
            window.location.href = 'game.html';
        }, 700);
    });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        setFieldError('register-error', '');

        if (username.length < 3) {
            setFieldError('register-error', 'Username must be at least 3 characters.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setFieldError('register-error', 'Please enter a valid email address.');
            return;
        }
        if (password.length < 6) {
            setFieldError('register-error', 'Password must be at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setFieldError('register-error', 'Passwords do not match.');
            return;
        }

        const result = registerUser({ username, email, password });
        if (!result.ok) {
            setFieldError('register-error', result.error);
            return;
        }

        window.showToast?.(`Trainer ${result.user.username} registered!`, 'success');
        setTimeout(() => {
            window.location.href = 'game.html';
        }, 700);
    });
}
