const user = requireAuth();
const EXERCISE_ICONS = {
    Running: '🏃', Walking: '🚶', Cycling: '🚴', Swimming: '🏊',
    Weightlifting: '🏋️', Yoga: '🧘', HIIT: '⚡', Cardio: '❤️',
    Pilates: '🤸', Boxing: '🥊'
};

if (user) {
    renderSidebar('workouts');
    document.getElementById('workoutDate').valueAsDate = new Date();
    init();
}

async function init() {
    await loadExerciseTypes();
    await loadWorkouts();
    setupModal();
}

async function loadExerciseTypes() {
    const types = await apiRequest('/workouts/types');
    const select = document.getElementById('exerciseType');
    select.innerHTML = types.sort().map(t => `<option value="${t}">${EXERCISE_ICONS[t] || '💪'} ${t}</option>`).join('');
}

async function loadWorkouts() {
    const workouts = await apiRequest(`/workouts/user/${user.id}`);
    const wrap = document.getElementById('workoutTableWrap');

    if (workouts.length === 0) {
        wrap.innerHTML = '<div class="empty-state"><div class="emoji">🏋️</div>No workouts logged yet. Click "Log Workout" to add your first one!</div>';
        return;
    }

    wrap.innerHTML = `
        <table>
            <thead>
                <tr><th>Exercise</th><th>Duration</th><th>Calories Burned</th><th>Date</th><th>Notes</th><th></th></tr>
            </thead>
            <tbody>
                ${workouts.map(w => `
                    <tr>
                        <td>${EXERCISE_ICONS[w.exerciseType] || '💪'} ${w.exerciseType}</td>
                        <td>${w.durationMinutes} min</td>
                        <td><span class="badge badge-orange">${w.caloriesBurned} kcal</span></td>
                        <td>${w.date}</td>
                        <td style="color:var(--gray);">${w.notes || '—'}</td>
                        <td><button class="btn btn-danger btn-sm" onclick="deleteWorkout(${w.id})">Delete</button></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function deleteWorkout(id) {
    if (!confirm('Delete this workout entry?')) return;
    await apiRequest(`/workouts/${id}`, 'DELETE');
    await loadWorkouts();
}

function setupModal() {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('openModalBtn').addEventListener('click', () => overlay.classList.add('show'));
    document.getElementById('closeModalBtn').addEventListener('click', () => overlay.classList.remove('show'));
    document.getElementById('cancelBtn').addEventListener('click', () => overlay.classList.remove('show'));

    document.getElementById('workoutForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errorBanner = document.getElementById('workoutError');
        errorBanner.classList.remove('show');

        const payload = {
            userId: user.id,
            exerciseType: document.getElementById('exerciseType').value,
            durationMinutes: parseInt(document.getElementById('duration').value, 10),
            date: document.getElementById('workoutDate').value,
            notes: document.getElementById('notes').value || null,
        };

        const weightParam = user.weight ? `?weightKg=${user.weight}` : '';

        try {
            await apiRequest(`/workouts${weightParam}`, 'POST', payload);
            overlay.classList.remove('show');
            document.getElementById('workoutForm').reset();
            document.getElementById('workoutDate').valueAsDate = new Date();
            await loadWorkouts();
        } catch (err) {
            errorBanner.textContent = err.message;
            errorBanner.classList.add('show');
        }
    });
}
