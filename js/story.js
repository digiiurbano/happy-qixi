// Qixi Interactive Story State Machine & Experience Controller
class QixiStoryExperience {
  constructor() {
    this.currentScene = 1;
    this.totalScenes = 9;
    this.isTransitioning = false;

    // Scene 2 state
    this.foundStars = { zhinu: false, niulang: false };

    // Scene 3 state
    this.story3Step = 1;
    this.maxStory3Steps = 4;

    // Scene 4 state
    this.story4Step = 1;

    // Scene 5 state
    this.magpieCount = 0;
    this.maxMagpies = 7;
    this.bridgeCompleted = false;

    // Scene 6 state
    this.story6Step = 1;
    this.maxStory6Steps = 4;

    // Scene 8 state
    this.wishMade = false;

    // Music invitation state
    this.musicChoiceMade = false;

    // Touch / Gesture handling
    this.touchStartY = 0;
    this.touchEndY = 0;
    this.touchStartX = 0;
    this.touchEndX = 0;
    this.minSwipeDistance = 28;

    this.init();
  }

  init() {
    this.setupSceneContainers();
    this.setupGestures();
    this.setupInteractiveElements();
    this.setupAudioControls();
    this.setupEarthCanvas();

    // Start with Scene 1 slow star intro
    setTimeout(() => {
      const s1Stars = document.getElementById("scene-1-stars-glow");
      if (s1Stars) s1Stars.classList.add("fade-in-slow");
    }, 600);
  }

  setupSceneContainers() {
    this.scenes = document.querySelectorAll(".story-scene");
    this.progressDots = document.querySelectorAll(".progress-dot");
    this.updateProgressIndicator();
  }

  setupGestures() {
    // 1. Touch Events (Swipe Up / Down)
    window.addEventListener("touchstart", (e) => {
      if (e.touches.length > 0) {
        this.touchStartY = e.touches[0].clientY;
        this.touchStartX = e.touches[0].clientX;
      }
    }, { passive: true });

    window.addEventListener("touchend", (e) => {
      if (e.changedTouches.length > 0) {
        this.touchEndY = e.changedTouches[0].clientY;
        this.touchEndX = e.changedTouches[0].clientX;
        this.handleSwipe();
      }
    }, { passive: true });

    // 2. Mouse Wheel Scroll
    let wheelTimeout = null;
    window.addEventListener("wheel", (e) => {
      if (this.isTransitioning) return;
      if (wheelTimeout) return;
      
      if (e.deltaY > 35) {
        this.handleNextAction();
      } else if (e.deltaY < -35 && this.currentScene > 1) {
        this.goToScene(this.currentScene - 1);
      }

      wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 600);
    }, { passive: true });

    // 3. Keyboard Arrow Navigation
    window.addEventListener("keydown", (e) => {
      if (this.isTransitioning) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        this.handleNextAction();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        if (this.currentScene > 1) this.goToScene(this.currentScene - 1);
      }
    });

    // 4. Progress Dots Click
    this.progressDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const sceneNum = parseInt(dot.getAttribute("data-scene"));
        if (sceneNum && sceneNum !== this.currentScene) {
          this.goToScene(sceneNum);
        }
      });
    });

    // 5. Floating Navigation Arrows
    const nextBtn = document.getElementById("global-next-btn");
    const prevBtn = document.getElementById("global-prev-btn");

    if (nextBtn) {
      nextBtn.addEventListener("click", () => this.handleNextAction());
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (this.currentScene > 1) this.goToScene(this.currentScene - 1);
      });
    }
  }

  handleSwipe() {
    if (this.isTransitioning) return;
    const diffY = this.touchStartY - this.touchEndY;
    const diffX = this.touchStartX - this.touchEndX;

    // Vertical swipe with generous tolerance for mobile gestures
    if (Math.abs(diffY) > this.minSwipeDistance && Math.abs(diffY) > Math.abs(diffX) * 0.7) {
      if (diffY > 0) {
        // Swiped UP -> Advance
        this.handleNextAction();
      } else if (diffY < 0 && this.currentScene > 1) {
        // Swiped DOWN -> Go back
        this.goToScene(this.currentScene - 1);
      }
    }
  }

  handleNextAction() {
    // Check if current scene has sub-steps before advancing whole scene
    if (this.currentScene === 1) {
      this.promptMusicAndAdvance();
    } else if (this.currentScene === 2) {
      // Must find both stars first before advancing
      if (!this.foundStars.zhinu || !this.foundStars.niulang) {
        return;
      } else {
        this.goToScene(3);
      }
    } else if (this.currentScene === 3) {
      if (this.story3Step < this.maxStory3Steps) {
        this.advanceStory3();
      } else {
        this.goToScene(4);
      }
    } else if (this.currentScene === 4) {
      if (this.story4Step === 1) {
        this.advanceStory4();
      } else {
        this.goToScene(5);
      }
    } else if (this.currentScene === 5) {
      if (!this.bridgeCompleted) {
        this.triggerMagpieTap();
      } else {
        this.goToScene(6);
      }
    } else if (this.currentScene === 6) {
      if (this.story6Step < this.maxStory6Steps) {
        this.advanceStory6();
      } else {
        this.goToScene(7);
      }
    } else if (this.currentScene === 7) {
      this.goToScene(8);
    } else if (this.currentScene === 8) {
      if (!this.wishMade) {
        this.triggerWish();
      } else {
        this.goToScene(9);
      }
    } else if (this.currentScene === 9) {
      // Loop back to start
      this.goToScene(1);
    }
  }

  promptMusicAndAdvance() {
    const modal = document.getElementById("music-prompt-modal");
    if (!this.musicChoiceMade && modal) {
      modal.classList.add("active");
    } else {
      this.goToScene(2);
    }
  }

  goToScene(targetScene) {
    if (targetScene < 1 || targetScene > this.totalScenes || this.isTransitioning) return;
    this.isTransitioning = true;

    const currentEl = document.getElementById(`scene-${this.currentScene}`);
    const nextEl = document.getElementById(`scene-${targetScene}`);

    if (currentEl) {
      currentEl.classList.remove("active");
      currentEl.classList.add("fade-out");
      setTimeout(() => currentEl.classList.remove("fade-out"), 700);
    }

    if (nextEl) {
      nextEl.classList.add("active");
    }

    this.currentScene = targetScene;
    this.updateProgressIndicator();

    // Specific scene entry hooks
    this.onSceneEnter(targetScene);

    setTimeout(() => {
      this.isTransitioning = false;
    }, 750);
  }

  updateProgressIndicator() {
    this.progressDots.forEach((dot) => {
      const sceneNum = parseInt(dot.getAttribute("data-scene"));
      if (sceneNum === this.currentScene) {
        dot.classList.add("active");
      } else {
        dot.classList.remove("active");
      }
    });

    const prevBtn = document.getElementById("global-prev-btn");
    if (prevBtn) {
      prevBtn.style.opacity = this.currentScene > 1 ? "1" : "0";
      prevBtn.style.pointerEvents = this.currentScene > 1 ? "auto" : "none";
    }
  }

  onSceneEnter(sceneNum) {
    if (sceneNum === 2) {
      // Hint animation for stars
    } else if (sceneNum === 4) {
      // Trigger cosmic separation rumble & screen vibration
      this.triggerCosmicTremor();
    } else if (sceneNum === 5) {
      // Reset bridge state if revisiting
      if (!this.bridgeCompleted) {
        this.magpieCount = 0;
        this.updateMagpieBridgeUI();
      }
    } else if (sceneNum === 7) {
      // Draw Earth connection
      this.animateEarthConnection();
    }
  }

  setupInteractiveElements() {
    // ----------------- SCENE 1 & MUSIC INVITATION -----------------
    const scene1 = document.getElementById("scene-1");
    if (scene1) {
      scene1.addEventListener("click", (e) => {
        if (e.target.closest(".audio-control-pill")) return;
        this.promptMusicAndAdvance();
      });
    }

    const btnYes = document.getElementById("btn-music-yes");
    const btnNo = document.getElementById("btn-music-no");
    const musicModal = document.getElementById("music-prompt-modal");
    const musicBtn = document.getElementById("music-toggle-btn");

    if (btnYes) {
      btnYes.addEventListener("click", (e) => {
        e.stopPropagation();
        this.musicChoiceMade = true;
        if (musicModal) musicModal.classList.remove("active");
        if (window.qixiAudio) {
          window.qixiAudio.startMusic();
        }
        if (musicBtn) {
          musicBtn.classList.add("playing");
          musicBtn.querySelector(".audio-label").textContent = "Digital Love ♪";
        }
        this.goToScene(2);
      });
    }

    if (btnNo) {
      btnNo.addEventListener("click", (e) => {
        e.stopPropagation();
        this.musicChoiceMade = true;
        if (musicModal) musicModal.classList.remove("active");
        if (window.qixiAudio) {
          window.qixiAudio.stopMusic();
        }
        if (musicBtn) {
          musicBtn.classList.remove("playing");
          musicBtn.querySelector(".audio-label").textContent = "Music (Paused)";
        }
        this.goToScene(2);
      });
    }

    // ----------------- SCENE 2 -----------------
    const starZhinu = document.getElementById("star-zhinu-target");
    const starNiulang = document.getElementById("star-niulang-target");
    const scene2Container = document.getElementById("scene-2");
    const scene2Prompt = document.getElementById("scene-2-prompt");

    if (starZhinu) {
      starZhinu.addEventListener("click", (e) => {
        e.stopPropagation();
        this.discoverStar("zhinu");
      });
    }

    if (starNiulang) {
      starNiulang.addEventListener("click", (e) => {
        e.stopPropagation();
        this.discoverStar("niulang");
      });
    }

    if (scene2Prompt) {
      scene2Prompt.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.foundStars.zhinu && this.foundStars.niulang) {
          this.goToScene(3);
        }
      });
    }

    if (scene2Container) {
      scene2Container.addEventListener("click", () => {
        if (this.foundStars.zhinu && this.foundStars.niulang) {
          this.goToScene(3);
        }
      });
    }

    // ----------------- SCENE 3 -----------------
    const scene3 = document.getElementById("scene-3");
    if (scene3) {
      scene3.addEventListener("click", () => this.advanceStory3());
    }

    // ----------------- SCENE 4 -----------------
    const scene4 = document.getElementById("scene-4");
    if (scene4) {
      scene4.addEventListener("click", () => this.advanceStory4());
    }

    // ----------------- SCENE 5 -----------------
    const scene5 = document.getElementById("scene-5");
    const magpieTapArea = document.getElementById("magpie-tap-area");
    if (scene5) {
      scene5.addEventListener("click", () => this.triggerMagpieTap());
    }

    // ----------------- SCENE 6 -----------------
    const scene6 = document.getElementById("scene-6");
    if (scene6) {
      scene6.addEventListener("click", () => this.advanceStory6());
    }

    // ----------------- SCENE 7 -----------------
    const scene7 = document.getElementById("scene-7");
    if (scene7) {
      scene7.addEventListener("click", () => this.goToScene(8));
    }

    // ----------------- SCENE 8 -----------------
    const wishStar = document.getElementById("wishing-star-target");
    if (wishStar) {
      wishStar.addEventListener("click", (e) => {
        e.stopPropagation();
        this.triggerWish();
      });
    }
    const scene8 = document.getElementById("scene-8");
    if (scene8) {
      scene8.addEventListener("click", () => {
        if (!this.wishMade) {
          this.triggerWish();
        } else {
          this.goToScene(9);
        }
      });
    }

    // ----------------- SCENE 9 & VALENTINE PROPOSAL -----------------
    const btnValYes = document.getElementById("btn-valentine-yes");
    const btnValNo = document.getElementById("btn-valentine-no");
    const valMsg = document.getElementById("proposal-rejection-msg");

    if (btnValYes) {
      btnValYes.addEventListener("click", (e) => {
        e.stopPropagation();
        if (window.skyEngine) {
          window.skyEngine.triggerWishSupernova(window.innerWidth / 2, window.innerHeight * 0.4);
        }
        if (window.qixiAudio) window.qixiAudio.playStarDiscovery();

        if (valMsg) {
          valMsg.textContent = "Opening WhatsApp... 💕✨";
        }
        btnValYes.innerHTML = "<span>Yay! 💕 (Opening WhatsApp...)</span>";

        const phone = "593998306638";
        const message = encodeURIComponent("Si, me gustaría ser tu san Valentin ✨");
        const waUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${message}`;

        setTimeout(() => {
          window.open(waUrl, "_blank");
        }, 600);
      });
    }

    if (btnValNo) {
      btnValNo.addEventListener("click", (e) => {
        e.stopPropagation();
        this.valNoClicks++;

        if (this.valNoClicks === 1) {
          if (valMsg) valMsg.textContent = "Try again 🥺";
          btnValNo.style.transform = "scale(0.85)";
          btnValYes.style.transform = "scale(1.22)";
        } else if (this.valNoClicks === 2) {
          if (valMsg) valMsg.textContent = "That's okay, you're the person I want to share my dreams with, I'll keep trying... 💫";
          btnValNo.style.transform = "scale(0.7)";
          btnValYes.style.transform = "scale(1.42)";
        } else {
          if (valMsg) valMsg.textContent = "Please? 🥺❤️";
          btnValNo.style.transform = "scale(0.55)";
          btnValYes.style.transform = "scale(1.6)";
          btnValYes.style.boxShadow = "0 0 35px rgba(255, 117, 140, 0.9)";
        }
      });
    }

    const replayBtn = document.getElementById("replay-story-btn");
    if (replayBtn) {
      replayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.resetEntireExperience();
      });
    }

    const makeLanternBtn = document.getElementById("final-lantern-btn");
    if (makeLanternBtn) {
      makeLanternBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (window.skyEngine) {
          window.skyEngine.triggerWishSupernova(window.innerWidth / 2, window.innerHeight * 0.4);
        }
        if (window.qixiAudio) window.qixiAudio.playStarDiscovery();
      });
    }
  }

  // ================= SCENE 2 LOGIC =================
  discoverStar(starKey) {
    if (this.foundStars[starKey]) return;
    this.foundStars[starKey] = true;

    if (window.qixiAudio) window.qixiAudio.playStarDiscovery();

    if (starKey === "zhinu") {
      const card = document.getElementById("zhinu-card");
      const star = document.getElementById("star-zhinu-target");
      const claireTag = document.getElementById("claire-name-tag");
      if (card) card.classList.add("revealed");
      if (star) star.classList.add("found");
      if (claireTag) claireTag.classList.add("revealed");
    } else if (starKey === "niulang") {
      const card = document.getElementById("niulang-card");
      const star = document.getElementById("star-niulang-target");
      const jonathanTag = document.getElementById("jonathan-name-tag");
      if (card) card.classList.add("revealed");
      if (star) star.classList.add("found");
      if (jonathanTag) jonathanTag.classList.add("revealed");
    }

    // Check if both stars found
    if (this.foundStars.zhinu && this.foundStars.niulang) {
      const prompt = document.getElementById("scene-2-prompt");
      const hint = document.querySelector(".scene-hint");
      if (prompt) {
        prompt.innerHTML = `
          <div class="gold-glow prompt-line-1">✨ Zhīnǚ &amp; Niúláng found</div>
          <div class="sub-swipe-line">Swipe up to continue ↑</div>
        `;
        prompt.classList.add("ready");
      }
      if (hint) {
        hint.innerHTML = `<span class="romantic-hint-quote">In our story you are my star ✨</span>`;
      }
    }
  }

  // ================= SCENE 3 LOGIC =================
  advanceStory3() {
    if (this.story3Step < this.maxStory3Steps) {
      this.story3Step++;

      // Reveal lines progressively on separate lines
      const lines = document.querySelectorAll(".story-3-line");
      lines.forEach((line, idx) => {
        if (idx < this.story3Step) {
          line.classList.add("active");
        }
      });

      // Move stars closer visually
      const starZ = document.getElementById("story3-star-left");
      const starN = document.getElementById("story3-star-right");
      const distanceRatio = (this.maxStory3Steps - this.story3Step) / (this.maxStory3Steps - 1);

      if (starZ && starN) {
        starZ.style.transform = `translateX(${(1 - distanceRatio) * 38}vw)`;
        starN.style.transform = `translateX(-${(1 - distanceRatio) * 38}vw)`;
      }

      if (this.story3Step === this.maxStory3Steps) {
        setTimeout(() => {
          if (this.currentScene === 3) this.goToScene(4);
        }, 2200);
      }
    } else {
      this.goToScene(4);
    }
  }

  // ================= SCENE 4 LOGIC =================
  triggerCosmicTremor() {
    const scene4 = document.getElementById("scene-4");
    if (scene4) {
      scene4.classList.add("vibrating");
      if (navigator.vibrate) {
        navigator.vibrate([80, 50, 120, 60, 200]);
      }
      if (window.qixiAudio) window.qixiAudio.playCosmicTremor();

      setTimeout(() => {
        scene4.classList.remove("vibrating");
        const starsApart = document.getElementById("galaxy-separation");
        if (starsApart) starsApart.classList.add("separated");
      }, 1200);
    }
  }

  advanceStory4() {
    if (this.story4Step === 1) {
      this.story4Step = 2;
      const beat1 = document.getElementById("story-4-beat-1");
      const beat2 = document.getElementById("story-4-beat-2");
      const splitView = document.getElementById("story-4-split-view");

      if (beat1) beat1.classList.remove("active");
      if (beat2) beat2.classList.add("active");
      if (splitView) splitView.classList.add("show-split");
    } else {
      this.goToScene(5);
    }
  }

  // ================= SCENE 5 LOGIC =================
  triggerMagpieTap() {
    if (this.bridgeCompleted) {
      this.goToScene(6);
      return;
    }

    this.magpieCount++;
    if (window.qixiAudio) window.qixiAudio.playMagpieFlutter(1 + this.magpieCount * 0.08);

    // Spawn visual magpie element in bridge stream
    this.addMagpieToBridge(this.magpieCount);

    if (this.magpieCount >= this.maxMagpies) {
      this.bridgeCompleted = true;
      this.completeBridgeReunion();
    }
  }

  addMagpieToBridge(index) {
    const bridgeTrack = document.getElementById("magpie-bridge-track");
    if (!bridgeTrack) return;

    const magpie = document.createElement("div");
    magpie.className = "flying-magpie";
    magpie.innerHTML = "✨";
    magpie.style.left = `${(index / (this.maxMagpies + 1)) * 100}%`;
    magpie.style.animationDelay = `${index * 0.1}s`;
    bridgeTrack.appendChild(magpie);

    // Particle flash at tap
    if (window.skyEngine) {
      const rect = bridgeTrack.getBoundingClientRect();
      const posX = rect.left + (index / (this.maxMagpies + 1)) * rect.width;
      const posY = rect.top + rect.height / 2;
      window.skyEngine.addStardust(posX, posY, 8);
    }

    const countLabel = document.getElementById("magpie-counter-label");
    if (countLabel) {
      countLabel.textContent = `${this.magpieCount} / ${this.maxMagpies} ✨`;
    }
  }

  completeBridgeReunion() {
    const bridgeText = document.getElementById("bridge-ready-banner");
    const loverZ = document.getElementById("bridge-star-zhinu");
    const loverN = document.getElementById("bridge-star-niulang");
    const track = document.getElementById("magpie-bridge-track");

    if (bridgeText) bridgeText.classList.add("visible");
    if (track) track.classList.add("glowing-bridge");

    // Move stars to center across the bridge
    if (loverZ && loverN) {
      loverZ.classList.add("meet-center");
      loverN.classList.add("meet-center");
    }

    if (window.qixiAudio) {
      window.qixiAudio.playReunionBurst();
    }

    // Explosion of golden starlight in center
    setTimeout(() => {
      if (window.skyEngine) {
        window.skyEngine.triggerWishSupernova(window.innerWidth / 2, window.innerHeight * 0.48);
      }
    }, 1200);

    setTimeout(() => {
      if (this.currentScene === 5) this.goToScene(6);
    }, 3800);
  }

  updateMagpieBridgeUI() {
    const bridgeTrack = document.getElementById("magpie-bridge-track");
    if (bridgeTrack) bridgeTrack.innerHTML = "";
    const countLabel = document.getElementById("magpie-counter-label");
    if (countLabel) countLabel.textContent = `0 / ${this.maxMagpies} ✨ (Tap the screen)`;
  }

  // ================= SCENE 6 LOGIC =================
  advanceStory6() {
    if (this.story6Step < this.maxStory6Steps) {
      this.story6Step++;

      const items = document.querySelectorAll(".story-6-card");
      items.forEach((item, idx) => {
        if (idx + 1 === this.story6Step) {
          item.classList.add("active");
        }
      });

      if (this.story6Step === this.maxStory6Steps) {
        setTimeout(() => {
          if (this.currentScene === 6) this.goToScene(7);
        }, 2800);
      }
    } else {
      this.goToScene(7);
    }
  }

  // ================= SCENE 7 LOGIC =================
  setupEarthCanvas() {
    this.earthCanvas = document.getElementById("earth-connection-canvas");
    if (!this.earthCanvas) return;
    this.earthCtx = this.earthCanvas.getContext("2d");
  }

  animateEarthConnection() {
    if (!this.earthCanvas) return;
    const canvas = this.earthCanvas;
    const ctx = this.earthCtx;
    const width = (canvas.width = canvas.offsetWidth || 340);
    const height = (canvas.height = canvas.offsetHeight || 300);

    let progress = 0;
    const youX = width * 0.2;
    const youY = height * 0.65;
    const herX = width * 0.8;
    const herY = height * 0.4;
    const ctrlX = width * 0.5;
    const ctrlY = height * 0.15; // Arched overhead beam

    const drawArc = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw glowing connecting arch
      ctx.beginPath();
      ctx.moveTo(youX, youY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, herX, herY);
      ctx.strokeStyle = "rgba(255, 223, 120, 0.25)";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // 2. Animated pulse of light across the arc
      const t = (Date.now() % 2400) / 2400;
      // Quadratic bezier point calculation: B(t) = (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
      const px = Math.pow(1 - t, 2) * youX + 2 * (1 - t) * t * ctrlX + Math.pow(t, 2) * herX;
      const py = Math.pow(1 - t, 2) * youY + 2 * (1 - t) * t * ctrlY + Math.pow(t, 2) * herY;

      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffdf78";
      ctx.shadowColor = "#ffb703";
      ctx.shadowBlur = 15;
      ctx.fill();
      ctx.shadowBlur = 0;

      // 3. Glowing Location Points
      // You
      ctx.beginPath();
      ctx.arc(youX, youY, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#48dbfb";
      ctx.fill();

      // Her
      ctx.beginPath();
      ctx.arc(herX, herY, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#f78fb3";
      ctx.fill();

      if (this.currentScene === 7) {
        requestAnimationFrame(drawArc);
      }
    };

    drawArc();
  }

  // ================= SCENE 8 LOGIC =================
  triggerWish() {
    if (this.wishMade) return;
    this.wishMade = true;

    const star = document.getElementById("wishing-star-target");
    const msg = document.getElementById("wish-sent-banner");
    const prompt = document.getElementById("wish-prompt-text");

    if (star) star.classList.add("exploded");
    if (prompt) prompt.style.opacity = "0";
    if (msg) msg.classList.add("visible");

    // Audio crescendo & Supernova FX
    if (window.qixiAudio) window.qixiAudio.playWishSupernova();
    if (window.skyEngine) {
      window.skyEngine.triggerWishSupernova(window.innerWidth / 2, window.innerHeight * 0.45);
    }

    setTimeout(() => {
      if (this.currentScene === 8) this.goToScene(9);
    }, 6000);
  }

  // ================= RESET / REPLAY =================
  resetEntireExperience() {
    this.foundStars = { zhinu: false, niulang: false };
    this.story3Step = 1;
    this.story4Step = 1;
    this.magpieCount = 0;
    this.bridgeCompleted = false;
    this.story6Step = 1;
    this.wishMade = false;

    // Reset visual classes
    document.querySelectorAll(".revealed, .found, .past, .visible, .exploded, .meet-center").forEach((el) => {
      el.classList.remove("revealed", "found", "past", "visible", "exploded", "meet-center");
    });

    const prompt2 = document.getElementById("scene-2-prompt");
    const hint2 = document.querySelector(".scene-hint");
    if (prompt2) prompt2.textContent = "Can you find them?";
    if (hint2) hint2.textContent = "There are two special stars in the heavens. Touch the sky...";

    const s3Lines = document.querySelectorAll(".story-3-line");
    s3Lines.forEach((line, idx) => {
      if (idx === 0) {
        line.classList.add("active");
      } else {
        line.classList.remove("active");
      }
    });

    this.musicChoiceMade = false;
    this.valNoClicks = 0;
    const valMsg = document.getElementById("proposal-rejection-msg");
    if (valMsg) valMsg.textContent = "";
    const btnValYes = document.getElementById("btn-valentine-yes");
    const btnValNo = document.getElementById("btn-valentine-no");
    if (btnValYes) {
      btnValYes.style.transform = "scale(1)";
      btnValYes.innerHTML = "<span>Yes! 💕</span>";
      btnValYes.style.boxShadow = "";
    }
    if (btnValNo) {
      btnValNo.style.transform = "scale(1)";
    }

    this.goToScene(1);
  }

  setupAudioControls() {
    const musicBtn = document.getElementById("music-toggle-btn");
    if (musicBtn) {
      musicBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const playing = window.qixiAudio.toggleMusic();
        if (playing) {
          musicBtn.classList.add("playing");
          musicBtn.querySelector(".audio-label").textContent = "Digital Love ♪";
        } else {
          musicBtn.classList.remove("playing");
          musicBtn.querySelector(".audio-label").textContent = "Música (Pausada)";
        }
      });
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.qixiStory = new QixiStoryExperience();
});
