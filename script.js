/* =========================================================================
       0. FULLSCREEN INTRO VIDEO STAGE (PRE-CONFIGURED VIDEO)
       ========================================================================= */
    const EMBEDDED_VIDEO_PATH = "video_2026-11-28_13-50-26.mp4";
    let introActive = true;
    let introPlaying = false;
    let introElapsed = 0;
    const INTRO_DEMO_DURATION = 16;
    let introAnimId = null;
    let introLastTs = 0;

    const introSubtitles = [
      { start: 0, end: 4, title: "အရာအားလုံး စတင်ခဲ့တဲ့ နေ့လေး...", sub: "Where our story first began ✨" },
      { start: 4, end: 8, title: "မင်းကို စမြင်လိုက်တဲ့ အခိုက်အတန့်မှာပဲ", sub: "Time stood still the moment I saw your smile 💕" },
      { start: 8, end: 12, title: "အတူဖြတ်သန်းခဲ့တဲ့ အမှတ်တရတိုင်းကို တန်ဖိုးထားတယ်", sub: "Every memory with you is my favorite treasure 🌙" },
      { start: 12, end: 16.5, title: "ဒီနေ့ မင်းရဲ့ မွေးနေ့အတွက် အထူးလက်ဆောင်လေး...", sub: "Let's unlock our journey together ❤️" }
    ];

    function initIntroStage() {
      const videoEl = document.getElementById("introVideoPlayer");
      const canvasEl = document.getElementById("introFilmCanvas");

      videoEl.src = EMBEDDED_VIDEO_PATH;
      videoEl.classList.remove("hidden");
      canvasEl.classList.add("hidden");

      videoEl.ontimeupdate = () => {
        if (!videoEl.duration) return;
        const pct = (videoEl.currentTime / videoEl.duration) * 100;
        document.getElementById("introProgressBar").style.width = `${pct}%`;
        const cur = formatSeconds(videoEl.currentTime);
        const tot = formatSeconds(videoEl.duration);
        document.getElementById("introTimeLabel").textContent = `First Meeting Video • ${cur} / ${tot}`;
      };

      videoEl.onended = () => {
        finishIntroVideo();
      };

      videoEl.onerror = () => {
        videoEl.classList.add("hidden");
        canvasEl.classList.remove("hidden");
        setupIntroCanvas();
      };
    }

    function formatSeconds(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function startIntroPlayback() {
      const overlay = document.getElementById("introStartOverlay");
      overlay.classList.add("opacity-0", "pointer-events-none");
      introPlaying = true;
      introLastTs = performance.now();

      const videoEl = document.getElementById("introVideoPlayer");
      if (!videoEl.classList.contains("hidden")) {
        videoEl.muted = false;
        videoEl.play().catch(() => {
          videoEl.muted = true;
          videoEl.play();
        });
        document.getElementById("introSoundIcon").className = videoEl.muted
          ? "fa-solid fa-volume-xmark text-sm"
          : "fa-solid fa-volume-high text-sm text-rose-400";
      } else {
        startBackgroundMusic();
        document.getElementById("introSoundIcon").className = "fa-solid fa-volume-high text-sm text-rose-400";
      }
    }

    function toggleIntroSound() {
      const videoEl = document.getElementById("introVideoPlayer");
      const icon = document.getElementById("introSoundIcon");
      if (!videoEl.classList.contains("hidden")) {
        videoEl.muted = !videoEl.muted;
        icon.className = videoEl.muted
          ? "fa-solid fa-volume-xmark text-sm"
          : "fa-solid fa-volume-high text-sm text-rose-400";
      } else {
        toggleMusic();
        icon.className = isMusicPlaying
          ? "fa-solid fa-volume-high text-sm text-rose-400"
          : "fa-solid fa-volume-xmark text-sm";
      }
    }

    function finishIntroVideo() {
      if (!introActive) return;
      introActive = false;
      introPlaying = false;
      if (introAnimId) cancelAnimationFrame(introAnimId);

      const videoEl = document.getElementById("introVideoPlayer");
      if (!videoEl.paused) videoEl.pause();

      const introSec = document.getElementById("stageIntroVideo");
      introSec.style.transition = "opacity 0.65s ease";
      introSec.style.opacity = "0";

      setTimeout(() => {
        introSec.classList.add("hidden");
        introSec.style.opacity = "1";
      }, 650);
    }

    function replayIntroFromSettings() {
      closeSettings();
      introActive = true;
      introElapsed = 0;
      const introSec = document.getElementById("stageIntroVideo");
      const overlay = document.getElementById("introStartOverlay");
      introSec.classList.remove("hidden");
      overlay.classList.remove("opacity-0", "pointer-events-none");
      initIntroStage();
    }

    // Fallback Animated Romantic Memory Film
    let introStars = [];
    let introHearts = [];

    function setupIntroCanvas() {
      const canvas = document.getElementById("introFilmCanvas");
      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener("resize", resize);

      introStars = Array.from({ length: 85 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.35 + 0.1,
        phase: Math.random() * Math.PI * 2
      }));

      introHearts = Array.from({ length: 18 }, () => ({
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 300,
        size: Math.random() * 14 + 10,
        vy: Math.random() * 1.1 + 0.5,
        drift: Math.random() * 1.5
      }));

      if (introAnimId) cancelAnimationFrame(introAnimId);
      introLastTs = performance.now();
      renderIntroFilm(introLastTs);
    }

    function renderIntroFilm(now) {
      if (!introActive) return;
      const canvas = document.getElementById("introFilmCanvas");
      if (canvas.classList.contains("hidden")) return;
      const c = canvas.getContext("2d");
      const w = canvas.width;
      const h = canvas.height;

      const dt = Math.min(0.1, (now - introLastTs) / 1000);
      introLastTs = now;

      if (introPlaying) {
        introElapsed += dt;
        const pct = Math.min(100, (introElapsed / INTRO_DEMO_DURATION) * 100);
        document.getElementById("introProgressBar").style.width = `${pct}%`;
        document.getElementById("introTimeLabel").textContent =
          `First Memory Film • ${formatSeconds(introElapsed)} / ${formatSeconds(INTRO_DEMO_DURATION)}`;

        if (introElapsed >= INTRO_DEMO_DURATION) {
          finishIntroVideo();
          return;
        }
      }

      const bg = c.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      bg.addColorStop(0, "#3b124d");
      bg.addColorStop(0.55, "#1b092b");
      bg.addColorStop(1, "#090312");
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);

      introStars.forEach((s) => {
        s.y -= s.speed;
        if (s.y < 0) s.y = h;
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.002 + s.phase));
        c.fillStyle = `rgba(255, 241, 242, ${alpha})`;
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      });

      introHearts.forEach((ht) => {
        ht.y -= ht.vy;
        ht.x += Math.sin(now * 0.0015 + ht.drift) * 0.5;
        if (ht.y < -30) {
          ht.y = h + 30;
          ht.x = Math.random() * w;
        }
        c.font = `${ht.size}px sans-serif`;
        c.globalAlpha = 0.45;
        c.fillText("💖", ht.x, ht.y);
      });
      c.globalAlpha = 1;

      const cx = w / 2;
      const cy = h * 0.44;
      const pulse = 1 + Math.sin(now * 0.003) * 0.04;

      const halo = c.createRadialGradient(cx, cy, 10, cx, cy, 150 * pulse);
      halo.addColorStop(0, "rgba(244, 63, 94, 0.38)");
      halo.addColorStop(0.6, "rgba(251, 191, 36, 0.12)");
      halo.addColorStop(1, "rgba(244, 63, 94, 0)");
      c.fillStyle = halo;
      c.beginPath();
      c.arc(cx, cy, 150 * pulse, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.translate(cx, cy - 10);
      c.scale(pulse, pulse);
      c.font = `${Math.min(w, h) * 0.14}px sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("💑", 0, 0);
      c.restore();

      const activeSub = introSubtitles.find((s) => introElapsed >= s.start && introElapsed < s.end) || introSubtitles[0];
      c.textAlign = "center";
      c.fillStyle = "#ffffff";
      c.font = `bold ${w < 640 ? 18 : 26}px 'Noto Sans Myanmar', sans-serif`;
      c.fillText(activeSub.title, cx, cy + (w < 640 ? 75 : 95));

      c.fillStyle = "#fda4af";
      c.font = `${w < 640 ? 12 : 15}px 'Plus Jakarta Sans', sans-serif`;
      c.fillText(activeSub.sub, cx, cy + (w < 640 ? 105 : 130));

      introAnimId = requestAnimationFrame(renderIntroFilm);
    }

    /* =========================================================================
       1. APPLICATION STATE & CUSTOMIZABLE CONFIGURATION
       ========================================================================= */
    const DEFAULT_CONFIG = {
      recipientName: "My Love ❤️",
      passcode: "0105",
      hint: " (ချစ်သူဖြစ်တဲ့နေ့ )",
      startDate: "2022-01-05",
      letter: `ပျော်ရွှင်စရာ မွေးနေ့လေး ဖြစ်ပါစေ ချစ်လေးရေ... 🎂❤️\n\nစတင်တွေ့ဆုံခဲ့တဲ့ နေ့လေးကနေ ဒီနေ့အထိ အတူတူ ဖြတ်သန်းခဲ့ရတဲ့ အချိန်တိုင်းက ကိုယ့်ဘဝအတွက် အလှပဆုံး အမှတ်တရတွေပါပဲ။ မင်းရဲ့ အပြုံးလေးတွေ အမြဲတမ်း တောက်ပနေဖို့ ကိုယ်အမြဲ ဘေးနားကနေ ဂရုစိုက်ပေးသွားပါ့မယ်။\n\nဒီနှစ်မွေးနေ့ကစပြီး နောင်နှစ်ပေါင်းများစွာတိုင်အောင် အတူတူ လက်တွဲပြီး ပျော်ရွှင်စရာ ခရီးလမ်းတွေ အများကြီး ဆက်လျှောက်ကြမယ်နော်။ အရမ်းချစ်တယ်! 💕`,
      memories: [
        {
          icon: "🎮",
          title: "စတင်တွေ့ဆုံခဲ့တဲ့ နေရာလေး",
          desc: "အဲ့ဒီနေ့က မင်းနဲ့အတူ ဂိမ်းကစားခဲ့တဲ့ နေ့လေးကို အမြဲသတိရနေတယ်။"
        },
        {
          icon: "🌧️",
          title: "ပုသိမ်မှာတွေ့တဲ့နေ့",
          desc: "စကားတွေ အများကြီး ပြောခဲ့ကြတဲ့ နေ့လေးကို အမြဲသတိရနေတယ်။"
        },
        {
          icon: "🛵",
          title: "အတူတူ ခရီးသွားခဲ့ရတာတွေ",
          desc: "မေမြို့ကိုသွားခဲ့တဲ့ နေ့လေးကို အမြဲသတိရနေတယ်။"
        },
        {
          icon: "🌙",
          title: "ညဘက် ဖုန်းပြောခဲ့တဲ့ အချိန်များ",
          desc: "အိပ်ချင်နေတာတောင် ဖုန်းမချချင်ဘဲ တစ်ယောက်အသံ တစ်ယောက် နားထောင်ရင်း ပြုံးခဲ့ရတဲ့ ညလေးတွေ။"
        },
        {
          icon: "🎁",
          title: "ဒီနေ့ မင်းရဲ့ အထူးခြားဆုံး မွေးနေ့",
          desc: "အတူဖြတ်သန်းခဲ့တဲ့ ခရီးလမ်းလေးရဲ့ ပန်းတိုင်မှာ မင်းအတွက် မွေးနေ့ကိတ်မုန့်လေး အသင့်စောင့်နေပါပြီ!"
        }
        
      ]
    };

    let config = loadConfig();
    let currentPin = "";

    function loadConfig() {
      try {
        const saved = localStorage.getItem("loveJourneyConfig_v1");
        if (saved) {
          return {
            ...DEFAULT_CONFIG,
            ...JSON.parse(saved),
            startDate: DEFAULT_CONFIG.startDate
          };
        }
      } catch (e) {
        console.warn("Could not read localStorage:", e);
      }
      return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    }

    function applyConfigToUI() {
      document.getElementById("headerTitle").textContent = `Happy Birthday, ${config.recipientName}`;
      document.getElementById("hintDisplay").textContent = config.hint;
      document.getElementById("cakeHeading").textContent = `ပျော်ရွှင်စရာ မွေးနေ့ဖြစ်ပါစေ ${config.recipientName}! 🎂`;
      document.getElementById("letterRecipientTitle").textContent = `သို့... ${config.recipientName}`;
      document.getElementById("birthdayLetterBody").textContent = config.letter;
      document.getElementById("totalMemoriesCount").textContent = config.memories.length;
    }

    /* =========================================================================
       2. WEB AUDIO API SYNTHESIZER (ROMANTIC BGM & SOUND EFFECTS)
       ========================================================================= */
    let audioCtx = null;
    let isMusicPlaying = false;
    let bgmInterval = null;
    let bgmStep = 0;

    const melodyNotes = [
      523.25, 659.25, 783.99, 1046.50, 783.99, 659.25,
      440.00, 523.25, 659.25, 880.00, 659.25, 523.25,
      349.23, 440.00, 523.25, 698.46, 523.25, 440.00,
      392.00, 493.88, 587.33, 783.99, 587.33, 493.88
    ];

    function initAudioContext() {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
    }

    function playTone(freq, duration = 0.45, type = "sine", volume = 0.08) {
      if (!audioCtx || !isMusicPlaying) return;
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.05);
      } catch (e) {}
    }

    function startBackgroundMusic() {
      initAudioContext();
      if (isMusicPlaying) return;
      isMusicPlaying = true;
      updateMusicUI();

      bgmInterval = setInterval(() => {
        if (!isMusicPlaying) return;
        const note = melodyNotes[bgmStep % melodyNotes.length];
        playTone(note, 0.65, "sine", 0.06);
        if (bgmStep % 6 === 0) {
          playTone(note / 2, 1.4, "triangle", 0.04);
        }
        bgmStep++;
      }, 420);
    }

    function stopBackgroundMusic() {
      isMusicPlaying = false;
      if (bgmInterval) clearInterval(bgmInterval);
      updateMusicUI();
    }

    function toggleMusic() {
      if (isMusicPlaying) {
        stopBackgroundMusic();
      } else {
        startBackgroundMusic();
      }
    }

    function updateMusicUI() {
      const icon = document.getElementById("musicIcon");
      const label = document.getElementById("musicLabel");
      if (isMusicPlaying) {
        icon.className = "fa-solid fa-music text-rose-400 animate-bounce";
        label.textContent = "Music On";
      } else {
        icon.className = "fa-solid fa-volume-xmark text-rose-400";
        label.textContent = "Music Off";
      }
    }

    function playSFX(type) {
      initAudioContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "tap") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(850, now + 0.08);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === "collect") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(1046.5, now + 0.16);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === "error") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(130, now + 0.22);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "fanfare") {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((n, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = "triangle";
          o.frequency.setValueAtTime(n, now + idx * 0.11);
          g.gain.setValueAtTime(0.12, now + idx * 0.11);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.6);
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start(now + idx * 0.11);
          o.stop(now + idx * 0.11 + 0.65);
        });
      }
    }

    /* =========================================================================
       3. SECRET PASSCODE LOCK LOGIC
       ========================================================================= */
    function updatePinDots() {
      const dots = document.querySelectorAll(".pin-dot");
      dots.forEach((dot, i) => {
        if (i < currentPin.length) {
          dot.textContent = "•";
          dot.classList.add("border-rose-400", "bg-rose-500/20");
        } else {
          dot.textContent = "";
          dot.classList.remove("border-rose-400", "bg-rose-500/20");
        }
      });
    }

    function pressKey(digit) {
      if (currentPin.length >= 4) return;
      playSFX("tap");
      currentPin += digit;
      updatePinDots();

      if (currentPin.length === 4) {
        setTimeout(verifyPasscode, 180);
      }
    }

    function deleteKey() {
      playSFX("tap");
      currentPin = currentPin.slice(0, -1);
      updatePinDots();
    }

    function clearPin() {
      playSFX("tap");
      currentPin = "";
      updatePinDots();
    }

    function autoDemoUnlock() {
      currentPin = "";
      const code = config.passcode.toString().padStart(4, "0").slice(0, 4);
      code.split("").forEach((ch, idx) => {
        setTimeout(() => pressKey(ch), idx * 110);
      });
    }

    function verifyPasscode() {
      if (currentPin === config.passcode) {
        playSFX("collect");
        startBackgroundMusic();

        document.getElementById("stageLock").classList.add("hidden");
        document.getElementById("timerSection").classList.remove("hidden");
        document.getElementById("stageGame").classList.remove("hidden");

        startRelationshipTimer();
        initGame();
      } else {
        playSFX("error");
        const card = document.getElementById("lockCard");
        const err = document.getElementById("lockErrorMsg");
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
        err.style.opacity = "1";
        setTimeout(() => {
          currentPin = "";
          updatePinDots();
        }, 350);
      }
    }

    window.addEventListener("keydown", (e) => {
      if (!document.getElementById("stageLock").classList.contains("hidden")) {
        if (e.key >= "0" && e.key <= "9") pressKey(e.key);
        if (e.key === "Backspace") deleteKey();
      }
    });

    /* =========================================================================
       4. REAL-TIME RELATIONSHIP TIMER
       ========================================================================= */
    let timerInterval = null;

    function startRelationshipTimer() {
      if (timerInterval) clearInterval(timerInterval);
      updateTimerValues();
      timerInterval = setInterval(updateTimerValues, 1000);
    }

    function updateTimerValues() {
      const start = new Date(`${config.startDate}T00:00:00`);
      const now = new Date();
      let diffMs = Math.max(0, now - start);

      const totalSeconds = Math.floor(diffMs / 1000);
      const totalMinutes = Math.floor(totalSeconds / 60);
      const totalHours = Math.floor(totalMinutes / 60);
      const totalDays = Math.floor(totalHours / 24);

      const years = Math.floor(totalDays / 365);
      const remainingDays = totalDays % 365;
      const hours = totalHours % 24;
      const minutes = totalMinutes % 60;
      const seconds = totalSeconds % 60;

      document.getElementById("tYears").textContent = years;
      document.getElementById("tDays").textContent = remainingDays;
      document.getElementById("tHours").textContent = String(hours).padStart(2, "0");
      document.getElementById("tMinutes").textContent = String(minutes).padStart(2, "0");
      document.getElementById("tSeconds").textContent = String(seconds).padStart(2, "0");
    }

    /* =========================================================================
       5. 2D INTERACTIVE STORY & MINI-GAME JOURNEY (HTML5 CANVAS)
       ========================================================================= */
    let gameCanvas, ctx;
    let gameRunning = false;
    let gamePausedForPopup = false;
    let gameAnimId = null;

    const keys = { left: false, right: false, up: false };

    let worldWidth = 2200;
    let groundY = 260;
    let cameraX = 0;

    let player = {
      x: 70,
      y: 200,
      w: 36,
      h: 44,
      vx: 0,
      vy: 0,
      speed: 4.3,
      jumpPower: -11.5,
      grounded: false,
      facing: 1,
      walkFrame: 0
    };

    let collectibles = [];
    let particles = [];
    let bgStars = [];
    let goalCastle = { x: 2020, y: 150, w: 90, h: 110 };

    function initGame() {
      gameCanvas = document.getElementById("gameCanvas");
      ctx = gameCanvas.getContext("2d");

      resizeGameCanvas();
      window.addEventListener("resize", resizeGameCanvas);

      worldWidth = 2200;
      player.x = 70;
      player.y = groundY - player.h;
      player.vx = 0;
      player.vy = 0;
      cameraX = 0;
      gamePausedForPopup = false;
      document.getElementById("memoryPopup").classList.add("hidden");
      document.getElementById("collectedCount").textContent = "0";

      bgStars = Array.from({ length: 55 }, () => ({
        x: Math.random() * worldWidth,
        y: Math.random() * 200,
        r: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.7 + 0.3
      }));

      const memList = config.memories;
      const spacing = (worldWidth - 420) / memList.length;
      collectibles = memList.map((mem, idx) => ({
        id: idx,
        x: 320 + idx * spacing,
        y: groundY - 58 - (idx % 2 === 1 ? 35 : 0),
        baseY: groundY - 58 - (idx % 2 === 1 ? 35 : 0),
        r: 20,
        collected: false,
        memory: mem
      }));

      goalCastle.x = worldWidth - 170;
      goalCastle.y = groundY - 105;

      bindGameControls();
      gameRunning = true;
      if (gameAnimId) cancelAnimationFrame(gameAnimId);
      gameLoop();
    }

    function resizeGameCanvas() {
      if (!gameCanvas) return;
      const rect = gameCanvas.parentElement.getBoundingClientRect();
      gameCanvas.width = rect.width;
      gameCanvas.height = rect.height;
      groundY = gameCanvas.height - 46;
      if (player.y + player.h > groundY) {
        player.y = groundY - player.h;
      }
      goalCastle.y = groundY - 105;
    }

    let controlsBound = false;
    function bindGameControls() {
      if (controlsBound) return;
      controlsBound = true;

      window.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") {
          if (gamePausedForPopup) {
            closeMemoryPopup();
          } else {
            keys.up = true;
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") keys.up = false;
      });

      const bindBtn = (id, prop) => {
        const el = document.getElementById(id);
        const start = (e) => {
          e.preventDefault();
          if (gamePausedForPopup && prop === "up") {
            closeMemoryPopup();
            return;
          }
          keys[prop] = true;
          document.getElementById("gameControlsHint").classList.add("hidden");
        };
        const end = (e) => {
          e.preventDefault();
          keys[prop] = false;
        };
        el.addEventListener("touchstart", start, { passive: false });
        el.addEventListener("touchend", end, { passive: false });
        el.addEventListener("mousedown", start);
        el.addEventListener("mouseup", end);
        el.addEventListener("mouseleave", end);
      };

      bindBtn("btnLeft", "left");
      bindBtn("btnRight", "right");
      bindBtn("btnJump", "up");
    }

    function showMemoryPopup(mem, index) {
      gamePausedForPopup = true;
      keys.left = false;
      keys.right = false;
      keys.up = false;

      document.getElementById("memIcon").textContent = mem.icon;
      document.getElementById("memBadge").textContent = `Memory #${index + 1} of ${config.memories.length}`;
      document.getElementById("memTitle").textContent = mem.title;
      document.getElementById("memDesc").textContent = mem.desc;
      document.getElementById("memoryPopup").classList.remove("hidden");
    }

    function closeMemoryPopup() {
      document.getElementById("memoryPopup").classList.add("hidden");
      gamePausedForPopup = false;
    }

    function spawnHeartParticles(x, y) {
      for (let i = 0; i < 14; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 5,
          vy: (Math.random() - 0.8) * 5,
          life: 1,
          color: i % 2 === 0 ? "#fb7185" : "#fbbf24"
        });
      }
    }

    function updateGame() {
      if (!gameRunning || gamePausedForPopup) return;

      if (keys.left) {
        player.vx = -player.speed;
        player.facing = -1;
        player.walkFrame += 0.2;
      } else if (keys.right) {
        player.vx = player.speed;
        player.facing = 1;
        player.walkFrame += 0.2;
        document.getElementById("gameControlsHint").classList.add("hidden");
      } else {
        player.vx *= 0.78;
        player.walkFrame = 0;
      }

      if (keys.up && player.grounded) {
        player.vy = player.jumpPower;
        player.grounded = false;
        playSFX("tap");
      }

      player.vy += 0.58;
      player.x += player.vx;
      player.y += player.vy;

      if (player.x < 20) player.x = 20;
      if (player.x > worldWidth - 60) player.x = worldWidth - 60;

      if (player.y + player.h >= groundY) {
        player.y = groundY - player.h;
        player.vy = 0;
        player.grounded = true;
      }

      const targetCamX = player.x - gameCanvas.width * 0.35;
      cameraX += (targetCamX - cameraX) * 0.1;
      cameraX = Math.max(0, Math.min(cameraX, worldWidth - gameCanvas.width));

      const time = Date.now() * 0.004;
      collectibles.forEach((item, idx) => {
        if (item.collected) return;
        item.y = item.baseY + Math.sin(time + idx) * 6;

        const dx = (player.x + player.w / 2) - item.x;
        const dy = (player.y + player.h / 2) - item.y;
        const dist = Math.hypot(dx, dy);

        if (dist < item.r + 22) {
          item.collected = true;
          playSFX("collect");
          spawnHeartParticles(item.x, item.y);

          const count = collectibles.filter(c => c.collected).length;
          document.getElementById("collectedCount").textContent = count;

          showMemoryPopup(item.memory, idx);
        }
      });

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.life -= 0.025;
      });
      particles = particles.filter((p) => p.life > 0);

      if (player.x + player.w >= goalCastle.x + 25) {
        gameRunning = false;
        playSFX("fanfare");
        launchConfetti(90);

        setTimeout(() => {
          document.getElementById("stageGame").classList.add("hidden");
          document.getElementById("stageCake").classList.remove("hidden");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }, 450);
      }
    }

    function drawGame() {
      if (!ctx) return;
      const w = gameCanvas.width;
      const h = gameCanvas.height;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, "#140724");
      skyGrad.addColorStop(0.6, "#2c1142");
      skyGrad.addColorStop(1, "#4a1746");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.fillStyle = "#fef3c7";
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(w - 85, 55, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1b0a2e";
      ctx.beginPath();
      ctx.arc(w - 77, 49, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(-cameraX, 0);

      bgStars.forEach((s) => {
        ctx.fillStyle = `rgba(255, 240, 245, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = "rgba(25, 9, 43, 0.75)";
      for (let hx = 0; hx < worldWidth; hx += 360) {
        ctx.beginPath();
        ctx.arc(hx + 150, groundY + 20, 190, Math.PI, 0);
        ctx.fill();
      }

      ctx.fillStyle = "#9d174d";
      ctx.fillRect(48, groundY - 52, 6, 52);
      ctx.fillStyle = "#fbcfe8";
      ctx.beginPath();
      ctx.roundRect(18, groundY - 76, 118, 26, 8);
      ctx.fill();
      ctx.fillStyle = "#831843";
      ctx.font = "bold 11px 'Noto Sans Myanmar', sans-serif";
      ctx.fillText("📍 စတင်တွေ့ဆုံရာ", 27, groundY - 59);

      ctx.fillStyle = "#1c0b2e";
      ctx.fillRect(0, groundY, worldWidth, h - groundY);
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(0, groundY, worldWidth, 4);

      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let gx = 0; gx < worldWidth; gx += 48) {
        ctx.fillRect(gx + 8, groundY + 12, 28, 6);
      }

      collectibles.forEach((item, idx) => {
        if (item.collected) return;

        const glow = ctx.createRadialGradient(item.x, item.y, 4, item.x, item.y, 30);
        glow.addColorStop(0, "rgba(244, 63, 94, 0.55)");
        glow.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(item.x, item.y, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = idx % 2 === 0 ? "#fb7185" : "#fbbf24";
        ctx.beginPath();
        ctx.arc(item.x, item.y, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = "18px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(idx % 2 === 0 ? "💖" : "🎁", item.x, item.y + 1);
      });

      const gx = goalCastle.x;
      const gy = goalCastle.y;
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.roundRect(gx, gy + 30, 90, 75, [14, 14, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(gx - 10, gy + 32);
      ctx.lineTo(gx + 45, gy - 12);
      ctx.lineTo(gx + 100, gy + 32);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#4c0519";
      ctx.beginPath();
      ctx.roundRect(gx + 30, gy + 62, 30, 43, [15, 15, 0, 0]);
      ctx.fill();

      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🎂", gx + 45, gy + 48);
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 11px 'Noto Sans Myanmar', sans-serif";
      ctx.fillText("မွေးနေ့ပန်းတိုင် ✨", gx + 45, gy - 20);

      const px = player.x;
      const py = player.y;
      const bob = player.grounded ? Math.sin(player.walkFrame * 2) * 2.5 : -2;

      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(px + player.w / 2, groundY + 2, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.roundRect(px + 6, py + 20 + bob, 24, 20, 8);
      ctx.fill();

      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(px + 18, py + 13 + bob, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1e1b4b";
      ctx.beginPath();
      ctx.arc(px + 18, py + 10 + bob, 13.5, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1e1b4b";
      const eyeOffset = player.facing === 1 ? 4 : -4;
      ctx.beginPath();
      ctx.arc(px + 18 + eyeOffset, py + 13 + bob, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(244, 63, 94, 0.55)";
      ctx.beginPath();
      ctx.arc(px + 18 + eyeOffset * 0.6, py + 17 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();

      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    function gameLoop() {
      updateGame();
      drawGame();
      if (gameRunning) {
        gameAnimId = requestAnimationFrame(gameLoop);
      }
    }

    /* =========================================================================
       6. VIRTUAL BIRTHDAY CAKE & MICROPHONE BLOWING (WEB AUDIO API)
       ========================================================================= */
    let micStream = null;
    let micAnalyser = null;
    let micCheckInterval = null;
    let micStarting = false;
    let candlesBlown = false;

    async function startMicListening() {
      const statusMsg = document.getElementById("micStatusMsg");
      if (micStarting || micStream || candlesBlown) return;
      micStarting = true;
      try {
        initAudioContext();
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        });
        const source = audioCtx.createMediaStreamSource(micStream);
        micAnalyser = audioCtx.createAnalyser();
        micAnalyser.fftSize = 1024;
        source.connect(micAnalyser);

        document.getElementById("micMeterContainer").classList.remove("hidden");
        document.getElementById("enableMicBtn").innerHTML = `<i class="fa-solid fa-ear-listen animate-pulse"></i> <span>လေမှုတ်သံ နားထောင်နေသည်...</span>`;
        statusMsg.textContent = "Mic နားထောင်နေပါပြီ။ Microphone နားကပ်ပြီး လေမှုတ်လိုက်ပါ 💨";

        const dataArray = new Uint8Array(micAnalyser.fftSize);
        let blowFrames = 0;
        let ambientLevel = 0;
        const calibrationEndsAt = performance.now() + 350;

        micCheckInterval = setInterval(() => {
          if (candlesBlown) return;
          micAnalyser.getByteTimeDomainData(dataArray);

          let sumSquares = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const sample = (dataArray[i] - 128) / 128;
            sumSquares += sample * sample;
          }
          const level = Math.sqrt(sumSquares / dataArray.length);
          const pct = Math.min(100, Math.round(level * 400));

          document.getElementById("micLevelBar").style.width = pct + "%";
          document.getElementById("micPercentText").textContent = pct + "%";

          const calibrating = performance.now() < calibrationEndsAt;
          const blowThreshold = calibrating
            ? 0.04
            : Math.max(0.012, ambientLevel * 1.3);
          if (level > blowThreshold) {
            blowFrames++;
            if (blowFrames >= 3) {
              extinguishCandles();
            }
          } else {
            blowFrames = 0;
            const previousWeight = calibrating ? 0.8 : 0.95;
            ambientLevel = ambientLevel * previousWeight + level * (1 - previousWeight);
          }
        }, 60);
      } catch (err) {
        if (micStream) {
          micStream.getTracks().forEach((track) => track.stop());
          micStream = null;
        }
        statusMsg.textContent = err.name === "NotAllowedError" || err.name === "SecurityError"
          ? "Microphone ခွင့်ပြုချက် မရပါ။ Browser မှာ Mic access ခွင့်ပြုပြီး ပြန်စမ်းပါ။"
          : "Microphone မရနိုင်ပါ။ HTTPS သို့မဟုတ် localhost မှာဖွင့်ပြီး ပြန်စမ်းပါ။";
      } finally {
        micStarting = false;
      }
    }

    function extinguishCandles() {
      if (candlesBlown) return;
      candlesBlown = true;

      if (micCheckInterval) clearInterval(micCheckInterval);
      if (micStream) {
        micStream.getTracks().forEach((t) => t.stop());
      }

      [1, 2, 3].forEach((n) => {
        document.getElementById(`flame${n}`).classList.add("extinguished");
        document.getElementById(`smoke${n}`).className = "smoke-puff";
      });

      document.getElementById("cakeAura").style.opacity = "0";
      document.getElementById("blowControlsBox").classList.add("hidden");
      document.getElementById("cakeSubtext").textContent = "ဆုတောင်းလေးတွေ အားလုံး ပြည့်ဝပါစေ ချစ်လေး! 🎉💖";

      playSFX("fanfare");
      launchConfetti(160);

      setTimeout(() => {
        const finale = document.getElementById("finaleRevealSection");
        finale.classList.remove("hidden");
        finale.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 650);
    }

    function replayJourney() {
      candlesBlown = false;
      [1, 2, 3].forEach((n) => {
        document.getElementById(`flame${n}`).classList.remove("extinguished");
        document.getElementById(`smoke${n}`).className = "";
      });
      document.getElementById("cakeAura").style.opacity = "1";
      document.getElementById("blowControlsBox").classList.remove("hidden");
      document.getElementById("finaleRevealSection").classList.add("hidden");
      document.getElementById("stageCake").classList.add("hidden");
      document.getElementById("stageGame").classList.remove("hidden");
      initGame();
    }

    /* =========================================================================
       8. CONFETTI CELEBRATION ENGINE
       ========================================================================= */
    let confettiPieces = [];
    let confettiRunning = false;

    function launchConfetti(count = 100) {
      const cCanvas = document.getElementById("confettiCanvas");
      cCanvas.width = window.innerWidth;
      cCanvas.height = window.innerHeight;
      const cCtx = cCanvas.getContext("2d");

      const colors = ["#f43f5e", "#fbbf24", "#ec4899", "#a855f7", "#38bdf8", "#ffffff"];
      for (let i = 0; i < count; i++) {
        confettiPieces.push({
          x: Math.random() * cCanvas.width,
          y: -20 - Math.random() * 140,
          w: Math.random() * 9 + 5,
          h: Math.random() * 5 + 4,
          vx: (Math.random() - 0.5) * 4,
          vy: Math.random() * 3.5 + 2.2,
          rot: Math.random() * 360,
          vRot: (Math.random() - 0.5) * 10,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }

      if (!confettiRunning) {
        confettiRunning = true;
        function animateConfetti() {
          cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
          confettiPieces.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vRot;

            cCtx.save();
            cCtx.translate(p.x, p.y);
            cCtx.rotate((p.rot * Math.PI) / 180);
            cCtx.fillStyle = p.color;
            cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            cCtx.restore();
          });

          confettiPieces = confettiPieces.filter((p) => p.y < cCanvas.height + 30);
          if (confettiPieces.length > 0) {
            requestAnimationFrame(animateConfetti);
          } else {
            confettiRunning = false;
            cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
          }
        }
        animateConfetti();
      }
    }

    /* =========================================================================
       9. PERSONALIZATION SETTINGS MODAL
       ========================================================================= */
    function openSettings() {
      document.getElementById("cfgName").value = config.recipientName;
      document.getElementById("cfgPasscode").value = config.passcode;
      document.getElementById("cfgStartDate").value = config.startDate;
      document.getElementById("cfgHint").value = config.hint;
      document.getElementById("cfgLetter").value = config.letter;
      document.getElementById("settingsModal").classList.remove("hidden");
    }

    function closeSettings() {
      document.getElementById("settingsModal").classList.add("hidden");
    }

    function saveSettings() {
      const rawPin = document.getElementById("cfgPasscode").value.replace(/\D/g, "");

      config.recipientName = document.getElementById("cfgName").value.trim() || DEFAULT_CONFIG.recipientName;
      config.passcode = rawPin.length === 4 ? rawPin : DEFAULT_CONFIG.passcode;
      config.startDate = document.getElementById("cfgStartDate").value || DEFAULT_CONFIG.startDate;
      config.hint = document.getElementById("cfgHint").value.trim() || `${config.passcode} (Special Date)`;
      config.letter = document.getElementById("cfgLetter").value.trim() || DEFAULT_CONFIG.letter;

      try {
        localStorage.setItem("loveJourneyConfig_v1", JSON.stringify(config));
      } catch (e) {}

      applyConfigToUI();
      updateTimerValues();
      closeSettings();
      playSFX("collect");
    }

    function resetDefaultSettings() {
      config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
      try {
        localStorage.removeItem("loveJourneyConfig_v1");
      } catch (e) {}
      openSettings();
      applyConfigToUI();
    }

    // Initialize UI & Fullscreen Intro Memory Film on Window Load
    window.onload = function () {
      applyConfigToUI();
      initIntroStage();
    };
