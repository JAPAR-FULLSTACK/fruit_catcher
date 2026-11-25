/**
 * GameHUD.ts - Antarmuka HUD gameplay untuk PANEN! Fruit Catcher
 * Overlay berbasis DOM yang menampilkan skor, level, nyawa, timer, dan nama peta
 */

import { formatTime } from '../utils/helpers';
import { INITIAL_LIVES } from '../utils/constants';

export class GameHUD {
  private container: HTMLElement;
  private scoreEl: HTMLElement;
  private levelEl: HTMLElement;
  private livesEl: HTMLElement;
  private timerEl: HTMLElement;
  private mapNameEl: HTMLElement;
  private pauseBtn: HTMLButtonElement;

  private maxLives = INITIAL_LIVES;
  private onPauseCallback: () => void = () => {};

  constructor(container: HTMLElement) {
    this.container = container;
    this.container.innerHTML = this.buildHTML();

    // Ambil referensi elemen
    this.scoreEl = this.container.querySelector('.hud__score-value')!;
    this.levelEl = this.container.querySelector('.hud__level-value')!;
    this.livesEl = this.container.querySelector('.hud__lives')!;
    this.timerEl = this.container.querySelector('.hud__timer-value')!;
    this.mapNameEl = this.container.querySelector('.hud__map-name')!;
    this.pauseBtn = this.container.querySelector('.hud__pause-btn')!;

    this.pauseBtn.addEventListener('click', () => this.onPauseCallback());
  }

  private buildHTML(): string {
    return `
      <div class="hud">
        <div class="hud__group">
          <div class="hud__item">
            <span class="hud__label">Skor</span>
            <span class="hud__value hud__score-value">0</span>
          </div>
          <div class="hud__item">
            <span class="hud__label">Level</span>
            <span class="hud__value hud__level-value">1</span>
          </div>
        </div>

        <div class="hud__center">
          <span class="hud__map-name">Kebun Hijau</span>
        </div>

        <div class="hud__group">
          <div class="hud__item">
            <span class="hud__label">Waktu</span>
            <span class="hud__value hud__timer-value">00:00</span>
          </div>
          <div class="hud__lives" aria-label="Nyawa tersisa"></div>
          <button class="hud__pause-btn" aria-label="Jeda permainan">II</button>
        </div>
      </div>
    `;
  }

  /** Daftarkan callback tombol jeda */
  onPause(cb: () => void): void {
    this.onPauseCallback = cb;
  }

  /** Perbarui tampilan skor */
  updateScore(score: number): void {
    this.scoreEl.textContent = score.toLocaleString('id-ID');
  }

  /** Perbarui tampilan level */
  updateLevel(level: number): void {
    this.levelEl.textContent = String(level);
  }

  /** Perbarui tampilan nyawa */
  updateLives(lives: number): void {
    this.livesEl.innerHTML = '';
    for (let i = 0; i < this.maxLives; i++) {
      const heart = document.createElement('span');
      heart.className = 'hud__heart' + (i < lives ? '' : ' hud__heart--empty');
      heart.textContent = '♥';
      heart.setAttribute('aria-hidden', 'true');
      this.livesEl.appendChild(heart);
    }
  }

  /** Perbarui tampilan timer */
  updateTime(elapsedMs: number): void {
    this.timerEl.textContent = formatTime(elapsedMs);
  }

  /** Perbarui nama peta */
  updateMapName(name: string): void {
    this.mapNameEl.textContent = name;
  }

  /** Reset HUD ke kondisi awal */
  reset(): void {
    this.updateScore(0);
    this.updateLevel(1);
    this.updateLives(INITIAL_LIVES);
    this.updateTime(0);
  }
}
