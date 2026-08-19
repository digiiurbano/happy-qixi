// Milky Way, Twinkling Stars, Meteors & FX Particle System
class SkyEngine {
  constructor() {
    this.skyCanvas = document.getElementById("sky-canvas");
    this.skyCtx = this.skyCanvas.getContext("2d");

    this.fxCanvas = document.getElementById("fx-canvas");
    this.fxCtx = this.fxCanvas.getContext("2d");

    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.stars = [];
    this.meteors = [];
    this.fxParticles = [];
    this.floatingLights = [];

    this.numStars = Math.min(280, Math.floor((this.width * this.height) / 4500));
    this.mouse = { x: -100, y: -100 };
    this.showMilkyWay = true;
    this.milkyWayAlpha = 0.22;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.createStars();
    this.createFloatingLights();

    // Mouse stardust interaction
    window.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.addStardust(e.clientX, e.clientY, 2);
    });

    window.addEventListener("touchmove", (e) => {
      if (e.touches.length > 0) {
        this.mouse.x = e.touches[0].clientX;
        this.mouse.y = e.touches[0].clientY;
        this.addStardust(this.mouse.x, this.mouse.y, 3);
      }
    }, { passive: true });

    // Periodic meteor spawn
    setInterval(() => {
      if (Math.random() > 0.3) {
        this.spawnMeteor();
      }
    }, 3200);

    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.skyCanvas.width = this.width;
    this.skyCanvas.height = this.height;
    this.fxCanvas.width = this.width;
    this.fxCanvas.height = this.height;
  }

  createStars() {
    this.stars = [];
    const colors = ["#ffffff", "#fffae6", "#dfe6e9", "#74b9ff", "#ff9ff3", "#feca57", "#c8d6e5"];
    for (let i = 0; i < this.numStars; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 2.2 + 0.6,
        baseAlpha: Math.random() * 0.7 + 0.25,
        twinkleSpeed: Math.random() * 0.035 + 0.012,
        twinklePhase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  createFloatingLights() {
    this.floatingLights = [];
    for (let i = 0; i < 24; i++) {
      this.floatingLights.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 1.8 + 0.8,
        speedX: (Math.random() - 0.5) * 0.35,
        speedY: -Math.random() * 0.45 - 0.15,
        alpha: Math.random() * 0.6 + 0.2,
        color: Math.random() > 0.4 ? "#ffdf78" : "#f78fb3"
      });
    }
  }

  spawnMeteor(customX, customY) {
    const startX = customX !== undefined ? customX : Math.random() * this.width * 0.8 + this.width * 0.15;
    const startY = customY !== undefined ? customY : Math.random() * (this.height * 0.35);
    const length = Math.random() * 95 + 65;
    const speed = Math.random() * 12 + 8;
    const angle = Math.PI * 0.72 + (Math.random() * 0.25 - 0.12); // Diagonal down-left

    this.meteors.push({
      x: startX,
      y: startY,
      length: length,
      speed: speed,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      alpha: 1.0,
      decay: Math.random() * 0.022 + 0.014,
      color: Math.random() > 0.5 ? "#ffeaa7" : "#74b9ff"
    });
  }

  addStardust(x, y, count = 3) {
    const colors = ["#ffdf78", "#ff9ff3", "#48dbfb", "#feca57", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 1.8 + 0.4;
      this.fxParticles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.3,
        size: Math.random() * 3.2 + 1.2,
        alpha: 1.0,
        decay: Math.random() * 0.035 + 0.02,
        color: colors[Math.floor(Math.random() * colors.length)],
        sparkle: Math.random() > 0.5
      });
    }
  }

  // Grand Supernova explosion for Scene 8 Wish
  triggerWishSupernova(x, y) {
    const colors = ["#ffdf78", "#ff9ff3", "#48dbfb", "#feca57", "#ffffff", "#e84142", "#a29bfe"];
    for (let i = 0; i < 180; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7 + 2;
      this.fxParticles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 4.5 + 1.5,
        alpha: 1.0,
        decay: Math.random() * 0.015 + 0.008,
        color: colors[Math.floor(Math.random() * colors.length)],
        sparkle: true
      });
    }

    // Spawn multiple shooting stars
    for (let m = 0; m < 7; m++) {
      setTimeout(() => {
        this.spawnMeteor(Math.random() * this.width, Math.random() * (this.height * 0.5));
      }, m * 200);
    }
  }

  drawMilkyWay() {
    if (!this.showMilkyWay) return;
    const ctx = this.skyCtx;
    ctx.save();

    // Glowing diagonal cosmic river
    const grad = ctx.createLinearGradient(0, 0, this.width, this.height);
    grad.addColorStop(0.0, "rgba(8, 12, 38, 0)");
    grad.addColorStop(0.35, `rgba(45, 20, 85, ${this.milkyWayAlpha * 0.6})`);
    grad.addColorStop(0.5, `rgba(90, 45, 140, ${this.milkyWayAlpha})`);
    grad.addColorStop(0.55, `rgba(50, 80, 160, ${this.milkyWayAlpha * 0.7})`);
    grad.addColorStop(0.7, `rgba(30, 20, 70, ${this.milkyWayAlpha * 0.5})`);
    grad.addColorStop(1.0, "rgba(8, 12, 38, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(this.width * 0.5, this.height * 0.5, this.width * 0.8, this.height * 0.35, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  animate() {
    // 1. CLEAR AND DRAW SKY CANVAS
    this.skyCtx.clearRect(0, 0, this.width, this.height);
    this.drawMilkyWay();

    const time = Date.now() * 0.002;

    // Twinkling stars
    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i];
      const alpha = star.baseAlpha + Math.sin(time * star.twinkleSpeed * 10 + star.twinklePhase) * 0.35;
      const finalAlpha = Math.max(0.1, Math.min(1.0, alpha));

      this.skyCtx.beginPath();
      this.skyCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.skyCtx.fillStyle = star.color;
      this.skyCtx.globalAlpha = finalAlpha;
      this.skyCtx.fill();

      // Subtle glow for larger stars
      if (star.size > 1.8) {
        this.skyCtx.beginPath();
        this.skyCtx.arc(star.x, star.y, star.size * 2.2, 0, Math.PI * 2);
        this.skyCtx.fillStyle = star.color;
        this.skyCtx.globalAlpha = finalAlpha * 0.22;
        this.skyCtx.fill();
      }
    }
    this.skyCtx.globalAlpha = 1.0;

    // Floating starlight particles
    for (let i = 0; i < this.floatingLights.length; i++) {
      const p = this.floatingLights[i];
      p.x += p.speedX;
      p.y += p.speedY;

      if (p.y < -10) p.y = this.height + 10;
      if (p.x < -10) p.x = this.width + 10;
      if (p.x > this.width + 10) p.x = -10;

      this.skyCtx.beginPath();
      this.skyCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.skyCtx.fillStyle = p.color;
      this.skyCtx.globalAlpha = p.alpha;
      this.skyCtx.fill();
    }
    this.skyCtx.globalAlpha = 1.0;

    // Meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.dx;
      m.y += m.dy;
      m.alpha -= m.decay;

      if (m.alpha <= 0 || m.x < -100 || m.y > this.height + 100) {
        this.meteors.splice(i, 1);
        continue;
      }

      this.skyCtx.save();
      this.skyCtx.strokeStyle = m.color;
      this.skyCtx.globalAlpha = m.alpha;
      this.skyCtx.lineWidth = 1.8;
      this.skyCtx.beginPath();
      this.skyCtx.moveTo(m.x, m.y);
      this.skyCtx.lineTo(m.x - m.dx * 3.5, m.y - m.dy * 3.5);
      this.skyCtx.stroke();

      // Meteor head spark
      this.skyCtx.beginPath();
      this.skyCtx.arc(m.x, m.y, 2.2, 0, Math.PI * 2);
      this.skyCtx.fillStyle = "#ffffff";
      this.skyCtx.fill();
      this.skyCtx.restore();
    }

    // 2. CLEAR AND DRAW FX PARTICLES
    this.fxCtx.clearRect(0, 0, this.width, this.height);

    for (let i = this.fxParticles.length - 1; i >= 0; i--) {
      const p = this.fxParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.fxParticles.splice(i, 1);
        continue;
      }

      this.fxCtx.save();
      this.fxCtx.globalAlpha = p.alpha;
      this.fxCtx.fillStyle = p.color;
      this.fxCtx.beginPath();
      this.fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.fxCtx.fill();

      if (p.sparkle) {
        this.fxCtx.strokeStyle = "#ffffff";
        this.fxCtx.lineWidth = 0.8;
        this.fxCtx.beginPath();
        this.fxCtx.moveTo(p.x - p.size * 1.8, p.y);
        this.fxCtx.lineTo(p.x + p.size * 1.8, p.y);
        this.fxCtx.moveTo(p.x, p.y - p.size * 1.8);
        this.fxCtx.lineTo(p.x, p.y + p.size * 1.8);
        this.fxCtx.stroke();
      }
      this.fxCtx.restore();
    }

    requestAnimationFrame(() => this.animate());
  }
}

window.skyEngine = new SkyEngine();
