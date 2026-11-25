/**
 * Player.ts - Kelas pemain (keranjang) untuk PANEN! Fruit Catcher
 * Mengelola pergerakan keranjang dan menggambarnya di canvas
 */

import type { Player as PlayerData } from './types';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  BASKET_WIDTH,
  BASKET_HEIGHT,
  BASKET_SPEED,
  COLORS,
} from '../utils/constants';
import { clamp } from '../utils/helpers';

/** Set tombol yang sedang ditekan */
interface InputState {
  left: boolean;
  right: boolean;
}

export class Player {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;

  private input: InputState = { left: false, right: false };
  private touchVelocity = 0; // kecepatan sentuh dalam piksel/detik
  private bounceOffset = 0;  // animasi memantul saat menangkap buah
  private bounceTimer = 0;

  constructor() {
    this.width = BASKET_WIDTH;
    this.height = BASKET_HEIGHT;
    this.speed = BASKET_SPEED;
    this.x = CANVAS_WIDTH / 2;
    this.y = CANVAS_HEIGHT - this.height - 12;
  }

  /** Reset posisi keranjang ke tengah */
  reset(): void {
    this.x = CANVAS_WIDTH / 2;
    this.y = CANVAS_HEIGHT - this.height - 12;
    this.bounceOffset = 0;
    this.bounceTimer = 0;
    this.input = { left: false, right: false };
    this.touchVelocity = 0;
  }

  /** Daftarkan event listener keyboard */
  attachKeyboard(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  /** Hapus event listener keyboard */
  detachKeyboard(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.input.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.input.right = true;
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.input.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.input.right = false;
    }
  };

  /** Atur tombol kiri/kanan dari kontrol sentuh virtual */
  setTouchInput(left: boolean, right: boolean): void {
    this.input.left = left;
    this.input.right = right;
  }

  /** Atur kecepatan sentuh langsung (dari drag) */
  setTouchVelocity(vx: number): void {
    this.touchVelocity = vx;
  }

  /** Picu animasi memantul saat menangkap buah */
  triggerBounce(): void {
    this.bounceOffset = 6;
    this.bounceTimer = 0.15;
  }

  /** Perbarui posisi keranjang berdasarkan input dan deltaTime */
  update(dt: number): void {
    let dx = 0;

    if (this.input.left) dx -= this.speed;
    if (this.input.right) dx += this.speed;

    // Tambahkan kecepatan sentuh
    if (!this.input.left && !this.input.right && Math.abs(this.touchVelocity) > 1) {
      dx += this.touchVelocity;
      // Redaman kecepatan sentuh
      this.touchVelocity *= 0.85;
      if (Math.abs(this.touchVelocity) < 1) this.touchVelocity = 0;
    }

    this.x = clamp(
      this.x + dx * dt,
      this.width / 2,
      CANVAS_WIDTH - this.width / 2
    );

    // Perbarui animasi memantul
    if (this.bounceTimer > 0) {
      this.bounceTimer -= dt;
      if (this.bounceTimer <= 0) {
        this.bounceOffset = 0;
        this.bounceTimer = 0;
      }
    }
  }

  /** Ambil data player untuk deteksi tabrakan */
  getData(): PlayerData {
    return {
      x: this.x,
      y: this.y + this.bounceOffset,
      width: this.width,
      height: this.height,
      speed: this.speed,
    };
  }

  /** Gambar keranjang di canvas - tampilan keranjang kayu bergaya */
  draw(ctx: CanvasRenderingContext2D): void {
    const bx = this.x;
    const by = this.y + this.bounceOffset;
    const bw = this.width;
    const bh = this.height;

    ctx.save();

    // === Bayangan keranjang ===
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(bx, by + bh + 4, bw / 2 - 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // === Badan keranjang - bentuk trapesium ===
    const topW = bw * 0.85;
    const topX = bx - topW / 2;
    const topY = by;
    const botW = bw;
    const botX = bx - botW / 2;
    const botY = by + bh;

    ctx.beginPath();
    ctx.moveTo(topX + 8, topY);
    ctx.lineTo(topX + topW - 8, topY);
    ctx.quadraticCurveTo(topX + topW, topY, topX + topW, topY + 10);
    ctx.lineTo(botX + botW, botY - 6);
    ctx.quadraticCurveTo(botX + botW, botY, botX + botW - 8, botY);
    ctx.lineTo(botX + 8, botY);
    ctx.quadraticCurveTo(botX, botY, botX, botY - 6);
    ctx.lineTo(topX, topY + 10);
    ctx.quadraticCurveTo(topX, topY, topX + 8, topY);
    ctx.closePath();

    // Gradien warna kayu
    const grad = ctx.createLinearGradient(bx - bw / 2, by, bx + bw / 2, by + bh);
    grad.addColorStop(0, '#A1887F');
    grad.addColorStop(0.4, '#795548');
    grad.addColorStop(1, '#4E342E');
    ctx.fillStyle = grad;
    ctx.fill();

    // === Pola anyaman (garis-garis diagonal) ===
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1;
    for (let i = -bw; i < bw * 2; i += 10) {
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2 + i, by);
      ctx.lineTo(bx - bw / 2 + i + bh, by + bh);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2 + i + bh, by);
      ctx.lineTo(bx - bw / 2 + i, by + bh);
      ctx.stroke();
    }
    ctx.restore();

    // === Tepi keranjang (rim) ===
    ctx.beginPath();
    ctx.moveTo(topX + 8, topY);
    ctx.lineTo(topX + topW - 8, topY);
    ctx.quadraticCurveTo(topX + topW, topY, topX + topW, topY + 10);
    ctx.lineTo(botX + botW, botY - 6);
    ctx.quadraticCurveTo(botX + botW, botY, botX + botW - 8, botY);
    ctx.lineTo(botX + 8, botY);
    ctx.quadraticCurveTo(botX, botY, botX, botY - 6);
    ctx.lineTo(topX, topY + 10);
    ctx.quadraticCurveTo(topX, topY, topX + 8, topY);
    ctx.closePath();
    ctx.strokeStyle = COLORS.brownDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // === Strip dekoratif atas ===
    ctx.fillStyle = COLORS.brownLight;
    ctx.fillRect(topX, topY, topW, 5);
    ctx.fillStyle = COLORS.brownDark;
    ctx.fillRect(topX, topY + 5, topW, 2);

    // === Highlight ===
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.ellipse(bx - bw / 4, by + bh / 3, bw / 6, bh / 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
