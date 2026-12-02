// Canvas sizing: the game runs at a logical 960x720 (desktop) or
// 640x960 (portrait phone), scaled to fill the window while keeping
// aspect. Backing store uses device pixels (capped at 2x).
import { field } from '../core/field.js';

export function decideOrientation() {
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const portrait = window.innerHeight > window.innerWidth;
  field.portrait = touch && portrait;
  field.w = field.portrait ? 640 : 960;
  field.h = field.portrait ? 960 : 720;
}

export function fitCanvas(canvas) {
  decideOrientation();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(field.w * dpr);
  canvas.height = Math.round(field.h * dpr);
  const scale = Math.min(window.innerWidth / field.w, window.innerHeight / field.h);
  canvas.style.width = `${Math.floor(field.w * scale)}px`;
  canvas.style.height = `${Math.floor(field.h * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - field.w * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - field.h * scale) / 2)}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
