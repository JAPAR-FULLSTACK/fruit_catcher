/**
 * MainMenu.ts - Layar menu utama untuk PANEN! Fruit Catcher
 * Menampilkan logo, tagline, tombol navigasi, dan animasi ambient buah mengambang
 */

import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../utils/constants';
import { randomBetween } from '../utils/helpers';

/** Data satu buah animasi ambient */
interface AmbientFruit {
  x: number;
  y: number;
  vy: number;    // kecepatan vertikal (negatif = naik)
  vx: number;    // kecepatan horizontal (bergoyang)
  size: number;
  type: 'apple' | 'orange' | 'banana' | 'grape';
  opacity: number;
  rotation: number;
  rotSpeed: number;
  wobble: number;
  wobbleAmp: number;
}

export class MainMenu {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private ambientFruits: AmbientFruit[] = [];
  private rafId = 0;
  private lastTimestamp = 0;
  private spawnTimer = 0;

  private onPlayCallback: () => void = () => {};
  private onSoundCallback: () => void = () => {};
  private onLeaderboardCallback: () => void = () => {};
  private onCreditsCallback: () => void = () => {};

  constructor(container: HTMLElement) {
    this.container = container;
    this.container.innerHTML = this.buildHTML();

    // Setup canvas ambient
    this.canvas = this.container.querySelector<HTMLCanvasElement>('.main-menu__canvas-bg')!;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas tidak tersedia');
    this.ctx = ctx;

    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;

    // Pasang event listener tombol
    this.container.querySelector('#btn-play')?.addEventListener('click', () => {
      this.onPlayCallback();
    });
    this.container.querySelector('#btn-sound')?.addEventListener('click', () => {
      this.onSoundCallback();
    });
    this.container.querySelector('#btn-leaderboard')?.addEventListener('click', () => {
      this.onLeaderboardCallback();
    });
    this.container.querySelector('#btn-credits')?.addEventListener('click', () => {
      this.onCreditsCallback();
    });

    // Spawn buah awal
    for (let i = 0; i < 8; i++) {
      this.spawnFruit(true);
    }
  }

  private buildHTML(): string {
    return `
      <canvas class="main-menu__canvas-bg" aria-hidden="true"></canvas>
      <div class="main-menu__content">
        <div class="main-menu__logo">
          <span>PANEN</span><span style="color: var(--clr-cream)">!</span>
        </div>
        <p class="main-menu__tagline">Catch the Fruit. Chase the High Score.</p>
        <nav class="main-menu__nav" role="navigation" aria-label="Menu utama">
          <button class="btn btn--primary" id="btn-play">Mulai Main</button>
          <button class="btn btn--secondary" id="btn-leaderboard">Papan Skor</button>
          <button class="btn btn--secondary" id="btn-sound">Suara</button>
          <button class="btn btn--secondary" id="btn-credits">Tentang</button>
        </nav>
      </div>
    `;
  }

  /** Daftarkan callback tombol */
  onPlay(cb: () => void): void { this.onPlayCallback = cb; }
  onSound(cb: () => void): void { this.onSoundCallback = cb; }
  onLeaderboard(cb: () => void): void { this.onLeaderboardCallback = cb; }
  onCredits(cb: () => void): void { this.onCreditsCallback = cb; }

  /** Mulai animasi ambient */
  startAnimation(): void {
    this.lastTimestamp = performance.now();
    this.animate(this.lastTimestamp);
  }

  /** Hentikan animasi ambient */
  stopAnimation(): void {
    cancelAnimationFrame(this.rafId);
  }

  private animate = (timestamp: number): void => {
    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnFruit(false);
      this.spawnTimer = 1.2 + Math.random() * 0.8;
    }

    this.updateFruits(dt);
    this.drawBackground();

    this.rafId = requestAnimationFrame(this.animate);
  };

  private spawnFruit(scattered: boolean): void {
    const types: AmbientFruit['type'][] = ['apple', 'orange', 'banana', 'grape'];
    this.ambientFruits.push({
      x: randomBetween(40, CANVAS_WIDTH - 40),
      y: scattered ? randomBetween(50, CANVAS_HEIGHT - 50) : CANVAS_HEIGHT + 40,
      vy: -(30 + Math.random() * 50),  // naik perlahan
      vx: (Math.random() - 0.5) * 20,
      size: 12 + Math.random() * 14,
      type: types[Math.floor(Math.random() * types.length)],
      opacity: 0,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.2,
      wobble: Math.random() * Math.PI * 2,
      wobbleAmp: 15 + Math.random() * 20,
    });
  }

  private updateFruits(dt: number): void {
    for (let i = this.ambientFruits.length - 1; i >= 0; i--) {
      const f = this.ambientFruits[i];
      f.y += f.vy * dt;
      f.wobble += dt * 0.8;
      f.x += Math.sin(f.wobble) * f.wobbleAmp * dt;
      f.rotation += f.rotSpeed * dt;

      // Fade in saat muncul
      if (f.y > CANVAS_HEIGHT - 60) {
        f.opacity = Math.min(1, f.opacity + dt * 2);
      } else {
        f.opacity = Math.min(0.65, f.opacity + dt * 1.5);
      }

      // Hapus bila keluar layar (atas)
      if (f.y < -60) {
        this.ambientFruits.splice(i, 1);
      }
    }
  }

  private drawBackground(): void {
    const ctx = this.ctx;
    const w = CANVAS_WIDTH;
    const h = CANVAS_HEIGHT;

    ctx.clearRect(0, 0, w, h);

    // Latar belakang gelap
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, 'rgba(78, 52, 46, 0.4)');
    bg.addColorStop(1, 'rgba(44, 24, 16, 0.4)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Gambar buah-buah ambient
    for (const fruit of this.ambientFruits) {
      ctx.save();
      ctx.globalAlpha = fruit.opacity;
      ctx.translate(fruit.x, fruit.y);
      ctx.rotate(fruit.rotation);
      this.drawAmbientFruit(ctx, fruit);
      ctx.restore();
    }
  }

  private drawAmbientFruit(ctx: CanvasRenderingContext2D, fruit: AmbientFruit): void {
    const r = fruit.size;

    switch (fruit.type) {
      case 'apple': {
        ctx.fillStyle = '#E53935';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = COLORS.green;
        ctx.beginPath();
        ctx.ellipse(r * 0.4, -r * 0.9, r * 0.5, r * 0.25, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.ellipse(-r * 0.3, -r * 0.3, r * 0.3, r * 0.4, -0.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'orange': {
        ctx.fillStyle = '#FF7043';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.ellipse(-r * 0.3, -r * 0.3, r * 0.3, r * 0.4, -0.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'banana': {
        const grad = ctx.createLinearGradient(-r * 0.5, -r, r * 0.5, r);
        grad.addColorStop(0, '#FFF176');
        grad.addColorStop(1, '#F9A825');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, -r);
        ctx.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.1, 0, r * 0.5, r);
        ctx.bezierCurveTo(r * 0.9, 0, r * 0.3, -r * 0.6, -r * 0.3, -r * 0.7);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'grape': {
        const positions = [[-r * 0.4, -r * 0.2], [r * 0.4, -r * 0.2], [0, r * 0.3]];
        for (const [px, py] of positions) {
          const g2 = ctx.createRadialGradient(px - r * 0.1, py - r * 0.1, 1, px, py, r * 0.5);
          g2.addColorStop(0, '#CE93D8');
          g2.addColorStop(1, '#6A1B9A');
          ctx.fillStyle = g2;
          ctx.beginPath();
          ctx.arc(px, py, r * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
    }
  }
}
