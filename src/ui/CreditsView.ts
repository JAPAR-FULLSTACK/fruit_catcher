/**
 * CreditsView.ts - Layar kredit untuk PANEN! Fruit Catcher
 * Informasi pengembang, teknologi, dan atribusi
 */

export class CreditsView {
  private container: HTMLElement;
  private onBackCallback: () => void = () => {};

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  onBack(cb: () => void): void {
    this.onBackCallback = cb;
  }

  render(): void {
    this.container.innerHTML = `
      <div class="credits-logo">
        <span>PANEN</span><span style="color: var(--clr-cream)">!</span>
        <span style="font-size: 0.45em; color: var(--clr-cream-dark); font-weight: 400; display: block; letter-spacing: 2px; text-transform: uppercase;">
          Fruit Catcher
        </span>
      </div>

      <div class="credits-block">
        <div class="credits-block__title">Dikembangkan Oleh</div>
        <div class="credits-block__text">
          <strong>Tim PANEN!</strong><br/>
          Game berbasis Canvas TypeScript<br/>
          Dibuat dengan sepenuh hati
        </div>
      </div>

      <div class="credits-block">
        <div class="credits-block__title">Teknologi</div>
        <div class="credits-block__text">
          <strong>TypeScript</strong> + Canvas API<br/>
          <strong>Vite</strong> (Build Tool)<br/>
          <strong>Web Audio API</strong> (Suara Prosedural)<br/>
          <strong>Google Fonts</strong> (Fraunces + DM Sans)
        </div>
      </div>

      <div class="credits-block">
        <div class="credits-block__title">Font</div>
        <div class="credits-block__text">
          <strong>Fraunces</strong> - Undone Type Co.<br/>
          <strong>DM Sans</strong> - Colophon Foundry
        </div>
      </div>

      <div class="credits-block" style="border-color: rgba(255, 112, 67, 0.2);">
        <div class="credits-block__title">Catatan</div>
        <div class="credits-block__text" style="font-size: 0.85rem; color: rgba(255,248,225,0.7);">
          Semua visual digambar dengan Canvas API.<br/>
          Semua suara dibuat secara prosedural dengan Web Audio API.<br/>
          Tidak ada aset gambar atau audio eksternal.
        </div>
      </div>

      <button class="btn btn--primary" id="credits-back">Kembali</button>
    `;

    this.container.querySelector('#credits-back')?.addEventListener('click', () => {
      this.onBackCallback();
    });
  }
}
