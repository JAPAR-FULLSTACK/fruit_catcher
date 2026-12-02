/**
 * types.ts - Definisi tipe dan antarmuka utama untuk PANEN! Fruit Catcher
 * Semua tipe data yang digunakan di seluruh aplikasi didefinisikan di sini
 */

/** Status permainan saat ini */
export type GameState =
  | 'ready'
  | 'playing'
  | 'paused'
  | 'level-transition'
  | 'gameover';

/** Tema peta yang tersedia */
export type MapTheme =
  | 'orchard'
  | 'tropical'
  | 'autumn'
  | 'night-market'
  | 'sunset';

/** Jenis buah yang dapat jatuh */
export type FruitType = 'apple' | 'orange' | 'banana' | 'grape' | 'rotten' | 'bomb';

/** Data pemain (keranjang) */
export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

/** Data buah yang jatuh */
export interface Fruit {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  type: FruitType;
  rotation: number;
}

/** Entri papan skor */
export interface LeaderboardEntry {
  playerName: string;
  score: number;
  level: number;
  elapsedMs: number;
  date: string;
}

/** Pengaturan audio */
export interface AudioSettings {
  bgmEnabled: boolean;
  bgmVolume: number;
  sfxEnabled: boolean;
  sfxVolume: number;
}

/** Callback dari Game ke UI */
export interface GameCallbacks {
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelUpdate: (level: number, mapName: string) => void;
  onTimeUpdate: (elapsedMs: number) => void;
  onGameOver: (score: number, level: number, elapsedMs: number) => void;
  onLevelUp: (level: number, mapName: string) => void;
  onPause: () => void;
}

/** Informasi tema peta */
export interface MapThemeInfo {
  id: MapTheme;
  name: string;
  displayName: string;
}
