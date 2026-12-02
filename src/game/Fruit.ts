/**
 * Fruit.ts - Kelas buah yang jatuh untuk PANEN! Fruit Catcher
 * Mengelola pergerakan buah dan menggambarnya di canvas dengan bentuk geometris
 */

import type { Fruit as FruitData, FruitType } from './types';
import { COLORS } from '../utils/constants';

export class Fruit {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  type: FruitType;
  rotation: number;
  private rotationSpeed: number;
  private wobble: number;
  private wobbleSpeed: number;

  constructor(x: number, speed: number, type: FruitType) {
    this.x = x;
    this.y = -30;
    this.type = type;
    this.speed = speed;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 2.5;
    this.wobble = 0;
    this.wobbleSpeed = 2 + Math.random() * 2;

// Ukuran berdasarkan jenis buah
   if (type === 'banana') {
     this.width = 36;
     this.height = 36;
   } else if (type === 'grape') {
     this.width = 34;
     this.height = 36;
   } else if (type === 'bomb') {
     this.width = 40;
     this.height = 40;
   } else {
     this.width = 30;
     this.height = 30;
   }
  }

  /** Perbarui posisi buah berdasarkan deltaTime */
  update(dt: number): void {
    this.y += this.speed * dt;
    this.rotation += this.rotationSpeed * dt;
    this.wobble += this.wobbleSpeed * dt;
  }

  /** Ambil data buah untuk deteksi tabrakan */
  getData(): FruitData {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      speed: this.speed,
      type: this.type,
      rotation: this.rotation,
    };
  }

  /** Gambar buah di canvas */
  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

switch (this.type) {
       case 'apple':
         this.drawApple(ctx);
         break;
       case 'orange':
         this.drawOrange(ctx);
         break;
       case 'banana':
         this.drawBanana(ctx);
         break;
       case 'grape':
         this.drawGrape(ctx);
         break;
       case 'rotten':
         this.drawRotten(ctx);
         break;
       case 'bomb':
           // Gambar bomb: lingkaran merah dengan tali lilin
           const r = 20;
           ctx.fillStyle = '#FF5252';
           ctx.beginPath();
           ctx.arc(0, 0, r, 0, Math.PI * 2);
           ctx.fill();
           ctx.fillStyle = '#FFEB3B';
           ctx.fillRect(-r + 5, -r - 5, r - 10, 5);
           break;
    }

    ctx.restore();
  }

  /** Gambar apel - lingkaran merah + daun hijau + highlight */
  private drawApple(ctx: CanvasRenderingContext2D): void {
    const r = 14;

    // Bayangan
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(2, 3, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Badan apel
    const grad = ctx.createRadialGradient(-3, -4, 2, 0, 0, r);
    grad.addColorStop(0, '#EF5350');
    grad.addColorStop(0.6, '#C62828');
    grad.addColorStop(1, '#7f0000');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Lekukan atas apel
    ctx.fillStyle = '#7f0000';
    ctx.beginPath();
    ctx.arc(0, -r + 4, 5, 0, Math.PI);
    ctx.fill();

    // Tangkai
    ctx.strokeStyle = COLORS.brownDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r + 2);
    ctx.quadraticCurveTo(4, -r - 6, 2, -r - 10);
    ctx.stroke();

    // Daun kecil
    ctx.fillStyle = COLORS.green;
    ctx.beginPath();
    ctx.ellipse(5, -r - 4, 7, 4, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.greenDark;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-4, -5, 4, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Gambar jeruk - lingkaran oranye + tekstur titik + tangkai */
  private drawOrange(ctx: CanvasRenderingContext2D): void {
    const r = 14;

    // Bayangan
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(2, 3, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Badan jeruk
    const grad = ctx.createRadialGradient(-3, -4, 2, 0, 0, r);
    grad.addColorStop(0, '#FFB74D');
    grad.addColorStop(0.5, '#FF7043');
    grad.addColorStop(1, '#BF360C');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Tekstur kulit jeruk (titik-titik kecil)
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    const dots = [[3, 2], [-4, 1], [2, -5], [-2, 6], [6, -2], [-6, -4]];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(dx, dy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tangkai
    ctx.strokeStyle = COLORS.brownDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r + 1);
    ctx.lineTo(0, -r - 7);
    ctx.stroke();

    // Daun kecil
    ctx.fillStyle = COLORS.green;
    ctx.beginPath();
    ctx.ellipse(4, -r - 3, 6, 3, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.greenDark;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.ellipse(-4, -5, 4, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Gambar pisang - bentuk melengkung menggunakan arc */
  private drawBanana(ctx: CanvasRenderingContext2D): void {
    // Bayangan
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.ellipse(2, 10, 14, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Badan pisang - lengkungan
    const grad = ctx.createLinearGradient(-10, -14, 10, 14);
    grad.addColorStop(0, '#FFF176');
    grad.addColorStop(0.4, '#FFEE58');
    grad.addColorStop(1, '#F9A825');
    ctx.fillStyle = grad;

    ctx.beginPath();
    // Luar atas (punggung pisang)
    ctx.moveTo(-8, -14);
    ctx.bezierCurveTo(10, -16, 18, 0, 10, 14);
    // Ujung bawah
    ctx.quadraticCurveTo(8, 16, 6, 14);
    // Dalam bawah (perut pisang)
    ctx.bezierCurveTo(14, 2, 6, -10, -6, -12);
    // Ujung atas
    ctx.quadraticCurveTo(-8, -13, -8, -14);
    ctx.closePath();
    ctx.fill();

    // Garis tepi
    ctx.strokeStyle = '#F57F17';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Garis tengah pisang
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-7, -13);
    ctx.bezierCurveTo(10, -14, 16, 2, 8, 14);
    ctx.stroke();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.ellipse(-2, -4, 3, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Gambar anggur - kumpulan lingkaran ungu */
  private drawGrape(ctx: CanvasRenderingContext2D): void {
    // Posisi tiap biji anggur (cluster)
    const berries = [
      { x: -7, y: 4, r: 7 },
      { x: 7, y: 4, r: 7 },
      { x: 0, y: -2, r: 7 },
      { x: -4, y: 10, r: 6 },
      { x: 5, y: 10, r: 6 },
      { x: 1, y: 15, r: 5.5 },
    ];

    // Bayangan
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(2, 20, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tangkai
    ctx.strokeStyle = COLORS.brown;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(0, -15);
    ctx.stroke();

    // Daun kecil
    ctx.fillStyle = COLORS.greenLight;
    ctx.beginPath();
    ctx.ellipse(5, -13, 6, 3.5, 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Gambar tiap biji anggur
    for (const b of berries) {
      const grad = ctx.createRadialGradient(b.x - 2, b.y - 2, 1, b.x, b.y, b.r);
      grad.addColorStop(0, '#CE93D8');
      grad.addColorStop(0.5, '#8E24AA');
      grad.addColorStop(1, '#4A148C');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      // Highlight kecil
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.ellipse(b.x - 2, b.y - 2, b.r * 0.3, b.r * 0.4, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Gambar buah busuk - lingkaran gelap dengan tanda X */
  private drawRotten(ctx: CanvasRenderingContext2D): void {
    const r = 14;

    ctx.save();
    ctx.globalAlpha = 0.88;

    // Bayangan
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(2, 3, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Badan buah busuk
    const grad = ctx.createRadialGradient(-3, -4, 2, 0, 0, r);
    grad.addColorStop(0, '#6D4C41');
    grad.addColorStop(0.5, '#3E2723');
    grad.addColorStop(1, '#1a0a06');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Bintik-bintik busuk
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    [[4, 3], [-5, 1], [2, -6], [-3, 5]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tanda X
    ctx.strokeStyle = '#FF5252';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(5, 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, -5);
    ctx.lineTo(-5, 5);
    ctx.stroke();

    // Lingkaran tepi
    ctx.strokeStyle = '#3E2723';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}
