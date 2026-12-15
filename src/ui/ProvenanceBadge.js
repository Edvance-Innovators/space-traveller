export function provenanceBadge(provenance) {
  const colors = { real: '#2ecc71', simulated: '#f39c12', interpolated: '#3498db' };
  const el = document.createElement('span');
  el.className = 'provenance-badge';
  el.textContent = provenance;
  el.style.background = colors[provenance] || '#888';
  return el;
}
