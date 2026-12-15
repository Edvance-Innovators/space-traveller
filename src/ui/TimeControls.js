import { bus } from '@/core/EventBus.js';

export function mountTimeControls(root, clock) {
  const el = document.createElement('div');
  el.className = 'time-controls';
  el.innerHTML = `
    <button data-act="rewind-year" title="Rewind 1 year">⏪</button>
    <button data-act="slow" title="Slow down ÷10">−</button>
    <button data-act="pause" title="Pause">⏸</button>
    <button data-act="play" title="Play">▶</button>
    <button data-act="ff" title="Fast-forward ×10">⏩</button>
    <button data-act="reset" title="Reset to now">⟲</button>
    <span class="speed">1x</span>
  `;
  root.appendChild(el);
  const speedLabel = el.querySelector('.speed');

  function updateLabel() {
    const s = clock.speed;
    speedLabel.textContent = Math.abs(s) >= 1e6
      ? (s / 1e6).toFixed(1) + 'Mx'
      : Math.abs(s) >= 1e3
        ? (s / 1e3).toFixed(1) + 'kx'
        : s + 'x';
  }

  el.addEventListener('click', (e) => {
    const act = e.target.dataset.act;
    if (!act) return;
    if (act === 'rewind-year') clock.rewind(365.25 * 24 * 3600 * 1000);
    if (act === 'slow') { clock.setSpeed(clock.speed / 10); bus.emit('time:speed', clock.speed); }
    if (act === 'pause') clock.pause();
    if (act === 'play') clock.resume();
    if (act === 'ff')   { clock.setSpeed(clock.speed * 10); bus.emit('time:speed', clock.speed); }
    if (act === 'reset') { clock.jumpTo(new Date()); clock.setSpeed(1); bus.emit('time:speed', 1); }
    updateLabel();
    bus.emit('time:speed', clock.speed);
  });

  updateLabel();
}
