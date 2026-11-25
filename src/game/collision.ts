/**
 * collision.ts - Deteksi tabrakan AABB untuk PANEN! Fruit Catcher
 * Fungsi untuk mendeteksi apakah buah tertangkap oleh keranjang
 */

import type { Player, Fruit } from './types';

/**
 * Deteksi tabrakan AABB (Axis-Aligned Bounding Box) antara buah dan keranjang.
 * Mengembalikan true jika buah dan keranjang bertumpang tindih.
 */
export function checkCollision(fruit: Fruit, player: Player): boolean {
  const fruitLeft = fruit.x - fruit.width / 2;
  const fruitRight = fruit.x + fruit.width / 2;
  const fruitTop = fruit.y - fruit.height / 2;
  const fruitBottom = fruit.y + fruit.height / 2;

  const playerLeft = player.x - player.width / 2;
  const playerRight = player.x + player.width / 2;
  const playerTop = player.y;
  const playerBottom = player.y + player.height;

  return (
    fruitRight > playerLeft &&
    fruitLeft < playerRight &&
    fruitBottom > playerTop &&
    fruitTop < playerBottom
  );
}

/**
 * Periksa apakah buah sudah keluar dari batas bawah canvas.
 * Mengembalikan true jika buah telah melewati batas.
 */
export function isFruitOutOfBounds(fruit: Fruit, canvasHeight: number): boolean {
  return fruit.y - fruit.height / 2 > canvasHeight;
}
