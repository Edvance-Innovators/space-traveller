export function mountTimeControls(root, clock) {
  const el = document.createElement('div');
  el.className = 'time-controls';
  el.innerHTML = '<button data-act="rewind">RW</button><button data-act="pause">P</button><button data-act="play">GO</button><button data-act="ff">FF</button><span class="speed">1x</span>';
  root.appendChild(el);
  el.addEventListener('click', e => {
    const act = e.target.dataset.act;
    if (act === 'rewind') clock.rewind(365.25 * 24 * 3600 * 1000);
    if (act === 'pause') clock.pause();
    if (act === 'play') clock.resume();
    if (act === 'ff') clock.setSpeed(clock.speed * 10);
    el.querySelector('.speed').textContent = clock.speed + 'x';
  });
}