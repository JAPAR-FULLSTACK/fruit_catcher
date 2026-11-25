/**
 * Modal.ts - Komponen modal yang dapat digunakan ulang untuk PANEN! Fruit Catcher
 * Menangani Pause Menu, Level Transition, dan Game Over
 */

import { formatTime } from '../utils/helpers';

/** Opsi untuk membuat modal */
interface ModalOptions {
  id: string;
  content: string;
}

export class Modal {
  private overlay: HTMLElement;

  constructor(options: ModalOptions) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay hidden';
    this.overlay.id = options.id;
    this.overlay.innerHTML = options.content;
    document.body.appendChild(this.overlay);

    // Tutup saat klik overlay (di luar box)
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.hide();
      }
    });
  }

  show(): void {
    this.overlay.classList.remove('hidden');
    // Fokus ke elemen pertama yang bisa difokuskan
    const focusable = this.overlay.querySelector<HTMLElement>(
      'button, input, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();
  }

  hide(): void {
    this.overlay.classList.add('hidden');
  }

  isVisible(): boolean {
    return !this.overlay.classList.contains('hidden');
  }

  querySelector<T extends HTMLElement>(selector: string): T | null {
    return this.overlay.querySelector<T>(selector);
  }

  destroy(): void {
    this.overlay.remove();
  }
}

// ===== PAUSE MODAL =====

export class PauseModal {
  private modal: Modal;
  private onResume?: () => void;
  private onRestart?: () => void;
  private onSound?: () => void;
  private onMainMenu?: () => void;

  constructor() {
    this.modal = new Modal({
      id: 'modal-pause',
      content: `
        <div class="modal-box">
          <h2 class="modal-title">Jeda</h2>
          <div class="modal-actions">
            <button class="btn btn--primary" id="pause-resume">Lanjut Main</button>
            <button class="btn btn--secondary" id="pause-restart">Main Ulang</button>
            <button class="btn btn--secondary" id="pause-sound">Pengaturan Suara</button>
            <button class="btn btn--secondary" id="pause-menu">Menu Utama</button>
          </div>
        </div>
      `,
    });

    this.modal.querySelector('#pause-resume')?.addEventListener('click', () => {
      this.modal.hide();
      this.onResume?.();
    });
    this.modal.querySelector('#pause-restart')?.addEventListener('click', () => {
      this.modal.hide();
      this.onRestart?.();
    });
    this.modal.querySelector('#pause-sound')?.addEventListener('click', () => {
      this.onSound?.();
    });
    this.modal.querySelector('#pause-menu')?.addEventListener('click', () => {
      this.modal.hide();
      this.onMainMenu?.();
    });
  }

  show(): void { this.modal.show(); }
  hide(): void { this.modal.hide(); }

  onResumeFn(cb: () => void): void { this.onResume = cb; }
  onRestartFn(cb: () => void): void { this.onRestart = cb; }
  onSoundFn(cb: () => void): void { this.onSound = cb; }
  onMainMenuFn(cb: () => void): void { this.onMainMenu = cb; }

  destroy(): void { this.modal.destroy(); }
}

// ===== GAME OVER MODAL =====

export class GameOverModal {
  private modal: Modal;
  private onPlayAgain?: () => void;
  private onLeaderboard?: () => void;
  private onMainMenu?: () => void;
  private onSaveScore?: (name: string) => void;

  constructor() {
    this.modal = new Modal({
      id: 'modal-gameover',
      content: `
        <div class="modal-box">
          <h2 class="modal-title">Permainan Selesai</h2>
          <div class="gameover-score">
            <div class="gameover-score__label">Skor Akhir</div>
            <div class="gameover-score__value" id="go-score">0</div>
            <div class="gameover-score__sub" id="go-sub">Level 1 &bull; 00:00</div>
            <div id="go-highscore" class="gameover-score__highscore hidden">Skor Tertinggi Baru!</div>
          </div>
          <input
            type="text"
            class="gameover-name-input"
            id="go-name-input"
            placeholder="Masukkan namamu..."
            maxlength="20"
            autocomplete="off"
            spellcheck="false"
          />
          <div class="modal-actions">
            <button class="btn btn--primary" id="go-save-play">Simpan & Main Lagi</button>
            <button class="btn btn--secondary" id="go-leaderboard">Papan Skor</button>
            <button class="btn btn--secondary" id="go-menu">Menu Utama</button>
          </div>
        </div>
      `,
    });

    this.modal.querySelector('#go-save-play')?.addEventListener('click', () => {
      const nameInput = this.modal.querySelector<HTMLInputElement>('#go-name-input');
      const name = nameInput?.value.trim() || 'Pemain Anonim';
      this.onSaveScore?.(name);
      this.modal.hide();
      this.onPlayAgain?.();
    });
    this.modal.querySelector('#go-leaderboard')?.addEventListener('click', () => {
      const nameInput = this.modal.querySelector<HTMLInputElement>('#go-name-input');
      const name = nameInput?.value.trim() || 'Pemain Anonim';
      this.onSaveScore?.(name);
      this.modal.hide();
      this.onLeaderboard?.();
    });
    this.modal.querySelector('#go-menu')?.addEventListener('click', () => {
      const nameInput = this.modal.querySelector<HTMLInputElement>('#go-name-input');
      const name = nameInput?.value.trim() || 'Pemain Anonim';
      this.onSaveScore?.(name);
      this.modal.hide();
      this.onMainMenu?.();
    });
  }

  /** Tampilkan game over dengan data skor */
  show(score: number, level: number, elapsedMs: number, isHighScore: boolean): void {
    const scoreEl = this.modal.querySelector('#go-score');
    const subEl = this.modal.querySelector('#go-sub');
    const highscoreEl = this.modal.querySelector('#go-highscore');
    const nameInput = this.modal.querySelector<HTMLInputElement>('#go-name-input');

    if (scoreEl) scoreEl.textContent = score.toLocaleString('id-ID');
    if (subEl) subEl.innerHTML = `Level ${level} &bull; ${formatTime(elapsedMs)}`;
    if (highscoreEl) {
      if (isHighScore) {
        highscoreEl.classList.remove('hidden');
      } else {
        highscoreEl.classList.add('hidden');
      }
    }
    if (nameInput) nameInput.value = '';

    this.modal.show();
  }

  hide(): void { this.modal.hide(); }

  onPlayAgainFn(cb: () => void): void { this.onPlayAgain = cb; }
  onLeaderboardFn(cb: () => void): void { this.onLeaderboard = cb; }
  onMainMenuFn(cb: () => void): void { this.onMainMenu = cb; }
  onSaveScoreFn(cb: (name: string) => void): void { this.onSaveScore = cb; }

  destroy(): void { this.modal.destroy(); }
}
