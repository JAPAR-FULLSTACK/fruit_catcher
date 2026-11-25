/**
 * AudioManager.ts - Manajemen audio prosedural untuk PANEN! Fruit Catcher
 * Menggunakan Web Audio API untuk membuat suara BGM dan SFX tanpa file MP3
 */

import type { AudioSettings } from './types';
import { getAudioSettings, saveAudioSettings } from '../utils/storage';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings;

  // Node untuk BGM
  private bgmGain: GainNode | null = null;
  private bgmOscillators: OscillatorNode[] = [];
  private bgmPlaying = false;
  private bgmTimeout: ReturnType<typeof setTimeout> | null = null;

  // Node untuk SFX
  private sfxGain: GainNode | null = null;

  constructor() {
    this.settings = getAudioSettings();
  }

  /** Inisialisasi AudioContext - harus dipanggil setelah interaksi pengguna */
  init(): void {
    if (this.ctx) return;
    try {
      this.ctx = new AudioContext();
      // Buat node gain untuk BGM dan SFX
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.settings.bgmEnabled ? this.settings.bgmVolume : 0;
      this.bgmGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
      this.sfxGain.connect(this.ctx.destination);
    } catch {
      console.warn('[PANEN] Web Audio API tidak tersedia');
    }
  }

  /** Pastikan AudioContext aktif setelah interaksi */
  private ensureActive(): boolean {
    if (!this.ctx) this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  // ===== BGM =====

  /** Mulai memutar BGM - loop melodik sederhana menggunakan osilator */
  startBGM(): void {
    if (!this.ensureActive() || !this.ctx || !this.bgmGain) return;
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this.scheduleBGMLoop();
  }

  /** Hentikan BGM */
  stopBGM(): void {
    this.bgmPlaying = false;
    if (this.bgmTimeout) {
      clearTimeout(this.bgmTimeout);
      this.bgmTimeout = null;
    }
    for (const osc of this.bgmOscillators) {
      try { osc.stop(); } catch { /* sudah berhenti */ }
    }
    this.bgmOscillators = [];
  }

  /** Jadwalkan loop BGM - melodi sederhana */
  private scheduleBGMLoop(): void {
    if (!this.bgmPlaying || !this.ctx || !this.bgmGain) return;

    // Nada-nada melodi ceria (dalam Hz) - tangga nada pentatonik
    const melody = [
      261.63, 293.66, 329.63, 392.00, 440.00,
      392.00, 329.63, 293.66, 261.63, 220.00,
      261.63, 329.63, 392.00, 440.00, 523.25,
      440.00, 392.00, 329.63,
    ];

    const noteDuration = 0.28; // detik per nada
    const totalDuration = melody.length * noteDuration;
    const now = this.ctx.currentTime;

    for (let i = 0; i < melody.length; i++) {
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = melody[i];

      noteGain.gain.setValueAtTime(0, now + i * noteDuration);
      noteGain.gain.linearRampToValueAtTime(0.4, now + i * noteDuration + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + i * noteDuration + noteDuration - 0.02);

      osc.connect(noteGain);
      noteGain.connect(this.bgmGain);

      osc.start(now + i * noteDuration);
      osc.stop(now + i * noteDuration + noteDuration);
      this.bgmOscillators.push(osc);
    }

    // Jadwalkan loop berikutnya
    this.bgmTimeout = setTimeout(() => {
      this.bgmOscillators = [];
      this.scheduleBGMLoop();
    }, totalDuration * 1000);
  }

  // ===== SFX =====

  /** Suara tangkap buah - nada lonceng menyenangkan */
  playCatch(): void {
    if (!this.ensureActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playTone(880, 'sine', 0, 0.15, now);
    this.playTone(1108.73, 'sine', 0.08, 0.1, now);
  }

  /** Suara miss buah - benturan pelan */
  playMiss(): void {
    if (!this.ensureActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.3, 60, now);
  }

  /** Suara tangkap buah busuk - disonan menggelitik */
  playRotten(): void {
    if (!this.ensureActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playTone(220, 'sawtooth', 0, 0.3, now);
    this.playTone(233.08, 'square', 0.05, 0.25, now);
  }

  /** Suara level naik - nada naik ceria */
  playLevelUp(): void {
    if (!this.ensureActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((freq, i) => {
      this.playTone(freq, 'sine', i * 0.1, 0.12, now);
    });
  }

  /** Suara game over - nada menurun sedih */
  playGameOver(): void {
    if (!this.ensureActive() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = [392.00, 349.23, 311.13, 261.63, 220.00];
    freqs.forEach((freq, i) => {
      this.playTone(freq, 'triangle', i * 0.15, 0.18, now);
    });
  }

  /** Putar satu nada dengan envelope */
  private playTone(
    frequency: number,
    type: OscillatorType,
    delay: number,
    duration: number,
    now: number
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.value = frequency;

    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(0.5, now + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.05);
  }

  /** Suara derau (miss/benturan) */
  private playNoise(duration: number, filterFreq: number, now: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.3;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    source.start(now);
    source.stop(now + duration);
  }

  // ===== Pengaturan =====

  setBGMEnabled(enabled: boolean): void {
    this.settings.bgmEnabled = enabled;
    if (this.bgmGain) {
      this.bgmGain.gain.value = enabled ? this.settings.bgmVolume : 0;
    }
    if (enabled && !this.bgmPlaying) {
      this.startBGM();
    } else if (!enabled && this.bgmPlaying) {
      this.stopBGM();
    }
    this.persistSettings();
  }

  setBGMVolume(volume: number): void {
    this.settings.bgmVolume = volume;
    if (this.bgmGain && this.settings.bgmEnabled) {
      this.bgmGain.gain.value = volume;
    }
    this.persistSettings();
  }

  setSFXEnabled(enabled: boolean): void {
    this.settings.sfxEnabled = enabled;
    if (this.sfxGain) {
      this.sfxGain.gain.value = enabled ? this.settings.sfxVolume : 0;
    }
    this.persistSettings();
  }

  setSFXVolume(volume: number): void {
    this.settings.sfxVolume = volume;
    if (this.sfxGain && this.settings.sfxEnabled) {
      this.sfxGain.gain.value = volume;
    }
    this.persistSettings();
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private persistSettings(): void {
    saveAudioSettings(this.settings);
  }
}
