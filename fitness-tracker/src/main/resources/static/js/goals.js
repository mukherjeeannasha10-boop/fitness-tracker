const user = requireAuth();
const GOAL_META = {
    WEIGHT_LOSS: { label: 'Weight Loss', icon: '📉', cls: 'icon-orange', unit: 'kg' },
    WEIGHT_GAIN: { label: 'Weight Gain', icon: '📈', cls: 'icon-teal', unit: 'kg' },
    CALORIE_BURN: { label: 'Calorie Burn Target', icon: '🔥', cls: 'icon-purple', unit: 'kcal' },
    WORKOUT_FREQUENCY: { label: 'Workout Frequency', icon: '🎯', cls: 'icon-yellow', unit: 'sessions' },
};

if (user) {
    renderSidebar('goals');
    loadGoals();
    setupModals();
}

async function loadGoals() {
    const goals = await apiRequest(`/goals/user/${user.id}`);
    const grid = document.getElementById('goalsGrid');

    if (goals.length === 0) {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><div class="emoji">🎯</div>No goals yet. Click "New Goal" to set your first fitness target!</div>';
        return;
    }

    grid.innerHTML = goals.map(g => {
        const meta = GOAL_META[g.goalType] || { label: g.goalType, icon: '🎯', cls: 'icon-orange', unit: '' };
        const pct = g.targetValue ? Math.min(100, (g.currentValue / g.targetValue) * 100) : 0;
        const statusBadge = g.status === 'COMPLETED'
            ? '<span class="badge badge-green">Completed</span>'
            : '<span class="badge badge-orange">In Progress</span>';

        return `
            <div class="stat-card">
                <div class="stat-top">
                    <div>
                        <div class="stat-label">${meta.label}</div>
                        <div class="stat-value">${g.currentValue} / ${g.targetValue} <span style="font-size:13px; color:var(--gray);">${meta.unit}</span></div>
                    </div>
                    <div class="stat-icon ${meta.cls}">${meta.icon}</div>
                </div>
                <div class="progress-bar-track" style="margin-bottom:10px;"><div class="progress-bar-fill" style="width:${pct}%;"></div></div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    ${statusBadge}
                    <span style="font-size:12px; color:var(--gray);">${g.deadline ? 'Due ' + g.deadline : 'No deadline'}</span>
                </div>
                <div style="display:flex; gap:8px; margin-top:12px;">
                    <button class="btn btn-outline btn-sm" style="flex:1;" onclick="openProgressModal(${g.id}, ${g.currentValue})">Update</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteGoal(${g.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function setupModals() {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('openModalBtn').addEventListener('click', () => overlay.classList.add('show'));
    document.getElementById('closeModalBtn').addEventListener('click', () => overlay.classList.remove('show'));
    document.getElementById('cancelBtn').addEventListener('click', () => overlay.classList.remove('show'));

    document.getElementById('goalForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errorBanner = document.getElementById('goalError');
        errorBanner.classList.remove('show');

        const payload = {
            userId: user.id,
            goalType: document.getElementById('goalType').value,
            targetValue: parseFloat(document.getElementById('targetValue').value),
            deadline: document.getElementById('deadline').value || null,
        };

        try {
            await apiRequest('/goals', 'POST', payload);
            overlay.classList.remove('show');
            document.getElementById('goalForm').reset();
            await loadGoals();
        } catch (err) {
            errorBanner.textContent = err.message;
            errorBanner.classList.add('show');
        }
    });

    const progressOverlay = document.getElementById('progressModal');
    document.getElementById('closeProgressBtn').addEventListener('click', () => progressOverlay.classList.remove('show'));

    document.getElementById('progressForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('progressGoalId').value;
        const currentValue = parseFloat(document.getElementById('progressValue').value);

        await apiRequest(`/goals/${id}/progress`, 'PUT', { currentValue });
        progressOverlay.classList.remove('show');
        await loadGoals();
    });
}

function openProgressModal(id, currentValue) {
    document.getElementById('progressGoalId').value = id;
    document.getElementById('progressValue').value = currentValue;
    document.getElementById('progressModal').classList.add('show');
}

async function deleteGoal(id) {
    if (!confirm('Delete this goal?')) return;
    await apiRequest(`/goals/${id}`, 'DELETE');
    await loadGoals();
}
