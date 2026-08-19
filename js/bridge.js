// Magpie Bridge (鹊桥) Interactive Reunion Experience
class MagpieBridge {
  constructor() {
    this.totalMagpies = 7;
    this.currentMagpies = 0;
    this.isCompleted = false;

    this.trackEl = document.getElementById("magpie-track");
    this.counterEl = document.getElementById("magpie-progress-text");
    this.leftBtnEl = document.getElementById("magpies-left");
    this.callBtn = document.getElementById("call-magpies-btn");
    this.successMsgEl = document.getElementById("bridge-success-msg");
    this.resetBtn = document.getElementById("reset-bridge-btn");

    this.zhinuAvatar = document.getElementById("avatar-zhinu");
    this.niulangAvatar = document.getElementById("avatar-niulang");

    this.init();
  }

  init() {
    this.renderTrack();
    this.bindEvents();
  }

  renderTrack() {
    if (!this.trackEl) return;
    this.trackEl.innerHTML = "";
    for (let i = 0; i < this.totalMagpies; i++) {
      const node = document.createElement("span");
      node.className = "magpie-node" + (i < this.currentMagpies ? " active" : "");
      node.id = `magpie-${i}`;
      node.textContent = "🕊️";
      node.title = `Urraca de luz #${i + 1}`;
      this.trackEl.appendChild(node);
    }
  }

  bindEvents() {
    if (this.callBtn) {
      this.callBtn.addEventListener("click", () => this.addMagpie());
    }
    if (this.resetBtn) {
      this.resetBtn.addEventListener("click", () => this.resetBridge());
    }
  }

  addMagpie() {
    if (this.isCompleted || this.currentMagpies >= this.totalMagpies) return;

    this.currentMagpies++;
    if (window.qixiAudio) window.qixiAudio.playMagpieFX();

    // Trigger visual sparkles
    const node = document.getElementById(`magpie-${this.currentMagpies - 1}`);
    if (node) {
      node.classList.add("active");
      const rect = node.getBoundingClientRect();
      if (window.skyEngine) {
        window.skyEngine.addStardust(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
      }
    }

    this.updateUI();

    if (this.currentMagpies === this.totalMagpies) {
      this.onComplete();
    }
  }

  updateUI() {
    if (this.counterEl) {
      this.counterEl.textContent = `${this.currentMagpies} / ${this.totalMagpies}`;
    }
    if (this.leftBtnEl) {
      const left = this.totalMagpies - this.currentMagpies;
      this.leftBtnEl.textContent = left > 0 ? `${left} restantes` : "¡Puente Completo!";
    }
  }

  onComplete() {
    this.isCompleted = true;
    if (this.callBtn) this.callBtn.disabled = true;

    // Trigger celebration audio
    if (window.qixiAudio) window.qixiAudio.playCelebrationFX();

    // Lovers meet in the middle
    if (this.zhinuAvatar) {
      this.zhinuAvatar.style.transform = "translateX(160px)";
    }
    if (this.niulangAvatar) {
      this.niulangAvatar.style.transform = "translateX(-160px)";
    }

    // Celebration fireworks across the center
    const centerRect = this.trackEl.getBoundingClientRect();
    const cx = centerRect.left + centerRect.width / 2;
    const cy = centerRect.top + centerRect.height / 2;

    setTimeout(() => {
      if (window.skyEngine) {
        window.skyEngine.createHeartFirework(cx, cy - 60);
        setTimeout(() => window.skyEngine.createHeartFirework(cx - 100, cy - 30), 250);
        setTimeout(() => window.skyEngine.createHeartFirework(cx + 100, cy - 30), 500);
      }
    }, 400);

    setTimeout(() => {
      if (this.successMsgEl) {
        this.successMsgEl.classList.remove("hidden");
      }
    }, 1200);
  }

  resetBridge() {
    this.currentMagpies = 0;
    this.isCompleted = false;

    if (this.zhinuAvatar) this.zhinuAvatar.style.transform = "none";
    if (this.niulangAvatar) this.niulangAvatar.style.transform = "none";
    if (this.callBtn) this.callBtn.disabled = false;
    if (this.successMsgEl) this.successMsgEl.classList.add("hidden");

    this.renderTrack();
    this.updateUI();

    if (window.qixiAudio) window.qixiAudio.playChime();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.magpieBridge = new MagpieBridge();
});
