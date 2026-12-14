import * as THREE from 'three';
import { SETTINGS } from '@/config/settings.js';

export class Renderer {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, logarithmicDepthBuffer: SETTINGS.render.logarithmicDepthBuffer
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
  }
  resize() { this.renderer.setSize(window.innerWidth, window.innerHeight); }
  render(scene, camera) { this.renderer.render(scene, camera); }
}