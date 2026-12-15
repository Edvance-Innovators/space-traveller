import { bus } from '@/core/EventBus.js';
import { provenanceBadge } from './ProvenanceBadge.js';

export class InfoPanel {
  constructor(root) {
    this.el = document.createElement('div');
    this.el.className = 'info-panel';
    this.el.style.cssText = 'position:absolute;top:1rem;right:1rem;background:rgba(0,0,0,0.7);padding:0.75rem;border:1px solid #333;min-width:200px;font-size:0.8rem;';
    this.el.innerHTML = '<div class="info-name">No selection</div><div class="info-provenance"></div>';
    root.appendChild(this.el);

    bus.on('telescope:target', ({ star, provenance, source }) => {
      this.el.querySelector('.info-name').textContent = star.name || star.id;
      const badgeHost = this.el.querySelector('.info-provenance');
      badgeHost.innerHTML = '';
      badgeHost.appendChild(provenanceBadge(provenance));
      badgeHost.appendChild(document.createTextNode(' ' + source));
    });
  }
}
