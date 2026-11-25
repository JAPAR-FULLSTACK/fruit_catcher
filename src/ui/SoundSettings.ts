/**
 * SoundSettings.ts - Layar pengaturan suara untuk PANEN! Fruit Catcher
 * Toggle dan slider untuk BGM dan SFX, disimpan ke localStorage segera
 */

import { AudioManager } from '../game/AudioManager';

export class SoundSettings {
  private container: HTMLElement;
  private audio: AudioManager;
  private onBackCallback: () => void = () => {};

  constructor(container: HTMLElement, audio: AudioManager) {
    this.container = container;
    this.audio = audio;
    this.render();
  }

  onBack(cb: () => void): void {
    this.onBackCallback = cb;
  }

  render(): void {
    const settings = this.audio.getSettings();

    this.container.innerHTML = `
      <h1 class="sound-title">Pengaturan Suara</h1>

      <div class="sound-panel">
        <!-- Musik Latar -->
        <div class="sound-row">
          <div class="sound-row__header">
            <span class="sound-row__label">Musik Latar (BGM)</span>
            <label class="toggle" aria-label="Aktifkan musik latar">
              <input
                type="checkbox"
                id="bgm-toggle"
                ${settings.bgmEnabled ? 'checked' : ''}
                role="switch"
                aria-checked="${settings.bgmEnabled}"
              />
              <span class="toggle__track"></span>
            </label>
          </div>
          <div class="volume-row">
            <span class="volume-label">Vol</span>
            <input
              type="range"
              id="bgm-volume"
              min="0"
              max="1"
              step="0.05"
              value="${settings.bgmVolume}"
              aria-label="Volume musik latar"
            />
            <span class="volume-label" id="bgm-volume-display">${Math.round(settings.bgmVolume * 100)}%</span>
          </div>
        </div>

        <!-- Efek Suara -->
        <div class="sound-row">
          <div class="sound-row__header">
            <span class="sound-row__label">Efek Suara (SFX)</span>
            <label class="toggle" aria-label="Aktifkan efek suara">
              <input
                type="checkbox"
                id="sfx-toggle"
                ${settings.sfxEnabled ? 'checked' : ''}
                role="switch"
                aria-checked="${settings.sfxEnabled}"
              />
              <span class="toggle__track"></span>
            </label>
          </div>
          <div class="volume-row">
            <span class="volume-label">Vol</span>
            <input
              type="range"
              id="sfx-volume"
              min="0"
              max="1"
              step="0.05"
              value="${settings.sfxVolume}"
              aria-label="Volume efek suara"
            />
            <span class="volume-label" id="sfx-volume-display">${Math.round(settings.sfxVolume * 100)}%</span>
          </div>
        </div>

        <!-- Tombol uji suara -->
        <button class="btn btn--secondary" id="test-sfx" style="font-size: 0.9rem;">Uji Suara Tangkap</button>
      </div>

      <button class="btn btn--primary" id="sound-back">Tutup</button>
    `;

    this.attachEvents();
  }

  private attachEvents(): void {
    const bgmToggle = this.container.querySelector<HTMLInputElement>('#bgm-toggle');
    const bgmVolume = this.container.querySelector<HTMLInputElement>('#bgm-volume');
    const bgmVolumeDisplay = this.container.querySelector<HTMLElement>('#bgm-volume-display');
    const sfxToggle = this.container.querySelector<HTMLInputElement>('#sfx-toggle');
    const sfxVolume = this.container.querySelector<HTMLInputElement>('#sfx-volume');
    const sfxVolumeDisplay = this.container.querySelector<HTMLElement>('#sfx-volume-display');

    bgmToggle?.addEventListener('change', () => {
      this.audio.setBGMEnabled(bgmToggle.checked);
      bgmToggle.setAttribute('aria-checked', String(bgmToggle.checked));
    });

    bgmVolume?.addEventListener('input', () => {
      const val = parseFloat(bgmVolume.value);
      this.audio.setBGMVolume(val);
      if (bgmVolumeDisplay) bgmVolumeDisplay.textContent = `${Math.round(val * 100)}%`;
    });

    sfxToggle?.addEventListener('change', () => {
      this.audio.setSFXEnabled(sfxToggle.checked);
      sfxToggle.setAttribute('aria-checked', String(sfxToggle.checked));
    });

    sfxVolume?.addEventListener('input', () => {
      const val = parseFloat(sfxVolume.value);
      this.audio.setSFXVolume(val);
      if (sfxVolumeDisplay) sfxVolumeDisplay.textContent = `${Math.round(val * 100)}%`;
    });

    this.container.querySelector('#test-sfx')?.addEventListener('click', () => {
      this.audio.init();
      this.audio.playCatch();
    });

    this.container.querySelector('#sound-back')?.addEventListener('click', () => {
      this.onBackCallback();
    });
  }
}
