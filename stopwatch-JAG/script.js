/**
 * iTime 2026 Core Logic
 */

const stateStore = {
    key: 'iTime_V2_State',
    save(data) {
        localStorage.setItem(this.key, JSON.stringify({ ...data, ts: Date.now() }));
    },
    load() {
        const raw = localStorage.getItem(this.key);
        return raw ? JSON.parse(raw) : null;
    }
};

const ui = {
    adjustInput(val) {
        const input = document.getElementById('input-minutes');
        let current = parseInt(input.value) || 0;
        input.value = Math.max(1, Math.min(999, current + val));
    },

    setInput(val) {
        document.getElementById('input-minutes').value = val;
    },

    navigateTo(viewId) {
        console.log(`Switching to ${viewId}`);
        document.querySelectorAll('section').forEach(s => {
            s.classList.replace('v-active', 'v-hidden');
            if (s.id === `view-${viewId}`) s.classList.replace('v-hidden', 'v-active');
        });

        // Dynamic backgrounds
        const body = document.body;
        if (viewId === 'selection') body.style.background = '#000';
        if (viewId === 'countdown-input') body.style.background = '#121212';
        if (viewId === 'timer') {
            body.style.background = timerController.state.mode === 'countdown' ? '#0d0d0f' : '#000';
        }
    },

    showNotification(msg) {
        const el = document.getElementById('notification');
        document.getElementById('notification-text').innerText = msg;
        el.classList.replace('opacity-0', 'opacity-100');
        el.classList.replace('-translate-y-10', 'translate-y-0');
        setTimeout(() => {
            el.classList.replace('opacity-100', 'opacity-0');
            el.classList.replace('translate-y-0', '-translate-y-10');
        }, 5000);
    },

    updateTime(ms, totalMs = 0) {
        const totalSecs = Math.max(0, Math.floor(ms / 1000));
        const h = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
        const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
        const s = String(totalSecs % 60).padStart(2, '0');
        
        document.getElementById('display-time').innerText = `${h}:${m}:${s}`;

        const ring = document.getElementById('progress-ring');
        const circumference = 911; // 2 * PI * 145
        if (totalMs > 0) {
            const offset = circumference - (ms / totalMs) * circumference;
            ring.style.strokeDashoffset = Math.max(0, offset);
            ring.style.stroke = "#a855f7"; // Purple for countdown
        } else {
            ring.style.strokeDashoffset = 0;
            ring.style.stroke = "#1DB954"; // Green for stopwatch
        }
    }
};

const timerController = {
    state: {
        mode: 'stopwatch',
        status: 'idle',
        elapsed: 0,
        total: 0,
        laps: []
    },
    ticker: null,

    init() {
        const saved = stateStore.load();
        if (saved && saved.status === 'running') {
            const drift = Date.now() - saved.ts;
            this.state = saved;
            if (this.state.mode === 'stopwatch') {
                this.state.elapsed += drift;
            } else {
                this.state.elapsed = Math.max(0, this.state.elapsed - drift);
            }
            this.start();
            ui.navigateTo('timer');
            this.updateLapVisibility();
        }
    },

    initMode(mode) {
        this.clear();
        this.state.mode = mode;
        this.updateLapVisibility();
        ui.navigateTo('timer');
    },

    initCountdown() {
        const val = parseInt(document.getElementById('input-minutes').value);
        if (isNaN(val) || val <= 0) return ui.showNotification("Enter a valid time");
        
        this.state.mode = 'countdown';
        this.state.total = val * 60 * 1000;
        this.state.elapsed = this.state.total;
        this.updateLapVisibility();
        ui.updateTime(this.state.elapsed, this.state.total);
        ui.navigateTo('timer');
    },

    updateLapVisibility() {
        const isStopwatch = this.state.mode === 'stopwatch';
        document.getElementById('btn-lap').style.display = isStopwatch ? 'flex' : 'none';
        document.getElementById('lap-container').classList.toggle('hidden', !isStopwatch);
    },

    toggle() {
        if (this.state.status === 'running') {
            this.pause();
        } else {
            this.start();
        }
        stateStore.save(this.state);
    },

    start() {
        this.state.status = 'running';
        document.getElementById('icon-play').classList.add('hidden');
        document.getElementById('icon-pause').classList.remove('hidden');
        
        this.ticker = setInterval(() => {
            if (this.state.mode === 'stopwatch') {
                this.state.elapsed += 100;
            } else {
                this.state.elapsed -= 100;
                if (this.state.elapsed <= 0) {
                    this.onComplete();
                }
            }
            ui.updateTime(this.state.elapsed, this.state.total);
            stateStore.save(this.state);
        }, 100);
    },

    pause() {
        this.state.status = 'paused';
        clearInterval(this.ticker);
        document.getElementById('icon-play').classList.remove('hidden');
        document.getElementById('icon-pause').classList.add('hidden');
    },

    clear() {
        this.pause();
        this.state.status = 'idle';
        this.state.elapsed = (this.state.mode === 'countdown') ? this.state.total : 0;
        this.state.laps = [];
        document.getElementById('lap-container').innerHTML = '';
        ui.updateTime(this.state.elapsed, this.state.total);
        stateStore.save(this.state);
    },

    lap() {
        const time = document.getElementById('display-time').innerText;
        this.state.laps.unshift(time);
        const html = this.state.laps.map((l, i) => `
            <div class="flex justify-between p-4 glass-card rounded-2xl animate-in slide-in-from-bottom-2 duration-300">
                <span class="text-gray-500 text-[10px] font-black uppercase tracking-widest">Lap ${this.state.laps.length - i}</span>
                <span class="font-mono font-bold text-spotify-green">${l}</span>
            </div>
        `).join('');
        document.getElementById('lap-container').innerHTML = html;
    },

    onComplete() {
        this.clear();
        document.getElementById('chime-sound').play().catch(() => {});
        ui.showNotification("Time is up!");
    }
};

window.onload = () => timerController.init();