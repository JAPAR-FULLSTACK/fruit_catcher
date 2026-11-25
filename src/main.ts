/**
 * main.ts - Titik masuk aplikasi PANEN! Fruit Catcher
 * Menginisialisasi aplikasi saat DOM siap
 */

import './style.css';
import { App } from './ui/App';

// Tunggu DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('app');
  if (!root) {
    console.error('[PANEN] Elemen #app tidak ditemukan!');
    return;
  }

  // Mulai aplikasi
  new App(root);
});
