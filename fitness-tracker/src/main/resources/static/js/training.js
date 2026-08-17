const user = requireAuth();
if (user) {
    renderSidebar('training');
    renderPlans();
    renderVideos();
}

const PLANS = [
    {
        cls: 'plan-orange',
        title: '🔥 Fat Burn & Cardio (Beginner)',
        desc: '4 sessions/week · 30-40 min · Full-body cardio circuits to build endurance and burn calories.',
        tags: ['Jump Rope', 'Bodyweight Circuits', 'Incline Walking', 'HIIT Intervals'],
    },
    {
        cls: 'plan-teal',
        title: '💪 Strength & Muscle Building',
        desc: '5 sessions/week · 45-60 min · Progressive overload split targeting all major muscle groups.',
        tags: ['Push/Pull/Legs', 'Compound Lifts', 'Progressive Overload', 'Core Work'],
    },
    {
        cls: 'plan-purple',
        title: '🧘 Flexibility & Recovery',
        desc: '3 sessions/week · 20-30 min · Mobility, stretching and low-impact recovery days.',
        tags: ['Yoga Flow', 'Dynamic Stretching', 'Foam Rolling', 'Breathing Drills'],
    },
];

function renderPlans() {
    document.getElementById('plansWrap').innerHTML = PLANS.map(p => `
        <div class="plan-card ${p.cls}">
            <h4>${p.title}</h4>
            <p>${p.desc}</p>
            <div class="plan-tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
        </div>
    `).join('');
}

const VIDEO_TOPICS = [
    { title: 'Full Body Workout for Beginners', desc: 'No-equipment beginner routine', query: 'full body workout for beginners no equipment', emoji: '🏋️' },
    { title: 'Home HIIT Cardio Session', desc: '20-minute fat-burning HIIT', query: '20 minute home hiit cardio workout', emoji: '⚡' },
    { title: 'Proper Squat & Deadlift Form', desc: 'Technique tutorials to lift safely', query: 'proper squat and deadlift form tutorial', emoji: '🏋️‍♂️' },
    { title: 'Beginner Yoga for Flexibility', desc: 'Gentle full-body stretch flow', query: 'beginner yoga for flexibility full body', emoji: '🧘' },
    { title: 'Core & Abs Strengthening', desc: '15-minute core circuit', query: '15 minute core and abs workout', emoji: '🔥' },
    { title: 'Post-Workout Stretch & Recovery', desc: 'Cool-down mobility routine', query: 'post workout stretch and recovery routine', emoji: '🧊' },
];

function renderVideos() {
    document.getElementById('videoGrid').innerHTML = VIDEO_TOPICS.map(v => `
        <a class="video-card" style="display:block;" target="_blank"
           href="https://www.youtube.com/results?search_query=${encodeURIComponent(v.query)}">
            <div style="aspect-ratio:16/9; background:linear-gradient(135deg,#241d4a,#16192b); display:flex; align-items:center; justify-content:center; font-size:40px;">
                ${v.emoji}
            </div>
            <div class="video-info">
                <h4>${v.title}</h4>
                <p>${v.desc}</p>
            </div>
        </a>
    `).join('');
}
