const user = requireAuth();
if (user) {
    renderSidebar('dashboard');
    document.getElementById('greeting').textContent = `Welcome back, ${user.name.split(' ')[0]} 👋`;
    document.getElementById('dateLabel').textContent = formatDateLong(new Date());
    loadDashboard();
}

async function loadDashboard() {
    try {
        const data = await apiRequest(`/dashboard/${user.id}`);
        renderStats(data);
        renderCaloriesChart(data.weeklyCalories);
        renderBreakdownChart(data.exerciseBreakdown);
        renderWeightChart(data.weightTrend);
        renderGoals(data.activeGoals);
    } catch (err) {
        console.error(err);
    }
}

function renderStats(data) {
    const bmi = data.latestBmi != null ? data.latestBmi : '—';
    const bmiCat = data.bmiCategory || 'No data yet';

    const stats = [
        { icon: '🔥', cls: 'icon-orange', label: "Today's Calories Burned", value: `${data.todayCaloriesBurned} kcal`, sub: 'From logged workouts today' },
        { icon: '⚖️', cls: 'icon-teal', label: 'Latest BMI', value: bmi, sub: bmiCat },
        { icon: '🏋️', cls: 'icon-purple', label: 'Workouts This Week', value: data.weeklyWorkoutCount, sub: `${data.totalWorkoutsLogged} total logged` },
        { icon: '🎯', cls: 'icon-yellow', label: 'Active Goals', value: data.activeGoals.length, sub: 'In progress' },
    ];

    document.getElementById('statsGrid').innerHTML = stats.map(s => `
        <div class="stat-card">
            <div class="stat-top">
                <div>
                    <div class="stat-label">${s.label}</div>
                    <div class="stat-value">${s.value}</div>
                </div>
                <div class="stat-icon ${s.cls}">${s.icon}</div>
            </div>
            <div class="stat-sub">${s.sub}</div>
        </div>
    `).join('');
}

function renderCaloriesChart(weekly) {
    const ctx = document.getElementById('caloriesChart');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: weekly.map(w => w.date),
            datasets: [{
                label: 'Calories Burned',
                data: weekly.map(w => w.calories),
                backgroundColor: '#ff5a3c',
                borderRadius: 6,
                maxBarThickness: 34,
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, grid: { color: '#f0f0f5' } }, x: { grid: { display: false } } }
        }
    });
}

function renderBreakdownChart(breakdown) {
    const ctx = document.getElementById('breakdownChart');
    const labels = Object.keys(breakdown);
    if (labels.length === 0) {
        ctx.parentElement.innerHTML = '<div class="empty-state"><div class="emoji">📈</div>No workouts logged yet.</div>';
        return;
    }
    const colors = ['#ff5a3c', '#2ec4b6', '#7c5cff', '#ffb547', '#4dabf7', '#ff8b7a', '#20c997', '#f06595'];
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data: Object.values(breakdown), backgroundColor: colors, borderWidth: 0 }]
        },
        options: { plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } }
    });
}

function renderWeightChart(trend) {
    const ctx = document.getElementById('weightChart');
    if (trend.length === 0) {
        ctx.parentElement.innerHTML = '<div class="empty-state"><div class="emoji">⚖️</div>Log a health metric to see your weight trend.</div>';
        return;
    }
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: trend.map(t => t.date),
            datasets: [{
                label: 'Weight (kg)',
                data: trend.map(t => t.weight),
                borderColor: '#2ec4b6',
                backgroundColor: 'rgba(46,196,182,0.1)',
                fill: true,
                tension: 0.35,
                pointBackgroundColor: '#2ec4b6',
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: { y: { grid: { color: '#f0f0f5' } }, x: { grid: { display: false } } }
        }
    });
}

function renderGoals(goals) {
    const el = document.getElementById('goalsList');
    if (goals.length === 0) {
        el.innerHTML = '<div class="empty-state"><div class="emoji">🎯</div>No active goals yet. <a href="goals.html" style="color:var(--primary); font-weight:600;">Set one</a></div>';
        return;
    }
    el.innerHTML = goals.map(g => `
        <div style="margin-bottom:16px;">
            <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;">
                <strong>${prettyGoalType(g.goalType)}</strong>
                <span style="color:var(--gray);">${g.currentValue} / ${g.targetValue}</span>
            </div>
            <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${g.progressPercent}%;"></div></div>
        </div>
    `).join('');
}

function prettyGoalType(type) {
    const map = {
        WEIGHT_LOSS: 'Weight Loss (kg)',
        WEIGHT_GAIN: 'Weight Gain (kg)',
        CALORIE_BURN: 'Calorie Burn Target',
        WORKOUT_FREQUENCY: 'Workout Frequency (sessions)',
    };
    return map[type] || type;
}
