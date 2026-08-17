// ---------- Shared API helper ----------
const API_BASE = '/api';

async function apiRequest(path, method = 'GET', body = null) {
    const options = { method, headers: {} };
    if (body !== null) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }
    const res = await fetch(API_BASE + path, options);
    let data = null;
    try { data = await res.json(); } catch (e) { /* no body */ }
    if (!res.ok) {
        const message = (data && data.error) ? data.error : 'Something went wrong. Please try again.';
        throw new Error(message);
    }
    return data;
}

// ---------- Session helpers ----------
function getCurrentUser() {
    const raw = localStorage.getItem('ft_user');
    return raw ? JSON.parse(raw) : null;
}

function setCurrentUser(user) {
    localStorage.setItem('ft_user', JSON.stringify(user));
}

function logout() {
    localStorage.removeItem('ft_user');
    window.location.href = 'index.html';
}

function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'index.html';
        return null;
    }
    return user;
}

// ---------- Sidebar rendering (shared across app pages) ----------
function renderSidebar(activePage) {
    const user = getCurrentUser();
    if (!user) return;

    const initials = user.name ? user.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase() : 'U';

    const nav = [
        { page: 'dashboard', href: 'dashboard.html', icon: '📊', label: 'Dashboard' },
        { page: 'workouts', href: 'workouts.html', icon: '🏋️', label: 'Workouts' },
        { page: 'metrics', href: 'metrics.html', icon: '❤️', label: 'Health Metrics' },
        { page: 'goals', href: 'goals.html', icon: '🎯', label: 'Goals' },
        { page: 'training', href: 'training.html', icon: '🎬', label: 'Training & Videos' },
    ];

    const navHtml = nav.map(n => `
        <a href="${n.href}" class="${n.page === activePage ? 'active' : ''}">
            <span class="icon">${n.icon}</span> ${n.label}
        </a>
    `).join('');

    const sidebarHtml = `
        <div class="brand">
            <div class="logo-icon">💪</div>
            <h1>FitTrack</h1>
        </div>
        <nav>${navHtml}</nav>
        <div class="user-box">
            <div class="avatar">${initials}</div>
            <div class="info">
                <div class="uname">${user.name}</div>
                <div class="uemail">${user.email}</div>
            </div>
        </div>
        <a href="#" class="logout-link" onclick="logout(); return false;">🚪 Log out</a>
    `;

    const el = document.getElementById('sidebar');
    if (el) el.innerHTML = sidebarHtml;
}

function formatDateLong(d) {
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(d).toLocaleDateString('en-US', opts);
}
