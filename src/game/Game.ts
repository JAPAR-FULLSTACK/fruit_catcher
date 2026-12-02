/**
 * Game.ts - Orkestrasi utama game PANEN! Fruit Catcher
 * Mengelola game loop, state machine, spawn buah, dan logika permainan
 */

import type { GameState, GameCallbacks, FruitType } from './types';
import { Player } from './Player';
import { Fruit } from './Fruit';
import { MapManager } from './MapManager';
import { AudioManager } from './AudioManager';
import { checkCollision, isFruitOutOfBounds } from './collision';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  INITIAL_LIVES,
  POINTS_CATCH,
  POINTS_ROTTEN_PENALTY,
  PROGRESS_PER_LEVEL,
  ROTTEN_FRUIT_MIN_LEVEL,
  ROTTEN_FRUIT_BASE_CHANCE,
  ROTTEN_FRUIT_MAX_CHANCE,
  NORMAL_FRUIT_TYPES,
  getFruitSpeed,
  getSpawnInterval,
  getMapTheme,
  LEVEL_TRANSITION_DURATION,
} from '../utils/constants';
import { randomBetween, randomChoice, clamp } from '../utils/helpers';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private player: Player;
  private fruits: Fruit[] = [];
  private mapManager: MapManager;
  private audio: AudioManager;
  private callbacks: GameCallbacks;

  // Status game
  private state: GameState = 'ready';
  private displayedScore = 0;      // Skor yang ditampilkan (tidak bisa negatif)
  private progressPoints = 0;      // Poin untuk menentukan level
  private lives = INITIAL_LIVES;
  private level = 1;
  private elapsedMs = 0;

  // Timer spawn buah
  private spawnTimer = 0;

  // Timer transisi level
  private transitionTimer = 0;

  // Loop animasi
  private rafId = 0;
  private lastTimestamp = 0;

  constructor(
    canvas: HTMLCanvasElement,
    audio: AudioManager,
    callbacks: GameCallbacks
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context tidak tersedia');
    this.ctx = ctx;

    this.player = new Player();
    this.mapManager = new MapManager();
    this.audio = audio;
    this.callbacks = callbacks;

    // Ukuran logis canvas
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;
  }

  /** Mulai permainan baru */
  start(): void {
    this.reset();
    this.state = 'playing';
    this.player.attachKeyboard();
    this.audio.startBGM();
    this.lastTimestamp = performance.now();
    this.loop(this.lastTimestamp);
  }

  /** Reset semua state ke kondisi awal */
  private reset(): void {
    this.fruits = [];
    this.displayedScore = 0;
    this.progressPoints = 0;
    this.lives = INITIAL_LIVES;
    this.level = 1;
    this.elapsedMs = 0;
    this.spawnTimer = 0;
    this.transitionTimer = 0;
    this.player.reset();

    const theme = getMapTheme(this.level);
    this.mapManager.setTheme(theme.id);

    // Callback awal
    this.callbacks.onScoreUpdate(0);
    this.callbacks.onLivesUpdate(INITIAL_LIVES);
    this.callbacks.onLevelUpdate(1, theme.displayName);
    this.callbacks.onTimeUpdate(0);
  }

  /** Jeda game */
  pause(): void {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    cancelAnimationFrame(this.rafId);
  }

  /** Lanjutkan game */
  resume(): void {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.lastTimestamp = performance.now();
    this.loop(this.lastTimestamp);
  }

  /** Hentikan game sepenuhnya */
  stop(): void {
    cancelAnimationFrame(this.rafId);
    this.state = 'gameover';
    this.player.detachKeyboard();
    this.audio.stopBGM();
  }

  /** Restart game dari awal */
  restart(): void {
    this.stop();
    this.start();
  }

  /** Atur input sentuh untuk gerakan keranjang */
  setTouchInput(left: boolean, right: boolean): void {
    this.player.setTouchInput(left, right);
  }

  /** Atur kecepatan sentuh dari drag */
  setTouchVelocity(vx: number): void {
    this.player.setTouchVelocity(vx);
  }

  // ===== GAME LOOP =====

  private loop = (timestamp: number): void => {
    if (this.state !== 'playing' && this.state !== 'level-transition') return;

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05); // Maks 50ms
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.draw();

    this.rafId = requestAnimationFrame(this.loop);
  };

  // ===== UPDATE =====

  private update(dt: number): void {
    if (this.state === 'level-transition') {
      this.transitionTimer -= dt * 1000;
      this.mapManager.update(dt);
      if (this.transitionTimer <= 0) {
        this.state = 'playing';
      }
      return;
    }

    // Perbarui timer
    this.elapsedMs += dt * 1000;
    this.callbacks.onTimeUpdate(this.elapsedMs);

    // Perbarui map (animasi latar)
    this.mapManager.update(dt);

    // Perbarui pemain
    this.player.update(dt);

    // Spawn buah
    this.spawnTimer -= dt * 1000;
    if (this.spawnTimer <= 0) {
      this.spawnFruit();
      this.spawnTimer = getSpawnInterval(this.level);
    }

    // Perbarui buah dan periksa tabrakan
    const playerData = this.player.getData();
    for (let i = this.fruits.length - 1; i >= 0; i--) {
      const fruit = this.fruits[i];
      fruit.update(dt);

      const fruitData = fruit.getData();

      // Cek tabrakan dengan keranjang
      if (checkCollision(fruitData, playerData)) {
        this.handleCatch(fruit);
        this.fruits.splice(i, 1);
        continue;
      }

      // Cek apakah buah keluar dari layar
      if (isFruitOutOfBounds(fruitData, CANVAS_HEIGHT)) {
        this.handleMiss(fruit);
        this.fruits.splice(i, 1);
      }
    }
  }

  /** Tangani buah yang tertangkap */
  private handleCatch(fruit: Fruit): void {
    this.player.triggerBounce();

if (fruit.type === 'bomb') {
       // Bomb memberikan poin ganda dan efek visual, biasanya muncul di level lanjutan
       this.displayedScore += POINTS_CATCH * 2;
       this.progressPoints += POINTS_CATCH * 2;
       this.audio.playCatch(); // reuse catch sound for now
     } else if (fruit.type === 'rotten') {
       // Buah busuk: kurangi skor (min 0), tidak kurangi nyawa
       this.displayedScore = Math.max(0, this.displayedScore - POINTS_ROTTEN_PENALTY);
       this.audio.playRotten();
     } else {
       // Buah normal: tambah skor dan progress
       this.displayedScore += POINTS_CATCH;
       this.progressPoints += POINTS_CATCH;
       this.audio.playCatch();

       // Periksa level up
       const newLevel = Math.floor(this.progressPoints / PROGRESS_PER_LEVEL) + 1;
       if (newLevel > this.level) {
         this.levelUp(newLevel);
         return; // levelUp akan handle callback
       }
     }

    this.callbacks.onScoreUpdate(this.displayedScore);
  }

  /** Tangani buah yang terlewat */
  private handleMiss(fruit: Fruit): void {
    if (fruit.type === 'rotten') {
      // Buah busuk terlewat: tidak ada penalti
      return;
    }

    // Buah normal terlewat: kurangi nyawa
    this.lives = Math.max(0, this.lives - 1);
    this.audio.playMiss();
    this.callbacks.onLivesUpdate(this.lives);

    if (this.lives <= 0) {
      this.triggerGameOver();
    }
  }

  /** Naik level */
  private levelUp(newLevel: number): void {
    this.level = newLevel;
    const theme = getMapTheme(this.level);
    this.mapManager.setTheme(theme.id);

    this.audio.playLevelUp();
    this.callbacks.onScoreUpdate(this.displayedScore);
    this.callbacks.onLevelUpdate(this.level, theme.displayName);
    this.callbacks.onLevelUp(this.level, theme.displayName);

    // Masuk ke state transisi level
    this.state = 'level-transition';
    this.transitionTimer = LEVEL_TRANSITION_DURATION;
    this.fruits = []; // Bersihkan buah saat transisi
  }

  /** Trigger game over */
  private triggerGameOver(): void {
    this.state = 'gameover';
    cancelAnimationFrame(this.rafId);
    this.player.detachKeyboard();
    this.audio.stopBGM();
    this.audio.playGameOver();

    setTimeout(() => {
      this.callbacks.onGameOver(this.displayedScore, this.level, this.elapsedMs);
    }, 300);
  }

  /** Spawn buah baru di posisi acak */
  private spawnFruit(): void {
    const speed = getFruitSpeed(this.level);
    const x = randomBetween(30, CANVAS_WIDTH - 30);

    let type: FruitType;
    if (this.level >= ROTTEN_FRUIT_MIN_LEVEL) {
      const rottenChance = clamp(
        ROTTEN_FRUIT_BASE_CHANCE + (this.level - ROTTEN_FRUIT_MIN_LEVEL) * 0.015,
        0,
        ROTTEN_FRUIT_MAX_CHANCE
      );
      type = Math.random() < rottenChance ? 'rotten' : randomChoice(NORMAL_FRUIT_TYPES);
    } else {
      type = randomChoice(NORMAL_FRUIT_TYPES);
    }

    this.fruits.push(new Fruit(x, speed, type));
  }

  // ===== DRAW =====

  private draw(): void {
    const ctx = this.ctx;
    const w = CANVAS_WIDTH;
    const h = CANVAS_HEIGHT;

    // Bersihkan canvas
    ctx.clearRect(0, 0, w, h);

    // Gambar peta/latar belakang
    this.mapManager.draw(ctx, w, h);

    // Gambar buah-buah
    for (const fruit of this.fruits) {
      fruit.draw(ctx);
    }

    // Gambar pemain (keranjang)
    this.player.draw(ctx);

    // Overlay transisi level
    if (this.state === 'level-transition') {
      this.drawLevelTransitionOverlay(ctx, w, h);
    }
  }

  /** Gambar overlay saat transisi level di dalam canvas */
  private drawLevelTransitionOverlay(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ): void {
    const theme = getMapTheme(this.level);
    const progress = Math.max(0, this.transitionTimer / LEVEL_TRANSITION_DURATION);

    // Kalkulasi opacity (fade in/out)
    let alpha = 1;
    if (progress > 0.8) {
      alpha = (1 - progress) / 0.2;
    } else if (progress < 0.15) {
      alpha = progress / 0.15;
    }

    ctx.save();
    ctx.globalAlpha = alpha;

    // Panel tengah
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 180, h / 2 - 70, 360, 140, 20);
    ctx.fill();

    // Teks LEVEL UP!
    ctx.fillStyle = '#FF7043';
    ctx.font = 'bold 42px "Fraunces", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LEVEL UP!', w / 2, h / 2 - 25);

    // Level baru
    ctx.fillStyle = '#FFF8E1';
    ctx.font = 'bold 20px "DM Sans", sans-serif';
    ctx.fillText(`Level ${this.level}`, w / 2, h / 2 + 15);

    // Nama peta
    ctx.fillStyle = '#81C784';
    ctx.font = '500 15px "DM Sans", sans-serif';
    ctx.fillText(theme.displayName, w / 2, h / 2 + 42);

    ctx.restore();
  }

  /** Ambil state game saat ini */
  getState(): GameState {
    return this.state;
  }
}
