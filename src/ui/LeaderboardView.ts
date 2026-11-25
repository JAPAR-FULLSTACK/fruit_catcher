/**
 * LeaderboardView.ts - Tampilan papan skor untuk PANEN! Fruit Catcher
 * Podium 3 besar, daftar 4-10, dan state kosong
 */

import { Leaderboard } from '../game/Leaderboard';
import { formatTime, formatDate } from '../utils/helpers';

export class LeaderboardView {
  private container: HTMLElement;
  private onBackCallback: () => void = () => {};

  constructor(container: HTMLElement) {
    this.container = container;
  }

  /** Daftarkan callback tombol kembali */
  onBack(cb: () => void): void {
    this.onBackCallback = cb;
  }

  /** Render papan skor dengan data terbaru */
  render(): void {
    const entries = Leaderboard.getAll();
    const top3 = entries.slice(0, 3);
    const rest = entries.slice(3);

    this.container.innerHTML = `
      <h1 class="leaderboard-title">Papan Skor</h1>

      ${this.buildPodium(top3)}

      ${rest.length > 0 ? this.buildList(rest) : ''}

      ${entries.length === 0 ? this.buildEmpty() : ''}

      <button class="btn btn--secondary" id="lb-back" style="margin-top: 8px;">Kembali</button>
    `;

    this.container.querySelector('#lb-back')?.addEventListener('click', () => {
      this.onBackCallback();
    });
  }

  private buildPodium(top3: ReturnType<typeof Leaderboard.getAll>): string {
    // Urutan tampilan: 2, 1, 3 (podium klasik)
    const slots = [
      { rank: 2, entry: top3[1] ?? null },
      { rank: 1, entry: top3[0] ?? null },
      { rank: 3, entry: top3[2] ?? null },
    ];

    const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };

    const slotsHTML = slots.map(({ rank, entry }) => {
      if (!entry) {
        return `
          <div class="podium-slot podium-slot--${rank} podium-slot--empty">
            <div class="podium-slot__medal">${medals[rank as 1 | 2 | 3]}</div>
            <div class="podium-slot__name">-</div>
            <div class="podium-slot__block">${rank}</div>
          </div>
        `;
      }
      return `
        <div class="podium-slot podium-slot--${rank}">
          <div class="podium-slot__medal">${medals[rank as 1 | 2 | 3]}</div>
          <div class="podium-slot__name">${this.escapeHtml(entry.playerName)}</div>
          <div class="podium-slot__score">${entry.score.toLocaleString('id-ID')}</div>
          <div class="podium-slot__block">${rank}</div>
        </div>
      `;
    }).join('');

    return `<div class="podium">${slotsHTML}</div>`;
  }

  private buildList(entries: ReturnType<typeof Leaderboard.getAll>): string {
    const items = entries.map((entry, i) => `
      <div class="leaderboard-entry">
        <span class="leaderboard-entry__rank">#${i + 4}</span>
        <span class="leaderboard-entry__name">${this.escapeHtml(entry.playerName)}</span>
        <span class="leaderboard-entry__level">Lv.${entry.level}</span>
        <span class="leaderboard-entry__score">${entry.score.toLocaleString('id-ID')}</span>
      </div>
    `).join('');

    return `<div class="leaderboard-list">${items}</div>`;
  }

  private buildEmpty(): string {
    return `
      <div class="leaderboard-empty">
        <div class="leaderboard-empty-icon">🏆</div>
        <p>Belum ada rekor. Jadilah yang pertama!</p>
        <p style="font-size: 0.8rem; margin-top: 8px; opacity: 0.6;">Mainkan game untuk mencatat skormu di sini.</p>
      </div>
    `;
  }

  private buildEntryDetail(entry: ReturnType<typeof Leaderboard.getAll>[number]): string {
    return `${formatTime(entry.elapsedMs)} - ${formatDate(entry.date)}`;
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

// Supres unused warning untuk buildEntryDetail - akan digunakan bila detail diperlukan
void LeaderboardView.prototype['buildEntryDetail' as keyof LeaderboardView];
