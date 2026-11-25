/**
 * App.ts - Kontroler aplikasi utama untuk PANEN! Fruit Catcher
 * Mengelola visibilitas layar, routing, dan orkestrasi komponen UI + Game
 */

import { Game } from '../game/Game';
import { AudioManager } from '../game/AudioManager';
import { Leaderboard } from '../game/Leaderboard';
import { MainMenu } from './MainMenu';
import { GameHUD } from './GameHUD';
import { PauseModal, GameOverModal } from './Modal';
import { LeaderboardView } from './LeaderboardView';
import { SoundSettings } from './SoundSettings';
import { CreditsView } from './CreditsView';
import type { LeaderboardEntry } from '../game/types';

/** ID layar yang tersedia */
type Screen =
  | 'main-menu'
  | 'gameplay'
  | 'leaderboard'
  | 'sound'
  | 'credits';

export class App {
  private root: HTMLElement;
  private audio: AudioManager;

  // Elemen layar
  private screens: Map<Screen, HTMLElement> = new Map();

  // Komponen UI
  private mainMenu!: MainMenu;
  private gameHUD!: GameHUD;
  private leaderboardView!: LeaderboardView;
  private soundSettings!: SoundSettings;
  private creditsView!: CreditsView;

  // Modal
  private pauseModal!: PauseModal;
  private gameOverModal!: GameOverModal;

  // Game instance
  private game: Game | null = null;

  // State kontrol sentuh
  private touchLeft = false;
  private touchRight = false;
  private lastTouchX = 0;
  private lastCanvasTouchX: number | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.audio = new AudioManager();
    this.buildLayout();
    this.initComponents();
    this.setupRouting();
    this.showScreen('main-menu');
  }

  // ===== LAYOUT =====

  private buildLayout(): void {
    this.root.innerHTML = `
      <!-- Layar Menu Utama -->
      <section id="screen-main-menu" class="screen" aria-label="Menu Utama">
      </section>

      <!-- Layar Gameplay -->
      <section id="screen-gameplay" class="screen" aria-label="Gameplay">
        <div class="gameplay__wrapper">
          <div id="hud-container"></div>
          <div class="canvas-wrapper">
            <canvas id="game-canvas" aria-label="Area permainan"></canvas>
          </div>
          <div class="touch-controls" aria-label="Kontrol sentuh" role="group">
            <button
              class="touch-controls__btn"
              id="touch-left"
              aria-label="Gerak kiri"
              tabindex="-1"
            >&#8592;</button>
            <button
              class="touch-controls__btn"
              id="touch-right"
              aria-label="Gerak kanan"
              tabindex="-1"
            >&#8594;</button>
          </div>
        </div>
      </section>

      <!-- Layar Papan Skor -->
      <section id="screen-leaderboard" class="screen" aria-label="Papan Skor">
      </section>

      <!-- Layar Suara -->
      <section id="screen-sound" class="screen" aria-label="Pengaturan Suara">
      </section>

      <!-- Layar Kredit -->
      <section id="screen-credits" class="screen" aria-label="Tentang">
      </section>
    `;

    // Daftarkan semua layar
    const screenIds: Screen[] = ['main-menu', 'gameplay', 'leaderboard', 'sound', 'credits'];
    for (const id of screenIds) {
      const el = this.root.querySelector<HTMLElement>(`#screen-${id}`);
      if (el) this.screens.set(id, el);
    }
  }

  private initComponents(): void {
    // Main Menu
    const mainMenuEl = this.screens.get('main-menu')!;
    this.mainMenu = new MainMenu(mainMenuEl);

    // HUD
    const hudContainer = this.root.querySelector<HTMLElement>('#hud-container')!;
    this.gameHUD = new GameHUD(hudContainer);

    // Leaderboard
    const lbEl = this.screens.get('leaderboard')!;
    this.leaderboardView = new LeaderboardView(lbEl);

    // Sound Settings
    const soundEl = this.screens.get('sound')!;
    this.soundSettings = new SoundSettings(soundEl, this.audio);

    // Credits
    const creditsEl = this.screens.get('credits')!;
    this.creditsView = new CreditsView(creditsEl);

    // Modals
    this.pauseModal = new PauseModal();
    this.gameOverModal = new GameOverModal();

    // Kontrol sentuh pada canvas
    this.initTouchControls();
  }

  // ===== ROUTING =====

  private setupRouting(): void {
    // Main Menu tombol
    this.mainMenu.onPlay(() => {
      this.audio.init();
      this.startGame();
    });
    this.mainMenu.onSound(() => {
      this.audio.init();
      this.showScreen('sound');
    });
    this.mainMenu.onLeaderboard(() => {
      this.showScreen('leaderboard');
    });
    this.mainMenu.onCredits(() => {
      this.showScreen('credits');
    });

    // Leaderboard kembali
    this.leaderboardView.onBack(() => this.showScreen('main-menu'));

    // Sound Settings kembali
    this.soundSettings.onBack(() => this.showScreen('main-menu'));

    // Credits kembali
    this.creditsView.onBack(() => this.showScreen('main-menu'));

    // HUD pause
    this.gameHUD.onPause(() => {
      this.pauseGame();
    });

    // Pause Modal
    this.pauseModal.onResumeFn(() => this.resumeGame());
    this.pauseModal.onRestartFn(() => this.restartGame());
    this.pauseModal.onSoundFn(() => {
      // Tampilkan sound settings sebagai overlay di atas pause
      this.soundSettings.render();
      this.showScreen('sound');
    });
    this.pauseModal.onMainMenuFn(() => {
      this.game?.stop();
      this.game = null;
      this.showScreen('main-menu');
    });

    // Game Over Modal
    this.gameOverModal.onSaveScoreFn((name: string) => {
      this.saveScore(name);
    });
    this.gameOverModal.onPlayAgainFn(() => {
      this.startGame();
    });
    this.gameOverModal.onLeaderboardFn(() => {
      this.showScreen('leaderboard');
    });
    this.gameOverModal.onMainMenuFn(() => {
      this.showScreen('main-menu');
    });

    // Keyboard global: Escape untuk pause/resume
    document.addEventListener('keydown', this.onGlobalKeyDown);
  }

  private onGlobalKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      const currentScreen = this.getCurrentScreen();
      if (currentScreen === 'gameplay') {
        if (this.game?.getState() === 'playing') {
          this.pauseGame();
        } else if (this.game?.getState() === 'paused') {
          this.resumeGame();
        }
      }
    }
  };

  // ===== MANAJEMEN LAYAR =====

  private showScreen(screen: Screen): void {
    // Hentikan animasi menu saat berpindah layar
    if (screen !== 'main-menu') {
      this.mainMenu.stopAnimation();
    }

    for (const [id, el] of this.screens) {
      if (id === screen) {
        el.classList.add('active');
        el.removeAttribute('aria-hidden');
      } else {
        el.classList.remove('active');
        el.setAttribute('aria-hidden', 'true');
      }
    }

    // Aksi khusus tiap layar
    if (screen === 'main-menu') {
      this.mainMenu.startAnimation();
    } else if (screen === 'leaderboard') {
      this.leaderboardView.render();
    } else if (screen === 'sound') {
      this.soundSettings.render();
    }
  }

  private getCurrentScreen(): Screen | null {
    for (const [id, el] of this.screens) {
      if (el.classList.contains('active')) return id;
    }
    return null;
  }

  // ===== GAME MANAGEMENT =====

  private startGame(): void {
    // Hentikan game lama bila ada
    if (this.game) {
      this.game.stop();
      this.game = null;
    }

    this.showScreen('gameplay');
    this.gameHUD.reset();

    const canvas = this.root.querySelector<HTMLCanvasElement>('#game-canvas')!;

    this.game = new Game(canvas, this.audio, {
      onScoreUpdate: (score) => this.gameHUD.updateScore(score),
      onLivesUpdate: (lives) => this.gameHUD.updateLives(lives),
      onLevelUpdate: (level, mapName) => {
        this.gameHUD.updateLevel(level);
        this.gameHUD.updateMapName(mapName);
      },
      onTimeUpdate: (ms) => this.gameHUD.updateTime(ms),
      onGameOver: (score, level, elapsedMs) => {
        const isHigh = Leaderboard.isHighScore(score);
        this.pendingScore = { score, level, elapsedMs };
        this.gameOverModal.show(score, level, elapsedMs, isHigh);
      },
      onLevelUp: (_level, _mapName) => {
        // Level up sudah ditangani di dalam Game (overlay canvas)
      },
      onPause: () => this.pauseGame(),
    });

    this.game.start();
  }

  // Data skor tertunda sebelum nama diinput
  private pendingScore: { score: number; level: number; elapsedMs: number } | null = null;

  private saveScore(playerName: string): void {
    if (!this.pendingScore) return;
    const { score, level, elapsedMs } = this.pendingScore;

    // Hanya simpan skor > 0 atau bila nama diisi
    if (score > 0 || playerName !== 'Pemain Anonim') {
      const entry: LeaderboardEntry = {
        playerName: playerName.slice(0, 20),
        score,
        level,
        elapsedMs,
        date: new Date().toISOString(),
      };
      Leaderboard.addEntry(entry);
    }

    this.pendingScore = null;
  }

  private pauseGame(): void {
    this.game?.pause();
    this.pauseModal.show();
  }

  private resumeGame(): void {
    this.pauseModal.hide();
    this.game?.resume();
  }

  private restartGame(): void {
    this.pauseModal.hide();
    this.game?.stop();
    this.game = null;
    this.startGame();
  }

  // ===== KONTROL SENTUH =====

  private initTouchControls(): void {
    const leftBtn = this.root.querySelector<HTMLButtonElement>('#touch-left')!;
    const rightBtn = this.root.querySelector<HTMLButtonElement>('#touch-right')!;
    const canvas = this.root.querySelector<HTMLCanvasElement>('#game-canvas')!;

    // Tombol kiri
    const setLeft = (active: boolean) => {
      this.touchLeft = active;
      this.game?.setTouchInput(this.touchLeft, this.touchRight);
    };
    const setRight = (active: boolean) => {
      this.touchRight = active;
      this.game?.setTouchInput(this.touchLeft, this.touchRight);
    };

    leftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); setLeft(true); }, { passive: false });
    leftBtn.addEventListener('touchend', (e) => { e.preventDefault(); setLeft(false); });
    leftBtn.addEventListener('touchcancel', () => setLeft(false));
    leftBtn.addEventListener('mousedown', () => setLeft(true));
    leftBtn.addEventListener('mouseup', () => setLeft(false));
    leftBtn.addEventListener('mouseleave', () => setLeft(false));

    rightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); setRight(true); }, { passive: false });
    rightBtn.addEventListener('touchend', (e) => { e.preventDefault(); setRight(false); });
    rightBtn.addEventListener('touchcancel', () => setRight(false));
    rightBtn.addEventListener('mousedown', () => setRight(true));
    rightBtn.addEventListener('mouseup', () => setRight(false));
    rightBtn.addEventListener('mouseleave', () => setRight(false));

    // Drag pada canvas untuk gerakkan keranjang
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        this.lastCanvasTouchX = touch.clientX;
        this.lastTouchX = touch.clientX;
      }
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches.length > 0 && this.lastCanvasTouchX !== null) {
        const touch = e.touches[0];
        const dx = touch.clientX - this.lastTouchX;
        this.lastTouchX = touch.clientX;

        // Konversi kecepatan sentuh ke koordinat canvas logis
        const rect = canvas.getBoundingClientRect();
        const scale = 800 / rect.width;
        this.game?.setTouchVelocity(dx * scale * 10);
      }
    }, { passive: false });

    canvas.addEventListener('touchend', () => {
      this.lastCanvasTouchX = null;
      this.game?.setTouchVelocity(0);
    });
  }
}
