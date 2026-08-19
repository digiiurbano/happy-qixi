// Main Application Controller & UI Handlers
document.addEventListener("DOMContentLoaded", () => {
  // 1. POEMS DATABASE
  const qixiPoems = [
    {
      chinese: "金风玉露一相逢，便胜却人间无数。",
      pinyin: "Jīn fēng yù lù yī xiāng féng, biàn shèng què rén jiān wú shù.",
      translation: "“Cuando la brisa dorada del otoño y el rocío de jade se encuentran en este día, superan a incontables momentos del mundo terrenal.”",
      author: "Qin Guan (秦观) · 《鹊桥仙》 (Hada del Puente de Urracas)"
    },
    {
      chinese: "两情若是久长时，又岂在朝朝暮暮。",
      pinyin: "Liǎng qíng ruò shì jiǔ cháng shí, yòu qǐ zài zhāo zhāo mù mù.",
      translation: "“Si el amor mutuo perdura para siempre a través del tiempo, ¿qué importa no estar juntos en cada amanecer y atardecer?”",
      author: "Qin Guan (秦观) · 《鹊桥仙》"
    },
    {
      chinese: "天阶夜色凉如水，卧看牵牛织女星。",
      pinyin: "Tiān jiē yè sè liáng rú shuǐ, wò kàn qiān niú zhī nǚ xīng.",
      translation: "“La noche sobre las escalinatas celestiales es fresca como el agua límpida, mientras contemplamos recostados a las estrellas del Pastor y la Tejedora.”",
      author: "Du Mu (杜牧) · 《秋夕》 (Noche de Otoño)"
    },
    {
      chinese: "在天愿作比翼鸟，在地愿为连理枝。",
      pinyin: "Zài tiān yuàn zuò bǐ yì niǎo, zài dì yuàn wéi lián lǐ zhī.",
      translation: "“En el cielo deseamos ser aves que vuelan unidas ala con ala; en la tierra, dos ramas entrelazadas de un mismo árbol eterno.”",
      author: "Bai Juyi (白居易) · 《长恨歌》 (Canto del Pesar Eterno)"
    },
    {
      chinese: "七夕今宵看碧霄，牵牛织女渡河桥。",
      pinyin: "Qī xī jīn xiāo kàn bì xiāo, qiān niú zhī nǚ dù hé qiáo.",
      translation: "“Esta noche de Qixi miramos la inmensidad del cielo azul profundo; el Pastor y la Tejedora cruzan el puente sobre el Río de Plata.”",
      author: "Lin Jie (林杰) · 《乞巧》 (Plegaria por la Destreza)"
    },
    {
      chinese: "身无彩凤双飞翼，心有灵犀一点通。",
      pinyin: "Shēn wú cǎi fèng shuāng fēi yì, xīn yǒu líng xī yī diǎn tōng.",
      translation: "“Aunque mi cuerpo no posea las alas del fénix para volar a tu lado, nuestros corazones laten en perfecta sintonía y entendimiento.”",
      author: "Li Shangyin (李商隐) · 《无题》 (Sin Título)"
    }
  ];

  let currentPoemIndex = 0;

  // 2. TAB NAVIGATION
  const navTabs = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".experience-panel");

  navTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const targetTab = tab.getAttribute("data-tab");
      navTabs.forEach(t => t.classList.remove("active"));
      panels.forEach(p => p.classList.remove("active"));

      tab.classList.add("active");
      const targetPanel = document.getElementById(`tab-${targetTab}`);
      if (targetPanel) targetPanel.classList.add("active");

      if (window.qixiAudio) window.qixiAudio.playChime();
    });
  });

  // 3. MUSIC TOGGLE
  const musicBtn = document.getElementById("music-btn");
  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      const isPlaying = window.qixiAudio.toggleMusic();
      if (isPlaying) {
        musicBtn.classList.add("active");
        musicBtn.querySelector(".btn-label").textContent = "Sonando ♪";
      } else {
        musicBtn.classList.remove("active");
        musicBtn.querySelector(".btn-label").textContent = "Música";
      }
    });
  }

  // 4. STORY MODAL
  const guideBtn = document.getElementById("guide-btn");
  const storyModal = document.getElementById("story-modal");
  const closeStoryModal = document.getElementById("close-story-modal");
  const closeStoryBtn = document.getElementById("close-story-btn");

  if (guideBtn && storyModal) {
    guideBtn.addEventListener("click", () => {
      storyModal.classList.remove("hidden");
      if (window.qixiAudio) window.qixiAudio.playChime();
    });
  }
  if (closeStoryModal && storyModal) {
    closeStoryModal.addEventListener("click", () => storyModal.classList.add("hidden"));
  }
  if (closeStoryBtn && storyModal) {
    closeStoryBtn.addEventListener("click", () => storyModal.classList.add("hidden"));
  }

  // 5. LANTERN CREATION MODAL
  const openLanternModalBtn = document.getElementById("open-lantern-modal-btn");
  const lanternModal = document.getElementById("lantern-modal");
  const closeLanternModal = document.getElementById("close-lantern-modal");
  const releaseLanternBtn = document.getElementById("release-lantern-btn");
  const wishInput = document.getElementById("lantern-wish");
  const authorInput = document.getElementById("lantern-author");
  const colorOptions = document.querySelectorAll(".color-opt");
  let selectedColor = "#ffb03b";

  if (openLanternModalBtn && lanternModal) {
    openLanternModalBtn.addEventListener("click", () => {
      lanternModal.classList.remove("hidden");
      if (window.qixiAudio) window.qixiAudio.playChime();
    });
  }
  if (closeLanternModal && lanternModal) {
    closeLanternModal.addEventListener("click", () => lanternModal.classList.add("hidden"));
  }

  colorOptions.forEach(opt => {
    opt.addEventListener("click", () => {
      colorOptions.forEach(o => o.classList.remove("active"));
      opt.classList.add("active");
      selectedColor = opt.getAttribute("data-color");
    });
  });

  if (releaseLanternBtn) {
    releaseLanternBtn.addEventListener("click", () => {
      const wish = wishInput.value.trim() || "Que el amor y la paz brillen eternamente.";
      const author = authorInput.value.trim() || "Anónimo";

      if (window.lanternEngine) {
        window.lanternEngine.addLantern({
          wish: wish,
          author: author,
          color: selectedColor,
          x: window.innerWidth * 0.5 + (Math.random() * 200 - 100),
          y: window.innerHeight - 20,
          size: 34
        });
      }

      if (window.qixiAudio) {
        window.qixiAudio.playLanternReleaseFX();
      }

      // Sparkles at bottom
      if (window.skyEngine) {
        window.skyEngine.addStardust(window.innerWidth * 0.5, window.innerHeight - 50, 30);
      }

      // Reset & Close
      wishInput.value = "";
      authorInput.value = "";
      lanternModal.classList.add("hidden");
    });
  }

  // 6. READ LANTERN MODAL BLESSING
  const readModal = document.getElementById("read-lantern-modal");
  const closeReadModal = document.getElementById("close-read-modal");
  const sendBlessingBtn = document.getElementById("send-blessing-btn");

  if (closeReadModal && readModal) {
    closeReadModal.addEventListener("click", () => readModal.classList.add("hidden"));
  }

  if (sendBlessingBtn && readModal) {
    sendBlessingBtn.addEventListener("click", () => {
      if (window.skyEngine) {
        window.skyEngine.createHeartFirework(window.innerWidth / 2, window.innerHeight / 2);
      }
      if (window.qixiAudio) {
        window.qixiAudio.playChime(true);
      }
      readModal.classList.add("hidden");
    });
  }

  // 7. POEMS ORACLE
  const nextPoemBtn = document.getElementById("next-poem-btn");
  const copyPoemBtn = document.getElementById("copy-poem-btn");
  const poemChinese = document.getElementById("poem-chinese");
  const poemPinyin = document.getElementById("poem-pinyin");
  const poemTrans = document.getElementById("poem-translation");
  const poemAuthor = document.getElementById("poem-author");

  function displayPoem(idx) {
    const p = qixiPoems[idx];
    if (!p) return;
    poemChinese.textContent = p.chinese;
    poemPinyin.textContent = p.pinyin;
    poemTrans.textContent = p.translation;
    poemAuthor.textContent = `— ${p.author}`;
  }

  if (nextPoemBtn) {
    nextPoemBtn.addEventListener("click", () => {
      currentPoemIndex = (currentPoemIndex + 1) % qixiPoems.length;
      displayPoem(currentPoemIndex);
      if (window.qixiAudio) window.qixiAudio.playChime();
      if (window.skyEngine) {
        window.skyEngine.addStardust(window.innerWidth / 2, window.innerHeight * 0.5, 15);
      }
    });
  }

  if (copyPoemBtn) {
    copyPoemBtn.addEventListener("click", () => {
      const p = qixiPoems[currentPoemIndex];
      const text = `${p.chinese}\n${p.pinyin}\n${p.translation}\n${p.author}`;
      navigator.clipboard.writeText(text).then(() => {
        copyPoemBtn.textContent = "✅ ¡Copiado!";
        setTimeout(() => copyPoemBtn.textContent = "📋 Copiar Verso", 2000);
      });
    });
  }

  // 8. CUSTOM CARD CREATOR
  const cardToInput = document.getElementById("card-to");
  const cardMsgInput = document.getElementById("card-message");
  const cardFromInput = document.getElementById("card-from");
  const previewTo = document.getElementById("preview-to");
  const previewMsg = document.getElementById("preview-msg");
  const previewFrom = document.getElementById("preview-from");
  const cardPreviewEl = document.getElementById("card-preview-element");
  const themeChips = document.querySelectorAll(".theme-chip");
  const saveCardBtn = document.getElementById("save-card-btn");

  function updateCardPreview() {
    previewTo.textContent = `Para: ${cardToInput.value || "Mi Amor"}`;
    previewMsg.textContent = `“${cardMsgInput.value || "Feliz Festival Qixi..."}”`;
    previewFrom.textContent = `— ${cardFromInput.value || "Siempre tuyo/a"}`;
  }

  if (cardToInput) cardToInput.addEventListener("input", updateCardPreview);
  if (cardMsgInput) cardMsgInput.addEventListener("input", updateCardPreview);
  if (cardFromInput) cardFromInput.addEventListener("input", updateCardPreview);

  themeChips.forEach(chip => {
    chip.addEventListener("click", () => {
      themeChips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      const theme = chip.getAttribute("data-theme");
      cardPreviewEl.setAttribute("data-theme", theme);
      if (window.qixiAudio) window.qixiAudio.playChime();
    });
  });

  if (saveCardBtn) {
    saveCardBtn.addEventListener("click", () => {
      const textToShare = `✨ 七夕 · Feliz Festival Qixi ✨\n\nPara: ${cardToInput.value || "Mi Amor"}\n\n“${cardMsgInput.value || "Feliz Festival Qixi..."}”\n\n— ${cardFromInput.value || "Siempre tuyo/a"}\n\n🌌 Celebrado bajo el Puente de Urracas y el Río de Plata`;
      
      navigator.clipboard.writeText(textToShare).then(() => {
        saveCardBtn.textContent = "✅ ¡Mensaje Copiado para Enviar!";
        if (window.qixiAudio) window.qixiAudio.playChime(true);
        if (window.skyEngine) {
          window.skyEngine.createHeartFirework(window.innerWidth / 2, window.innerHeight * 0.6);
        }
        setTimeout(() => saveCardBtn.textContent = "📋 Copiar Texto de la Tarjeta", 2500);
      });
    });
  }
});
