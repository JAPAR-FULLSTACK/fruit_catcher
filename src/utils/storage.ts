/**
 * storage.ts - Utilitas penyimpanan localStorage untuk PANEN! Fruit Catcher
 * Menyimpan dan membaca data papan skor dan pengaturan audio
 */

import type { LeaderboardEntry, AudioSettings } from '../game/types';

const LEADERBOARD_KEY = 'panen_leaderboard';
const AUDIO_SETTINGS_KEY = 'panen_audio_settings';

/** Baca data papan skor dari localStorage */
export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as LeaderboardEntry[];
  } catch {
    // Data rusak - kembalikan array kosong
    return [];
  }
}

/** Simpan data papan skor ke localStorage */
export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  } catch {
    // Gagal menyimpan (misalnya storage penuh) - abaikan
    console.warn('[PANEN] Gagal menyimpan leaderboard ke localStorage');
  }
}

/** Baca pengaturan audio dari localStorage */
export function getAudioSettings(): AudioSettings {
  const defaults: AudioSettings = {
    bgmEnabled: true,
    bgmVolume: 0.5,
    sfxEnabled: true,
    sfxVolume: 0.7,
  };
  try {
    const raw = localStorage.getItem(AUDIO_SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      bgmEnabled: parsed.bgmEnabled ?? defaults.bgmEnabled,
      bgmVolume: typeof parsed.bgmVolume === 'number' ? parsed.bgmVolume : defaults.bgmVolume,
      sfxEnabled: parsed.sfxEnabled ?? defaults.sfxEnabled,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? parsed.sfxVolume : defaults.sfxVolume,
    };
  } catch {
    return defaults;
  }
}

/** Simpan pengaturan audio ke localStorage */
export function saveAudioSettings(settings: AudioSettings): void {
  try {
    localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    console.warn('[PANEN] Gagal menyimpan pengaturan audio ke localStorage');
  }
}
