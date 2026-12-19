// Procedural canvas textures: no image assets needed.
import * as THREE from 'three';

export function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function stains(g, w, h, R, n, maxAlpha = 0.35) {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, r = 24 + R() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(10,6,2,${(R() * maxAlpha).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(10,6,2,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

export function wallTexture(hue, sat, light, seed) {
  return canvasTex(512, 512, (g, w, h) => {
    const R = mulberry(seed);
    g.fillStyle = `hsl(${hue} ${sat}% ${light}%)`; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = `hsla(${hue} ${sat}% ${light + 7}% / .35)`; g.fillRect(x, 0, 14, h); }
    g.strokeStyle = `hsla(${hue} ${sat}% ${light + 16}% / .3)`; g.lineWidth = 2;
    for (let y = 0; y < h * 0.68; y += 64) for (let x = 16; x < w; x += 32) {
      g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + 10, y + 32); g.lineTo(x, y + 56); g.lineTo(x - 10, y + 32); g.closePath(); g.stroke();
    }
    const wy = h * 0.7;
    g.fillStyle = '#2b1d14'; g.fillRect(0, wy, w, h - wy);
    g.strokeStyle = '#4b3424'; g.lineWidth = 4;
    for (let x = 8; x < w; x += 128) g.strokeRect(x + 8, wy + 22, 112, h - wy - 40);
    g.fillStyle = '#4b3424'; g.fillRect(0, wy - 5, w, 10);
    stains(g, w, h, R, 22);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(.25, 'rgba(0,0,0,0)'); gr.addColorStop(.9, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.4)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

export function floorTexture(cols, rows) {
  return canvasTex(512, 512, (g, w, h) => {
    const R = mulberry(77);
    const ph = 64;
    for (let y = 0; y < h; y += ph) {
      let x = -R() * 200;
      while (x < w) {
        const len = 140 + R() * 220;
        const l = 18 + R() * 9;
        g.fillStyle = `hsl(${22 + R() * 8} 38% ${l}%)`; g.fillRect(x, y, len, ph);
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; g.strokeRect(x, y, len, ph);
        for (let k = 0; k < 7; k++) {
          g.strokeStyle = `rgba(0,0,0,${0.05 + R() * 0.07})`; g.lineWidth = 1;
          const yy = y + 6 + R() * (ph - 12);
          g.beginPath(); g.moveTo(x, yy); g.lineTo(x + len, yy + (R() - .5) * 4); g.stroke();
        }
        x += len;
      }
    }
    stains(g, w, h, R, 16, 0.4);
  }, cols, rows);
}

export function ceilingTexture(cols, rows) {
  return canvasTex(256, 256, (g, w, h) => {
    const R = mulberry(5);
    g.fillStyle = '#25231f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.03})`; g.fillRect(R() * w, R() * h, 2, 2); }
    g.strokeStyle = '#17120e'; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
    stains(g, w, h, R, 8, 0.5);
  }, cols, rows);
}

export function doorTexture() {
  return canvasTex(256, 512, (g, w, h) => {
    const R = mulberry(9);
    g.fillStyle = '#3a2517'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(0,0,0,${0.05 + R() * 0.12})`; g.beginPath(); const x = R() * w; g.moveTo(x, 0); g.lineTo(x + (R() - .5) * 12, h); g.stroke(); }
    g.strokeStyle = '#1f130b'; g.lineWidth = 6;
    g.strokeRect(26, 28, w - 52, h * 0.38); g.strokeRect(26, h * 0.5, w - 52, h * 0.42);
    g.strokeStyle = 'rgba(255,200,140,.08)'; g.lineWidth = 2;
    g.strokeRect(30, 32, w - 60, h * 0.38 - 8); g.strokeRect(30, h * 0.5 + 4, w - 60, h * 0.42 - 8);
    stains(g, w, h, R, 6, 0.3);
  });
}

export function crateTexture() {
  return canvasTex(128, 128, (g, w, h) => {
    const R = mulberry(31);
    g.fillStyle = '#5a4128'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(0,0,0,${0.08 + R() * 0.12})`; g.fillRect(0, y, w, 3); }
    g.strokeStyle = '#2e1f10'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, h - 8); g.moveTo(w - 8, 8); g.lineTo(8, h - 8); g.stroke();
  });
}

export function bookshelfTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    const R = mulberry(123);
    g.fillStyle = '#20150d'; g.fillRect(0, 0, w, h);
    const rows = 5, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = 8;
      while (x < w - 12) {
        const bw = 6 + R() * 12, bh = rh * (0.6 + R() * 0.32);
        g.fillStyle = `hsl(${Math.floor(R() * 360)} ${20 + R() * 35}% ${14 + R() * 16}%)`;
        g.fillRect(x, (r + 1) * rh - bh - 4, bw, bh);
        x += bw + 1;
        if (R() < 0.05) x += 14;
      }
      g.fillStyle = '#3b2616'; g.fillRect(0, (r + 1) * rh - 4, w, 6);
    }
    g.strokeStyle = '#3b2616'; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
  });
}

export function noiseDataURL() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const id = g.createImageData(128, 128);
  for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0);
  return c.toDataURL();
}
