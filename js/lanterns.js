// Sky Lanterns (Kongming Lanterns / 天灯) Physics & Interaction
class LanternEngine {
  constructor() {
    this.lanterns = [];
    this.initialWishes = [
      { wish: "愿天下有情人终成眷属 (Que todos los amantes del mundo encuentren su unión eterna).", author: "Tradición Qixi", color: "#ffb03b" },
      { wish: "Aunque la distancia sea inmensa, nuestro cielo es el mismo.", author: "Li Wei", color: "#ff4757" },
      { wish: "Que cada estrella de esta noche cuide de tu sonrisa y de tus sueños.", author: "Elena", color: "#ff9ff3" },
      { wish: "Agradecido por coincidir contigo en esta vida.", author: "Mateo", color: "#00d2d3" },
      { wish: "金风玉露一相逢，胜却人间无数 (Nuestro encuentro vale más que mil vidas).", author: "Qin Guan", color: "#ffb03b" },
      { wish: "Para la persona que ilumina mis noches más oscuras: Feliz Qixi.", author: "Sofía", color: "#a29bfe" },
      { wish: "Que el Río de Plata siempre guíe nuestros corazones.", author: "Anónimo", color: "#ff4757" }
    ];

    this.init();
  }

  init() {
    // Populate with initial floating lanterns
    this.initialWishes.forEach((item, idx) => {
      this.addLantern({
        wish: item.wish,
        author: item.author,
        color: item.color,
        x: Math.random() * (window.innerWidth - 100) + 50,
        y: Math.random() * (window.innerHeight * 0.75) + 80,
        size: Math.random() * 10 + 26,
        speedY: Math.random() * 0.35 + 0.25,
        swaySpeed: Math.random() * 0.02 + 0.01,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: Math.random() * 1.5 + 0.8
      });
    });

    this.updateCounter();
    this.setupClickDetection();
  }

  addLantern(params) {
    const lantern = {
      wish: params.wish || "Que el amor florezca en el firmamento.",
      author: params.author || "Anónimo",
      color: params.color || "#ffb03b",
      x: params.x !== undefined ? params.x : Math.random() * (window.innerWidth - 100) + 50,
      y: params.y !== undefined ? params.y : window.innerHeight + 60,
      targetSize: params.size || (Math.random() * 8 + 28),
      size: params.y !== undefined ? (params.size || 28) : 10, // Grow as it ascends from bottom
      speedY: params.speedY || (Math.random() * 0.4 + 0.35),
      swaySpeed: params.swaySpeed || (Math.random() * 0.02 + 0.01),
      swayPhase: params.swayPhase || Math.random() * Math.PI * 2,
      swayAmp: params.swayAmp || (Math.random() * 1.5 + 0.8),
      flicker: Math.random() * Math.PI * 2,
      scale: 1
    };

    this.lanterns.push(lantern);
    this.updateCounter();
  }

  updateCounter() {
    const el = document.getElementById("lantern-count");
    if (el) {
      el.innerHTML = `Linternas en el firmamento: <strong>${this.lanterns.length}</strong>`;
    }
  }

  setupClickDetection() {
    const canvas = document.getElementById("fx-canvas");
    if (!canvas) return;

    const handleClick = (clientX, clientY) => {
      // Find clicked lantern
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        const dist = Math.hypot(l.x - clientX, l.y - clientY);
        if (dist < l.size * 1.3) {
          // Clicked!
          if (window.qixiAudio) window.qixiAudio.playChime();
          if (window.skyEngine) window.skyEngine.createHeartFirework(l.x, l.y);
          this.showLanternWish(l);
          return;
        }
      }
    };

    canvas.addEventListener("click", (e) => {
      handleClick(e.clientX, e.clientY);
    });

    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length > 0) {
        handleClick(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
  }

  showLanternWish(lantern) {
    const modal = document.getElementById("read-lantern-modal");
    const textEl = document.getElementById("read-wish-text");
    const authorEl = document.getElementById("read-wish-author");

    if (modal && textEl && authorEl) {
      textEl.textContent = `“${lantern.wish}”`;
      authorEl.textContent = `— ${lantern.author || "Anónimo"}`;
      modal.classList.remove("hidden");
    }
  }

  render(ctx) {
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i];

      // Physics
      l.y -= l.speedY;
      l.swayPhase += l.swaySpeed;
      l.x += Math.sin(l.swayPhase) * l.swayAmp;
      l.flicker += 0.08;

      // Smooth growth when spawned
      if (l.size < l.targetSize) {
        l.size += 0.3;
      }

      // Wrap around top to bottom gently after disappearing way high
      if (l.y < -80) {
        l.y = window.innerHeight + 50;
        l.x = Math.random() * (window.innerWidth - 80) + 40;
      }

      // Draw Kongming Lantern
      ctx.save();
      ctx.translate(l.x, l.y);

      // Flicker variation
      const flickerVal = Math.sin(l.flicker) * 0.15 + 0.85;

      // Lantern Outer Glow
      const glowGrad = ctx.createRadialGradient(0, 0, l.size * 0.2, 0, 0, l.size * 2.2);
      glowGrad.addColorStop(0, l.color);
      glowGrad.addColorStop(0.5, "rgba(255, 177, 59, 0.25)");
      glowGrad.addColorStop(1, "transparent");

      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, l.size * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Lantern Body Shape (Traditional Chinese Trapezoid / Curved Cylinder)
      ctx.beginPath();
      const wTop = l.size * 0.7;
      const wBottom = l.size * 0.5;
      const h = l.size * 1.1;

      ctx.moveTo(-wTop, -h * 0.6);
      ctx.quadraticCurveTo(0, -h * 0.75, wTop, -h * 0.6);
      ctx.quadraticCurveTo(wTop * 1.15, 0, wBottom, h * 0.5);
      ctx.quadraticCurveTo(0, h * 0.6, -wBottom, h * 0.5);
      ctx.quadraticCurveTo(-wTop * 1.15, 0, -wTop, -h * 0.6);
      ctx.closePath();

      // Body Gradient Fill
      const bodyGrad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.5);
      bodyGrad.addColorStop(0, "rgba(255, 250, 240, 0.95)");
      bodyGrad.addColorStop(0.3, l.color);
      bodyGrad.addColorStop(1, "rgba(200, 30, 30, 0.85)");

      ctx.fillStyle = bodyGrad;
      ctx.shadowBlur = 18 * flickerVal;
      ctx.shadowColor = l.color;
      ctx.fill();

      // Flame Core at the base
      ctx.beginPath();
      ctx.arc(0, h * 0.35, l.size * 0.25 * flickerVal, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowBlur = 12;
      ctx.shadowColor = "#fffa65";
      ctx.fill();

      // Delicate red tassel line underneath
      ctx.strokeStyle = "rgba(232, 65, 66, 0.7)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.55);
      ctx.lineTo(Math.sin(l.swayPhase) * 4, h * 0.55 + l.size * 0.5);
      ctx.stroke();

      ctx.restore();
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.lanternEngine = new LanternEngine();
});
