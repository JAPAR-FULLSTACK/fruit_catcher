/**
 * helpers.ts - Fungsi pembantu umum untuk PANEN! Fruit Catcher
 * Utilitas kecil yang digunakan di berbagai bagian aplikasi
 */

/** Format milidetik menjadi string mm:ss */
export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Bilangan acak antara min (inklusif) dan max (inklusif) */
export function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/** Bilangan bulat acak antara min (inklusif) dan max (inklusif) */
export function randomIntBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Pilih elemen acak dari array */
export function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Batasi nilai antara min dan max */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Format tanggal dari timestamp ISO string ke format lokal */
export function formatDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

/** Lerp (linear interpolation) antara dua nilai */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
