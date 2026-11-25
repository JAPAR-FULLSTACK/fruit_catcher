/**
 * Leaderboard.ts - Manajemen papan skor untuk PANEN! Fruit Catcher
 * CRUD entri papan skor, diurutkan berdasarkan skor tertinggi, maksimum 10 entri
 */

import type { LeaderboardEntry } from './types';
import { getLeaderboard, saveLeaderboard } from '../utils/storage';

export class Leaderboard {
  private static readonly MAX_ENTRIES = 10;

  /** Ambil semua entri papan skor, diurutkan dari skor tertinggi */
  static getAll(): LeaderboardEntry[] {
    return getLeaderboard().sort((a, b) => b.score - a.score);
  }

  /** Tambah entri baru dan simpan ke localStorage */
  static addEntry(entry: LeaderboardEntry): void {
    const entries = getLeaderboard();
    entries.push(entry);
    // Urutkan berdasarkan skor tertinggi dan batasi 10 entri
    entries.sort((a, b) => b.score - a.score);
    const trimmed = entries.slice(0, Leaderboard.MAX_ENTRIES);
    saveLeaderboard(trimmed);
  }

  /** Periksa apakah skor termasuk dalam 10 besar */
  static isHighScore(score: number): boolean {
    const entries = getLeaderboard();
    if (entries.length < Leaderboard.MAX_ENTRIES) return true;
    const lowestScore = entries.sort((a, b) => a.score - b.score)[0]?.score ?? 0;
    return score > lowestScore;
  }

  /** Dapatkan skor tertinggi dari papan skor */
  static getTopScore(): number {
    const entries = getLeaderboard();
    if (entries.length === 0) return 0;
    return Math.max(...entries.map((e) => e.score));
  }

  /** Hapus semua data papan skor */
  static clear(): void {
    saveLeaderboard([]);
  }
}
