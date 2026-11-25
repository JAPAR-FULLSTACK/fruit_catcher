/**
 * constants.ts - Konstanta global untuk PANEN! Fruit Catcher
 * Semua nilai tetap yang digunakan di seluruh game
 */

import type { FruitType, MapThemeInfo } from '../game/types';

/** Ukuran logis canvas (koordinat internal tidak berubah saat diubah ukurannya) */
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 500;

/** Dimensi keranjang pemain */
export const BASKET_WIDTH = 90;
export const BASKET_HEIGHT = 50;

/** Kecepatan keranjang dalam piksel per detik */
export const BASKET_SPEED = 350;

/** Jumlah nyawa awal */
export const INITIAL_LIVES = 3;

/** Poin yang diperoleh dari menangkap buah normal */
export const POINTS_CATCH = 10;

/** Poin yang dikurangi dari menangkap buah busuk */
export const POINTS_ROTTEN_PENALTY = 15;

/** Progress poin per level */
export const PROGRESS_PER_LEVEL = 50;

/** Level minimum agar buah busuk muncul */
export const ROTTEN_FRUIT_MIN_LEVEL = 4;

/** Probabilitas awal buah busuk (8%) */
export const ROTTEN_FRUIT_BASE_CHANCE = 0.08;

/** Probabilitas maksimum buah busuk (20%) */
export const ROTTEN_FRUIT_MAX_CHANCE = 0.20;

/** Kecepatan jatuh buah dalam piksel/detik, berdasarkan level */
export const getFruitSpeed = (level: number): number =>
  Math.min(150 + (level - 1) * 25, 420);

/** Interval spawn buah dalam milidetik, berdasarkan level */
export const getSpawnInterval = (level: number): number =>
  Math.max(1050 - (level - 1) * 75, 350);

/** Daftar jenis buah normal */
export const NORMAL_FRUIT_TYPES: FruitType[] = ['apple', 'orange', 'banana', 'grape'];

/** Daftar semua tema peta */
export const MAP_THEMES: MapThemeInfo[] = [
  { id: 'orchard', name: 'orchard', displayName: 'Kebun Hijau' },
  { id: 'tropical', name: 'tropical', displayName: 'Pulau Tropis' },
  { id: 'autumn', name: 'autumn', displayName: 'Taman Gugur' },
  { id: 'night-market', name: 'night-market', displayName: 'Pasar Malam' },
  { id: 'sunset', name: 'sunset', displayName: 'Ladang Senja' },
];

/** Dapatkan tema peta berdasarkan level */
export const getMapTheme = (level: number): MapThemeInfo =>
  MAP_THEMES[(level - 1) % MAP_THEMES.length];

/** Durasi tampilan transisi level (milidetik) */
export const LEVEL_TRANSITION_DURATION = 2200;

/** Warna palet earthy-warm */
export const COLORS = {
  green: '#4CAF50',
  greenDark: '#388E3C',
  greenLight: '#81C784',
  orange: '#FF7043',
  orangeDark: '#E64A19',
  cream: '#FFF8E1',
  creamDark: '#FFE0B2',
  brown: '#795548',
  brownDark: '#4E342E',
  brownLight: '#A1887F',
  dark: '#2C1810',
};
