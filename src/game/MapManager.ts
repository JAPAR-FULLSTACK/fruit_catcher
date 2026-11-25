/**
 * MapManager.ts - Manajer tema peta untuk PANEN! Fruit Catcher
 * Menggambar latar belakang 5 tema dengan lapisan visual berbeda
 */

import type { MapTheme } from './types';
import { COLORS } from '../utils/constants';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
}

export class MapManager {
  private currentTheme: MapTheme = 'orchard';
  private particles: Particle[] = [];
  private particleTimer = 0;
  private starPositions: Array<{ x: number; y: number; r: number; blink: number }> = [];
  private lanternPositions: Array<{ x: number; y: number; sway: number }> = [];
  private time = 0;

  constructor() {
    this.generateStars();
    this.generateLanterns();
  }

  private generateStars(): void {
    this.starPositions = [];
    for (let i = 0; i < 60; i++) {
      this.starPositions.push({
        x: Math.random() * 800,
        y: Math.random() * 300,
        r: 0.5 + Math.random() * 1.5,
        blink: Math.random() * Math.PI * 2,
      });
    }
  }

  private generateLanterns(): void {
    this.lanternPositions = [];
    for (let i = 0; i < 6; i++) {
      this.lanternPositions.push({
        x: 60 + i * 130,
        y: 60 + Math.random() * 40,
        sway: Math.random() * Math.PI * 2,
      });
    }
  }

  setTheme(theme: MapTheme): void {
    this.currentTheme = theme;
    this.particles = [];
    this.time = 0;
  }

  update(dt: number): void {
    this.time += dt;

    // Perbarui partikel (daun gugur untuk tema autumn)
    if (this.currentTheme === 'autumn') {
      this.particleTimer += dt;
      if (this.particleTimer > 0.3) {
        this.particleTimer = 0;
        this.spawnLeaf();
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotationSpeed * dt;
      p.opacity -= 0.003;
      if (p.opacity <= 0 || p.y > 500) {
        this.particles.splice(i, 1);
      }
    }
  }

  private spawnLeaf(): void {
    const colors = ['#FF8F00', '#E65100', '#E53935', '#FF7043', '#F9A825'];
    this.particles.push({
      x: Math.random() * 800,
      y: -10,
      vx: (Math.random() - 0.5) * 40,
      vy: 30 + Math.random() * 50,
      size: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 0.8 + Math.random() * 0.2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 3,
    });
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    switch (this.currentTheme) {
      case 'orchard':
        this.drawOrchard(ctx, w, h);
        break;
      case 'tropical':
        this.drawTropical(ctx, w, h);
        break;
      case 'autumn':
        this.drawAutumn(ctx, w, h);
        break;
      case 'night-market':
        this.drawNightMarket(ctx, w, h);
        break;
      case 'sunset':
        this.drawSunset(ctx, w, h);
        break;
    }
  }

  // ========== TEMA 1: KEBUN HIJAU ==========
  private drawOrchard(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Langit biru
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#87CEEB');
    sky.addColorStop(1, '#B3E5FC');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.65);

    // Awan
    this.drawCloud(ctx, 80 + Math.sin(this.time * 0.1) * 5, 60, 70, 30);
    this.drawCloud(ctx, 320 + Math.sin(this.time * 0.07) * 4, 40, 90, 35);
    this.drawCloud(ctx, 600 + Math.sin(this.time * 0.09) * 6, 70, 75, 28);

    // Bukit hijau (midground)
    ctx.fillStyle = '#66BB6A';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65);
    ctx.quadraticCurveTo(w * 0.25, h * 0.4, w * 0.5, h * 0.58);
    ctx.quadraticCurveTo(w * 0.75, h * 0.72, w, h * 0.55);
    ctx.lineTo(w, h * 0.65);
    ctx.closePath();
    ctx.fill();

    // Bukit lebih gelap di belakang
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65);
    ctx.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.62);
    ctx.quadraticCurveTo(w * 0.8, h * 0.68, w, h * 0.6);
    ctx.lineTo(w, h * 0.65);
    ctx.closePath();
    ctx.fill();

    // Tanah
    const ground = ctx.createLinearGradient(0, h * 0.65, 0, h);
    ground.addColorStop(0, '#7CB342');
    ground.addColorStop(0.3, '#558B2F');
    ground.addColorStop(1, '#33691E');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    // Pohon apel kiri
    this.drawAppleTree(ctx, 90, h * 0.65, 70);
    this.drawAppleTree(ctx, 220, h * 0.65, 60);

    // Pohon apel kanan
    this.drawAppleTree(ctx, 630, h * 0.65, 65);
    this.drawAppleTree(ctx, 730, h * 0.65, 55);

    // Rumput
    this.drawGrassStripes(ctx, w, h);
  }

  private drawCloud(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.3, y - h * 0.15, w * 0.4, h * 0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(x - w * 0.3, y + h * 0.05, w * 0.35, h * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawAppleTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    size: number
  ): void {
    // Batang
    ctx.fillStyle = COLORS.brown;
    ctx.fillRect(x - 6, groundY - size * 0.7, 12, size * 0.7);

    // Daun (lingkaran hijau berlapis)
    const leafY = groundY - size * 0.7;
    ctx.fillStyle = '#2E7D32';
    ctx.beginPath();
    ctx.arc(x, leafY - size * 0.4, size * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#388E3C';
    ctx.beginPath();
    ctx.arc(x - size * 0.25, leafY - size * 0.25, size * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + size * 0.25, leafY - size * 0.2, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.arc(x, leafY - size * 0.55, size * 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Buah apel kecil di pohon
    ctx.fillStyle = '#E53935';
    [[x - 15, leafY - size * 0.1], [x + 12, leafY - size * 0.25], [x - 5, leafY - size * 0.5]].forEach(([ax, ay]) => {
      ctx.beginPath();
      ctx.arc(ax, ay, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  private drawGrassStripes(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    for (let i = 0; i < w; i += 30) {
      ctx.fillRect(i, h * 0.65, 15, h * 0.35);
    }
  }

  // ========== TEMA 2: PULAU TROPIS ==========
  private drawTropical(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Langit cyan
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, '#00BCD4');
    sky.addColorStop(1, '#80DEEA');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.6);

    // Matahari
    const sunX = w * 0.75;
    const sunY = h * 0.15;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 40);
    sunGrad.addColorStop(0, '#FFF176');
    sunGrad.addColorStop(0.4, '#FFD54F');
    sunGrad.addColorStop(1, 'rgba(255, 213, 79, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 40, 0, Math.PI * 2);
    ctx.fill();

    // Lautan
    const ocean = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.72);
    ocean.addColorStop(0, '#0288D1');
    ocean.addColorStop(1, '#01579B');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, h * 0.55, w, h * 0.17);

    // Gelombang laut
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    for (let wave = 0; wave < 3; wave++) {
      ctx.beginPath();
      const waveY = h * 0.57 + wave * 15;
      for (let x = 0; x < w; x += 4) {
        const y = waveY + Math.sin(x * 0.03 + this.time * 1.5 + wave) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Pasir
    const sand = ctx.createLinearGradient(0, h * 0.65, 0, h);
    sand.addColorStop(0, '#FFE082');
    sand.addColorStop(0.4, '#FFD54F');
    sand.addColorStop(1, '#FFA000');
    ctx.fillStyle = sand;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65);
    ctx.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.67);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Pohon kelapa
    this.drawPalmTree(ctx, 80, h * 0.67, 110);
    this.drawPalmTree(ctx, 700, h * 0.68, 100);

    // Awan tropis
    this.drawCloud(ctx, 180, 50, 80, 32);
    this.drawCloud(ctx, 500, 35, 100, 38);
  }

  private drawPalmTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    height: number
  ): void {
    // Batang melengkung
    ctx.strokeStyle = '#8D6E63';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.quadraticCurveTo(x + 15, groundY - height * 0.5, x + 5, groundY - height);
    ctx.stroke();

    ctx.lineWidth = 7;
    ctx.strokeStyle = '#795548';
    ctx.stroke();

    // Ruas-ruas batang
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const bx = x + 15 * t + 5 * t;
      const by = groundY - height * t;
      ctx.beginPath();
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx + 5, by);
      ctx.stroke();
    }

    // Daun kelapa (pelepah)
    const topX = x + 5;
    const topY = groundY - height;
    const frondAngles = [-0.5, -0.2, 0.1, 0.4, 0.7, 1.0, 1.3, -0.8];
    for (const angle of frondAngles) {
      ctx.save();
      ctx.translate(topX, topY);
      ctx.rotate(angle - Math.PI / 2);
      ctx.fillStyle = '#2E7D32';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(10, -15, 35, -25, 50, -10);
      ctx.bezierCurveTo(35, -5, 10, -5, 0, 0);
      ctx.fill();

      // Tulang daun
      ctx.strokeStyle = '#1B5E20';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(10, -10, 30, -18, 50, -10);
      ctx.stroke();
      ctx.restore();
    }

    // Kelapa
    ctx.fillStyle = '#8D6E63';
    [[topX - 10, topY + 5], [topX + 8, topY + 8], [topX, topY + 12]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ========== TEMA 3: TAMAN GUGUR ==========
  private drawAutumn(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Langit oranye-merah
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#E65100');
    sky.addColorStop(0.4, '#FF8F00');
    sky.addColorStop(1, '#FFB300');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.65);

    // Matahari senja
    const sunGrad = ctx.createRadialGradient(w * 0.4, h * 0.3, 5, w * 0.4, h * 0.3, 50);
    sunGrad.addColorStop(0, 'rgba(255, 240, 150, 0.9)');
    sunGrad.addColorStop(1, 'rgba(255, 200, 50, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.4, h * 0.3, 50, 0, Math.PI * 2);
    ctx.fill();

    // Tanah musim gugur
    const ground = ctx.createLinearGradient(0, h * 0.65, 0, h);
    ground.addColorStop(0, '#6D4C41');
    ground.addColorStop(0.3, '#4E342E');
    ground.addColorStop(1, '#3E2723');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    // Pohon gugur
    this.drawAutumnTree(ctx, 100, h * 0.65, 80, '#C62828');
    this.drawAutumnTree(ctx, 240, h * 0.65, 70, '#E65100');
    this.drawAutumnTree(ctx, 580, h * 0.65, 75, '#FF8F00');
    this.drawAutumnTree(ctx, 710, h * 0.65, 65, '#AD1457');

    // Daun gugur (partikel)
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      // Bentuk daun sederhana
      ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawAutumnTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    size: number,
    color: string
  ): void {
    // Batang
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(x - 7, groundY - size * 0.7, 14, size * 0.7);

    // Cabang
    ctx.strokeStyle = '#3E2723';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, groundY - size * 0.5);
    ctx.lineTo(x - size * 0.3, groundY - size * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, groundY - size * 0.5);
    ctx.lineTo(x + size * 0.25, groundY - size * 0.75);
    ctx.stroke();

    // Daun berwarna (gumpalan)
    ctx.fillStyle = color;
    const clusters = [
      { ox: 0, oy: -size * 0.65, r: size * 0.55 },
      { ox: -size * 0.3, oy: -size * 0.5, r: size * 0.4 },
      { ox: size * 0.28, oy: -size * 0.45, r: size * 0.38 },
    ];
    for (const c of clusters) {
      ctx.beginPath();
      ctx.arc(x + c.ox, groundY + c.oy, c.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Variasi warna lebih terang
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.beginPath();
    ctx.arc(x - size * 0.1, groundY - size * 0.72, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // ========== TEMA 4: PASAR MALAM ==========
  private drawNightMarket(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Langit malam gelap
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#0A0A1A');
    sky.addColorStop(0.5, '#1A237E');
    sky.addColorStop(1, '#283593');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.65);

    // Bintang-bintang
    for (const star of this.starPositions) {
      const brightness = 0.5 + 0.5 * Math.sin(this.time * 1.5 + star.blink);
      ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bulan
    ctx.fillStyle = '#FFF9C4';
    ctx.beginPath();
    ctx.arc(w * 0.15, h * 0.12, 28, 0, Math.PI * 2);
    ctx.fill();
    // Kawah bulan kecil
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    [[w * 0.12, h * 0.09], [w * 0.17, h * 0.15], [w * 0.13, h * 0.14]].forEach(([mx, my]) => {
      ctx.beginPath();
      ctx.arc(mx, my, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tanah (aspal/jalan)
    const ground = ctx.createLinearGradient(0, h * 0.65, 0, h);
    ground.addColorStop(0, '#1A1A2E');
    ground.addColorStop(1, '#0D0D1A');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    // Kios/stan pasar (siluet)
    this.drawMarketStall(ctx, 50, h * 0.65, 120, '#FF7043');
    this.drawMarketStall(ctx, 230, h * 0.65, 110, '#4CAF50');
    this.drawMarketStall(ctx, 590, h * 0.65, 115, '#FF7043');
    this.drawMarketStall(ctx, 700, h * 0.65, 100, '#FFC107');

    // Lampion-lampion
    for (const lantern of this.lanternPositions) {
      const swayX = Math.sin(this.time + lantern.sway) * 5;
      this.drawLantern(ctx, lantern.x + swayX, lantern.y, this.time);
    }

    // String lampu
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 55);
    for (let x = 0; x <= w; x += 40) {
      ctx.lineTo(x, 55 + Math.sin(x * 0.1) * 8);
    }
    ctx.stroke();

    // Bola lampu kecil di string
    for (let x = 20; x < w; x += 40) {
      const y = 55 + Math.sin(x * 0.1) * 8;
      ctx.fillStyle = '#FFF176';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
      // Cahaya
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 15);
      glow.addColorStop(0, 'rgba(255, 241, 118, 0.3)');
      glow.addColorStop(1, 'rgba(255, 241, 118, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawMarketStall(
    ctx: CanvasRenderingContext2D,
    x: number,
    groundY: number,
    w: number,
    accentColor: string
  ): void {
    // Badan kios (siluet gelap)
    ctx.fillStyle = '#0D0D1A';
    ctx.fillRect(x, groundY - 70, w, 70);

    // Atap kios
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(x - 10, groundY - 70);
    ctx.lineTo(x + w + 10, groundY - 70);
    ctx.lineTo(x + w, groundY - 90);
    ctx.lineTo(x, groundY - 90);
    ctx.closePath();
    ctx.fill();

    // Cahaya dari dalam kios
    ctx.fillStyle = 'rgba(255, 200, 100, 0.08)';
    ctx.fillRect(x + 5, groundY - 65, w - 10, 60);

    // Jendela/etalase
    ctx.fillStyle = 'rgba(255, 200, 100, 0.2)';
    ctx.fillRect(x + 10, groundY - 55, w - 20, 30);
  }

  private drawLantern(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    // Cahaya lampion
    const glow = ctx.createRadialGradient(x, y + 15, 2, x, y + 15, 40);
    glow.addColorStop(0, 'rgba(255, 100, 50, 0.4)');
    glow.addColorStop(1, 'rgba(255, 100, 50, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y + 15, 40, 0, Math.PI * 2);
    ctx.fill();

    // Benang gantung
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y - 15);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Badan lampion (merah)
    const lanternGrad = ctx.createRadialGradient(x - 5, y + 10, 2, x, y + 15, 18);
    lanternGrad.addColorStop(0, '#FF7043');
    lanternGrad.addColorStop(0.6, '#E53935');
    lanternGrad.addColorStop(1, '#B71C1C');
    ctx.fillStyle = lanternGrad;
    ctx.beginPath();
    ctx.ellipse(x, y + 15, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lingkaran dekorasi
    ctx.strokeStyle = 'rgba(255, 200, 100, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y + 15, 12, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rumbai bawah
    ctx.strokeStyle = '#FFD54F';
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      const frX = x + i * 4;
      ctx.beginPath();
      ctx.moveTo(frX, y + 30);
      ctx.lineTo(frX + Math.sin(time * 2 + i) * 3, y + 38);
      ctx.stroke();
    }
  }

  // ========== TEMA 5: LADANG SENJA ==========
  private drawSunset(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Langit senja gradien
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#1A237E');
    sky.addColorStop(0.3, '#7B1FA2');
    sky.addColorStop(0.6, '#E64A19');
    sky.addColorStop(0.85, '#FF8F00');
    sky.addColorStop(1, '#FFB300');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.65);

    // Matahari di cakrawala
    const sunGrad = ctx.createRadialGradient(w / 2, h * 0.63, 5, w / 2, h * 0.63, 70);
    sunGrad.addColorStop(0, 'rgba(255, 240, 150, 1)');
    sunGrad.addColorStop(0.3, 'rgba(255, 200, 50, 0.8)');
    sunGrad.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.65, 70, 0, Math.PI * 2);
    ctx.fill();

    // Siluet pegunungan jauh
    ctx.fillStyle = '#1A0A2E';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65);
    ctx.lineTo(0, h * 0.52);
    ctx.lineTo(80, h * 0.4);
    ctx.lineTo(160, h * 0.52);
    ctx.lineTo(260, h * 0.37);
    ctx.lineTo(360, h * 0.5);
    ctx.lineTo(440, h * 0.42);
    ctx.lineTo(540, h * 0.55);
    ctx.lineTo(650, h * 0.38);
    ctx.lineTo(760, h * 0.5);
    ctx.lineTo(w, h * 0.44);
    ctx.lineTo(w, h * 0.65);
    ctx.closePath();
    ctx.fill();

    // Siluet tanah/ladang
    const ground = ctx.createLinearGradient(0, h * 0.65, 0, h);
    ground.addColorStop(0, '#1B2838');
    ground.addColorStop(0.3, '#0D1B2A');
    ground.addColorStop(1, '#060D15');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    // Siluet tanaman/padi
    this.drawCropSilhouettes(ctx, w, h * 0.65);

    // Siluet pohon ladang
    this.drawSunsetTree(ctx, 60, h * 0.65);
    this.drawSunsetTree(ctx, 720, h * 0.65);

    // Refleksi sinar matahari di tanah
    const sunReflect = ctx.createLinearGradient(w / 2 - 60, h * 0.65, w / 2 + 60, h * 0.65);
    sunReflect.addColorStop(0, 'rgba(255, 200, 50, 0)');
    sunReflect.addColorStop(0.5, 'rgba(255, 200, 50, 0.1)');
    sunReflect.addColorStop(1, 'rgba(255, 200, 50, 0)');
    ctx.fillStyle = sunReflect;
    ctx.fillRect(w / 2 - 100, h * 0.65, 200, h * 0.35);
  }

  private drawCropSilhouettes(ctx: CanvasRenderingContext2D, w: number, groundY: number): void {
    ctx.fillStyle = '#0D1B2A';
    for (let x = 0; x < w; x += 18) {
      const h = 15 + Math.sin(x * 0.2) * 8;
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.bezierCurveTo(x, groundY - h * 0.6, x + 5, groundY - h, x + 2, groundY - h - 5);
      ctx.bezierCurveTo(x + 8, groundY - h, x + 12, groundY - h * 0.5, x + 12, groundY);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawSunsetTree(ctx: CanvasRenderingContext2D, x: number, groundY: number): void {
    ctx.fillStyle = '#060D15';
    // Batang
    ctx.fillRect(x - 8, groundY - 90, 16, 90);
    // Cabang
    ctx.beginPath();
    ctx.moveTo(x, groundY - 70);
    ctx.lineTo(x - 50, groundY - 100);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#060D15';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, groundY - 55);
    ctx.lineTo(x + 45, groundY - 85);
    ctx.stroke();

    // Daun (siluet bulat gelap)
    ctx.fillStyle = '#060D15';
    ctx.beginPath();
    ctx.arc(x, groundY - 100, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 35, groundY - 85, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 30, groundY - 80, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Gambar overlay nama tema saat transisi level */
  drawTransitionOverlay(ctx: CanvasRenderingContext2D, w: number, _h: number, themeName: string): void {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(w * 0.5 - 150, 15, 300, 36);
    ctx.fillStyle = COLORS.cream;
    ctx.font = '500 14px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Peta: ${themeName}`, w * 0.5, 33);
    ctx.restore();
  }
}
