const user = requireAuth();

if (user) {
    renderSidebar('metrics');
    if (user.weight) document.getElementById('bmiWeight').value = user.weight;
    if (user.height) document.getElementById('bmiHeight').value = user.height;
    if (user.weight) document.getElementById('mWeight').value = user.weight;
    if (user.height) document.getElementById('mHeight').value = user.height;

    loadMetrics();
    setupBmiCalc();
    setupMetricForm();
}

function setupBmiCalc() {
    document.getElementById('calcBmiBtn').addEventListener('click', async () => {
        const weight = document.getElementById('bmiWeight').value;
        const height = document.getElementById('bmiHeight').value;
        const resultEl = document.getElementById('bmiResult');

        if (!weight || !height) {
            resultEl.innerHTML = '<p style="color:var(--danger); font-size:13px;">Please enter both weight and height.</p>';
            return;
        }

        try {
            const result = await apiRequest(`/metrics/bmi?weight=${weight}&height=${height}`);
            const color = bmiColor(result.category);
            resultEl.innerHTML = `
                <div style="text-align:center; padding:16px; background:#fafafd; border-radius:12px;">
                    <div style="font-size:34px; font-weight:800; color:${color};">${result.bmi}</div>
                    <div class="badge" style="background:${color}22; color:${color}; margin-top:6px;">${result.category}</div>
                </div>
            `;
        } catch (err) {
            resultEl.innerHTML = `<p style="color:var(--danger); font-size:13px;">${err.message}</p>`;
        }
    });
}

function bmiColor(category) {
    const map = {
        'Underweight': '#4dabf7',
        'Normal weight': '#2ec4b6',
        'Overweight': '#ffb547',
        'Obese': '#ff5a5a'
    };
    return map[category] || '#8a8fa3';
}

function setupMetricForm() {
    document.getElementById('metricForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errorBanner = document.getElementById('metricError');
        errorBanner.classList.remove('show');

        const payload = {
            userId: user.id,
            weight: document.getElementById('mWeight').value || null,
            height: document.getElementById('mHeight').value || null,
            bloodPressure: document.getElementById('mBP').value || null,
            restingHeartRate: document.getElementById('mHR').value || null,
            notes: document.getElementById('mNotes').value || null,
        };

        try {
            await apiRequest('/metrics', 'POST', payload);
            document.getElementById('metricForm').reset();
            if (user.weight) document.getElementById('mWeight').value = user.weight;
            if (user.height) document.getElementById('mHeight').value = user.height;
            await loadMetrics();
        } catch (err) {
            errorBanner.textContent = err.message;
            errorBanner.classList.add('show');
        }
    });
}

async function loadMetrics() {
    const metrics = await apiRequest(`/metrics/user/${user.id}`);
    const wrap = document.getElementById('metricTableWrap');

    if (metrics.length === 0) {
        wrap.innerHTML = '<div class="empty-state"><div class="emoji">❤️</div>No health metrics logged yet.</div>';
        return;
    }

    wrap.innerHTML = `
        <table>
            <thead>
                <tr><th>Date</th><th>Weight</th><th>Height</th><th>BMI</th><th>Blood Pressure</th><th>Heart Rate</th><th></th></tr>
            </thead>
            <tbody>
                ${metrics.map(m => `
                    <tr>
                        <td>${m.date}</td>
                        <td>${m.weight != null ? m.weight + ' kg' : '—'}</td>
                        <td>${m.height != null ? m.height + ' cm' : '—'}</td>
                        <td>${m.bmi != null ? `<span class="badge" style="background:${bmiColor(m.bmiCategory)}22; color:${bmiColor(m.bmiCategory)};">${m.bmi} (${m.bmiCategory})</span>` : '—'}</td>
                        <td>${m.bloodPressure || '—'}</td>
                        <td>${m.restingHeartRate != null ? m.restingHeartRate + ' bpm' : '—'}</td>
                        <td><button class="btn btn-danger btn-sm" onclick="deleteMetric(${m.id})">Delete</button></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function deleteMetric(id) {
    if (!confirm('Delete this metric entry?')) return;
    await apiRequest(`/metrics/${id}`, 'DELETE');
    await loadMetrics();
}
