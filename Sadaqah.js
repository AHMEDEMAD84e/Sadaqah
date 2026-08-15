/**
 * Islamic Azkar & Quran Website - Extended Version
 */

const API_AZKAR =
  "https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json";
const API_RECITERS = "https://mp3quran.net/api/v3/reciters?language=ar";
const API_QURAN_TEXT = "https://api.alquran.cloud/v1/surah";
const API_AYAH_RECITERS = "https://api.alquran.cloud/v1/edition?format=audio&language=ar&type=versebyverse";
const HERO_IMAGE_PATH = "islamic_3d_hero_1770308420829.png";

const elements = {
  grid: document.getElementById("azkar-container"),
  title: document.getElementById("current-category-title"),
  navLinks: document.querySelectorAll(".nav-links a"),
  heroImg: document.getElementById("3d-hero-img"),
  themeToggle: document.getElementById("theme-toggle"),
  logoLink: document.getElementById("logo-link"),
  navContainer: document.querySelector(".nav-container"),
  menuToggle: document.getElementById("menu-toggle"),
  fontIncrease: document.getElementById("font-increase"),
  fontDecrease: document.getElementById("font-decrease"),
  notifBanner: document.getElementById("notif-banner"),
  notifAllow: document.getElementById("notif-allow"),
  notifDeny: document.getElementById("notif-deny"),
};

const SURAH_NAMES = [
  "الفاتحة",
  "البقرة",
  "آل عمران",
  "النساء",
  "المائدة",
  "الأنعام",
  "الأعراف",
  "الأنفال",
  "التوبة",
  "يونس",
  "هود",
  "يوسف",
  "الرعد",
  "إبراهيم",
  "الحجر",
  "النحل",
  "الإسراء",
  "الكهف",
  "مريم",
  "طه",
  "الأنبياء",
  "الحج",
  "المؤمنون",
  "النور",
  "الفرقان",
  "الشعراء",
  "النمل",
  "القصص",
  "العنكبوت",
  "الروم",
  "لقمان",
  "السجدة",
  "الأحزاب",
  "سبأ",
  "فاطر",
  "يس",
  "الصافات",
  "ص",
  "الزمر",
  "غافر",
  "فصلت",
  "الشورى",
  "الزخرف",
  "الدخان",
  "الجاثية",
  "الأحقاف",
  "محمد",
  "الفتح",
  "الحجرات",
  "ق",
  "الذاريات",
  "الطور",
  "النجم",
  "القمر",
  "الرحمن",
  "الواقعة",
  "الحديد",
  "المجادلة",
  "الحشر",
  "الممتحنة",
  "الصف",
  "الجمعة",
  "المنافقون",
  "التغابن",
  "الطلاق",
  "التحريم",
  "الملك",
  "القلم",
  "الحاقة",
  "المعارج",
  "نوح",
  "الجن",
  "المزمل",
  "المدثر",
  "القيامة",
  "الإنسان",
  "المرسلات",
  "النبأ",
  "النازعات",
  "عبس",
  "التكوير",
  "الانفطار",
  "المطففين",
  "الانشقاق",
  "البروج",
  "الطارق",
  "الأعلى",
  "الغاشية",
  "الفجر",
  "البلد",
  "الشمس",
  "الليل",
  "الضحى",
  "الشرح",
  "التين",
  "العلق",
  "القدر",
  "البينة",
  "الزلزلة",
  "العاديات",
  "القارعة",
  "التكاثر",
  "العصر",
  "الهمزة",
  "الفيل",
  "قريش",
  "الماعون",
  "الكوثر",
  "الكافرون",
  "النصر",
  "المسد",
  "الإخلاص",
  "الفلق",
  "الناس",
];

const FAMOUS_KEYWORDS = [
  "إسلام صبحي",
  "أحمد خضر",
  "أحمد العجمي",
  "ياسر الدوسري",
  "سعود الشريم",
  "ناصر القطامي",
  "المنشاوي",
  "عبدالباسط",
  "الحصري",
  "العفاسي",
  "البنا",
  "الطبلاوي",
  "ماهر المعيقلي",
  "محمد رفعت",
  "السديس",
  "علي جابر",
  "علي الحذيفي",
];

let rawData = [];
let recitersData = [];
let ayahRecitersData = [];
let audioPlayer = new Audio();
let currentPlayingUrl = "";
let currentQueueIndex = 0;
let activeAudioQueue = [];
let isPlayerRepeat = false;
let isListView = false;
let isQuranContinuousPlay = false;
let currentAyahIdx = -1;
let currentSurahData = null;
let currentFontSize = 1; // em

const categoryMap = {
  "أذكار الصباح": ["أذكار الصباح والمساء"],
  "أذكار المساء": ["أذكار الصباح والمساء"],
  "أذكار بعد الصلاة": [
    "أذكار بعد السلام من الصلاة",
    "تسابيح",
  ],
  "أذكار النوم": ["أذكار النوم", "أذكار الاستيقاظ من النوم"],
  "أذكار السفر": ["أذكار السفر", "دعاء الركوب", "دعاء السفر"],
};

let dailyStats = JSON.parse(localStorage.getItem("dailyStats")) || {
  date: new Date().toDateString(),
  completed: 0,
};

// Reset stats if it's a new day
if (dailyStats.date !== new Date().toDateString()) {
  dailyStats = { date: new Date().toDateString(), completed: 0 };
  localStorage.setItem("dailyStats", JSON.stringify(dailyStats));
}

let favorites = JSON.parse(localStorage.getItem("azkarFavorites")) || [];

async function init() {
  if (elements.heroImg) elements.heroImg.src = HERO_IMAGE_PATH;

  // Init Theme
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);

  elements.themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    updateThemeIcon(newTheme);
  });

  // Init Font Size Controls
  if (elements.fontIncrease) {
    elements.fontIncrease.addEventListener("click", () => changeFontSize(0.1));
    elements.fontDecrease.addEventListener("click", () => changeFontSize(-0.1));
    const savedFontSize = localStorage.getItem("fontSize");
    if (savedFontSize) {
      currentFontSize = parseFloat(savedFontSize);
      document.documentElement.style.fontSize = `${currentFontSize * 100}%`;
    }
  }

  // Init Particles
  initParticles();

  // Persistent Player UI
  initPlayerUI();
  restoreAudioState();

  // Mobile menu toggle (Moved here to ensure it binds regardless of API status)
  if (elements.menuToggle) {
    elements.menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const navLinks = document.querySelector(".nav-links");
      const isActive = navLinks.classList.toggle("active");
      document.body.classList.toggle("menu-open", isActive);
      
      const icon = elements.menuToggle.querySelector("i");
      icon.className = isActive ? "fas fa-times" : "fas fa-bars";
    });
  }

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    const navLinks = document.querySelector(".nav-links");
    if (
      navLinks &&
      elements.menuToggle &&
      !elements.menuToggle.contains(e.target) &&
      !navLinks.contains(e.target) &&
      navLinks.classList.contains("active")
    ) {
      navLinks.classList.remove("active");
      elements.menuToggle.querySelector("i").className = "fas fa-bars";
    }
  });

  // 1. Session Persistence Logic
  const isFirstVisit = !sessionStorage.getItem("hasVisited");
  sessionStorage.setItem("hasVisited", "true");

  const lastView = isFirstVisit
    ? "home"
    : localStorage.getItem("lastView") || "home";
  const lastCat = localStorage.getItem("lastCategory");
  const lastSurah = localStorage.getItem("lastSurahNum");

  // Reset class immediately to prevent masonry layout from breaking other views
  if (elements.grid) {
    elements.grid.className = "";
  }

  initNavIndicator();

  // Load static views immediately (views that don't depend on global data)
  if (lastView === "tasbih") loadTasbih();
  else if (lastView === "prayer-times") loadPrayerTimes();
  else if (lastView === "home") showHome();
  else {
    if (elements.grid)
      elements.grid.innerHTML = '<div class="loading-spinner"></div>';
  }

  try {
    const [azkarRes, recitersRes, ayahRecRes] = await Promise.all([
      fetch(API_AZKAR),
      fetch(API_RECITERS),
      fetch(API_AYAH_RECITERS)
    ]);
    rawData = await azkarRes.json();
    const recData = await recitersRes.json();
    recitersData = recData.reciters;
    const ayahRecData = await ayahRecRes.json();
    ayahRecitersData = ayahRecData.data || [];

    // 2. Load API-dependent views after data is ready
    if (lastView === "quran") loadReciters();
    else if (lastView === "audio-surahs") {
      const lastReciterId = parseInt(localStorage.getItem("lastReciterId"));
      const lastMoshafId = parseInt(localStorage.getItem("lastMoshafId"));
      if (lastReciterId && lastMoshafId) {
        const reciter = recitersData.find(r => r.id === lastReciterId);
        if (reciter) {
          const moshaf = reciter.moshaf.find(m => m.id === lastMoshafId);
          if (moshaf) {
            loadAudioSurahs(reciter, moshaf);
          } else {
            loadReciters();
          }
        } else {
          loadReciters();
        }
      } else {
        loadReciters();
      }
    }
    else if (lastView === "quran-text" && lastSurah) loadQuranText(parseInt(lastSurah));
    else if (lastView === "category" && lastCat) loadCategory(lastCat);

    // Moved event listeners up before try/catch
    elements.navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const view = link.getAttribute("data-view");
        const cat = link.getAttribute("data-category");

        triggerAnimation(() => {
          elements.navLinks.forEach((l) => l.classList.remove("active"));
          link.classList.add("active");
          moveNavIndicator(link);

          // Close mobile menu
          const navLinksParent = document.querySelector(".nav-links");
          if (navLinksParent) navLinksParent.classList.remove("active");
          document.body.classList.remove("menu-open");
          if (elements.menuToggle)
            elements.menuToggle.querySelector("i").className = "fas fa-bars";

          if (view === "home") showHome();
          else if (view === "quran") loadReciters();
          else if (view === "tasbih") loadTasbih();
          else if (view === "prayer-times") loadPrayerTimes();
          else loadCategory(cat);
        });
      });
    });

    if (elements.logoLink) {
      elements.logoLink.addEventListener("click", (e) => {
        e.preventDefault();
        triggerAnimation(() => {
          elements.navLinks.forEach((l) => l.classList.remove("active"));
          const homeLink = Array.from(elements.navLinks).find(
            (l) => l.getAttribute("data-view") === "home",
          );
          if (homeLink) {
            homeLink.classList.add("active");
            moveNavIndicator(homeLink);
          }
          showHome();
        });
      });
    }

    window.addEventListener("resize", () => {
      const activeLink = document.querySelector(".nav-links a.active");
      if (activeLink) moveNavIndicator(activeLink);
      resizeCanvas();
    });

    audioPlayer.onended = () => {
      playNextInQueue();
    };
  } catch (err) {
    console.error("Initialization error:", err);
  }
}

function changeFontSize(delta) {
  currentFontSize += delta;
  if (currentFontSize < 0.8) currentFontSize = 0.8;
  if (currentFontSize > 1.5) currentFontSize = 1.5;
  document.documentElement.style.fontSize = `${currentFontSize * 100}%`;
  localStorage.setItem("fontSize", currentFontSize);
}

// === Particles Background ===
let canvas,
  ctx,
  particles = [];
function initParticles() {
  canvas = document.getElementById("particles-canvas");
  if (!canvas) return;
  ctx = canvas.getContext("2d");
  resizeCanvas();
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 25 : 50;
  for (let i = 0; i < count; i++) {
    particles.push(createParticle());
  }
  requestAnimationFrame(animateParticles);
}
function createParticle() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2 + 1,
    speedX: Math.random() * 1 - 0.5,
    speedY: Math.random() * 1 - 0.5,
    opacity: Math.random() * 0.5 + 0.1,
  };
}
function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
function animateParticles() {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const colorBase = isDark ? "rgba(212, 175, 55, " : "rgba(184, 134, 11, ";

  particles.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = colorBase + p.opacity + ")";
    ctx.fill();

    p.x += p.speedX;
    p.y += p.speedY;

    if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
    if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
  });
  requestAnimationFrame(animateParticles);
}

function initNavIndicator() {
  const navLinksList = document.querySelector(".nav-links");
  if (!navLinksList) return;
  const indicator = document.createElement("div");
  indicator.className = "nav-indicator";
  navLinksList.appendChild(indicator);

  setTimeout(() => {
    const activeLink = document.querySelector(".nav-links a.active");
    if (activeLink) moveNavIndicator(activeLink);
  }, 100);
}

function moveNavIndicator(link) {
  const indicator = document.querySelector(".nav-indicator");
  if (!indicator || !link) return;
  indicator.style.width = `${link.offsetWidth}px`;
  indicator.style.left = `${link.offsetLeft}px`;
}

function triggerAnimation(callback, shouldScroll = true) {
  const mainEl = document.querySelector("main.container");
  const topLoader = document.getElementById("top-loader");

  if (!mainEl) {
    callback();
    return;
  }

  if (topLoader) {
    topLoader.style.transition = "width 0.2s ease, opacity 0.2s ease";
    topLoader.style.opacity = "1";
    topLoader.style.width = "30%";
  }

  // Fade out
  mainEl.classList.remove("page-entered");
  mainEl.classList.add("page-transitioning");

  setTimeout(() => {
    if (topLoader) topLoader.style.width = "70%";

    // Switch content
    callback();

    // Scroll to top ONLY if requested (main page change)
    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Fade in
    mainEl.classList.remove("page-transitioning");
    mainEl.classList.add("page-entered");

    if (topLoader) topLoader.style.width = "100%";

    // Cleanup
    setTimeout(() => {
      mainEl.classList.remove("page-entered");
      if (topLoader) {
        topLoader.style.opacity = "0";
        setTimeout(() => {
          topLoader.style.transition = "none";
          topLoader.style.width = "0%";
        }, 300);
      }
    }, 500);
  }, 250); // Matches CSS transition duration
}

function updateHero(title, tagline, icon, badgeText) {
  const heroContent = document.querySelector(".hero-content");
  if (!heroContent) return;
  heroContent.style.opacity = 0;
  heroContent.style.transform = "translateY(-20px)";

  setTimeout(() => {
    const h1 = document.querySelector(".hero-content h1");
    const tag = document.querySelector(".hero-content .tagline");
    const badge = document.querySelector(".hero-stats span");

    if (h1) h1.innerHTML = title;
    if (tag) tag.innerHTML = tagline;
    if (badge) badge.innerHTML = `<i class="fas ${icon}"></i> ${badgeText}`;

    heroContent.style.opacity = 1;
    heroContent.style.transform = "translateY(0)";
  }, 300);
}

function initPlayerUI() {
  const playerBar = document.createElement("div");
  playerBar.className = "audio-player-bar";
  playerBar.id = "sticky-player";
  playerBar.innerHTML = `
        <div class="player-info-wrapper">
            <div class="player-icon-pulse"></div>
            <div class="player-info" id="player-title">جارِ التشغيل...</div>
        </div>
        <div class="player-seek-group">
            <div class="player-times">
                <span class="player-time" id="current-time">0:00</span>
                <span class="player-time separator">/</span>
                <span class="player-time" id="total-time">0:00</span>
            </div>
            <input type="range" id="player-progress" value="0" min="0" step="1">
        </div>
        <div class="player-controls">
            <div class="speed-control">
              <label>السرعة:</label>
              <select id="player-speed">
                <option value="0.75">0.75x</option>
                <option value="1" selected>1x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
              </select>
            </div>
            <button id="player-repeat" title="تكرار السورة"><i class="fas fa-redo"></i></button>
            <button id="toggle-play"><i class="fas fa-pause"></i></button>
            <button class="stop-btn" id="stop-audio"><i class="fas fa-times"></i></button>
        </div>
    `;
  document.body.appendChild(playerBar);

  const progress = document.getElementById("player-progress");
  const currentTimeEl = document.getElementById("current-time");
  const totalTimeEl = document.getElementById("total-time");
  const speedSelect = document.getElementById("player-speed");
  const repeatBtn = document.getElementById("player-repeat");

  audioPlayer.ontimeupdate = () => {
    if (!isNaN(audioPlayer.duration)) {
      progress.max = audioPlayer.duration;
      progress.value = audioPlayer.currentTime;
      const currentStr = formatTime(audioPlayer.currentTime);
      const totalStr = formatTime(audioPlayer.duration);

      currentTimeEl.textContent = currentStr;
      totalTimeEl.textContent = totalStr;

      // Sync timer and progress to card back
      const activeCards = document.querySelectorAll(".surah-card.playing");
      activeCards.forEach((card) => {
        const cardProgress = card.querySelector(".card-progress");
        const timerEl = card.querySelector(".back-timer");

        if (cardProgress && !cardProgress.dataset.dragging) {
          cardProgress.max = audioPlayer.duration;
          cardProgress.value = audioPlayer.currentTime;
        }
        if (timerEl) timerEl.textContent = `${currentStr} / ${totalStr}`;
      });

      if (audioPlayer.currentTime > 0) {
        saveAudioState();
      }
    }
  };

  progress.addEventListener("input", () => {
    audioPlayer.currentTime = progress.value;
    saveAudioState();
  });

  document.getElementById("toggle-play").addEventListener("click", () => {
    if (audioPlayer.paused) {
      audioPlayer.play();
      document.getElementById("toggle-play").innerHTML =
        '<i class="fas fa-pause"></i>';
    } else {
      audioPlayer.pause();
      document.getElementById("toggle-play").innerHTML =
        '<i class="fas fa-play"></i>';
    }
    saveAudioState();
  });

  document.getElementById("stop-audio").addEventListener("click", () => {
    audioPlayer.pause();
    audioPlayer.src = "";
    currentPlayingUrl = "";
    localStorage.removeItem("audioState");
    playerBar.classList.remove("active");
  });

  speedSelect.addEventListener("change", (e) => {
    audioPlayer.playbackRate = parseFloat(e.target.value);
  });

  repeatBtn.addEventListener("click", () => {
    isPlayerRepeat = !isPlayerRepeat;
    repeatBtn.classList.toggle("active", isPlayerRepeat);
  });
}

function playNextInQueue() {
  if (isPlayerRepeat) {
    audioPlayer.currentTime = 0;
    audioPlayer.play();
    return;
  }

  if (
    activeAudioQueue.length > 0 &&
    currentQueueIndex < activeAudioQueue.length - 1
  ) {
    currentQueueIndex++;
    const nextItem = activeAudioQueue[currentQueueIndex];
    playAudio(nextItem.url, nextItem.title);

    // Highlight active surah in UI if visible
    const surahCards = document.querySelectorAll(".surah-card");
    if (surahCards.length > 0) {
      surahCards.forEach(
        (c) => (c.style.borderColor = "rgba(212, 175, 55, 0.1)"),
      );
      if (surahCards[currentQueueIndex]) {
        surahCards[currentQueueIndex].style.borderColor = "var(--primary)";
        surahCards[currentQueueIndex].scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }
}

function saveAudioState() {
  const state = {
    url: currentPlayingUrl,
    title: document.getElementById("player-title").textContent,
    currentTime: audioPlayer.currentTime,
    paused: audioPlayer.paused,
    queueIndex: currentQueueIndex,
    queue: activeAudioQueue,
  };
  if (state.url) {
    localStorage.setItem("audioState", JSON.stringify(state));
  }
}

async function restoreAudioState() {
  const savedState = localStorage.getItem("audioState");
  if (savedState) {
    const state = JSON.parse(savedState);
    if (state.url) {
      currentPlayingUrl = state.url;
      audioPlayer.src = state.url;
      audioPlayer.currentTime = state.currentTime;
      currentQueueIndex = state.queueIndex || 0;
      activeAudioQueue = state.queue || [];

      const bar = document.getElementById("sticky-player");
      document.getElementById("player-title").textContent = state.title;
      bar.classList.add("active");

      audioPlayer.onloadedmetadata = () => {
        const totalTimeEl = document.getElementById("total-time");
        const progress = document.getElementById("player-progress");
        totalTimeEl.textContent = formatTime(audioPlayer.duration);
        progress.max = audioPlayer.duration;
        progress.value = state.currentTime;
      };

      if (!state.paused) {
        try {
          await audioPlayer.play();
          document.getElementById("toggle-play").innerHTML =
            '<i class="fas fa-pause"></i>';
        } catch (e) {
          console.log("Auto-play blocked, ready to play");
          document.getElementById("toggle-play").innerHTML =
            '<i class="fas fa-play"></i>';
        }
      } else {
        document.getElementById("toggle-play").innerHTML =
          '<i class="fas fa-play"></i>';
      }
    }
  }
}

function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

function showHome() {
  localStorage.setItem("lastView", "home");
  elements.title.textContent = "الرئيسية";
  const heroStatsHtml = `
    <div class="stat-chip"><i class="fas fa-calendar-day"></i> نشاط اليوم: <strong>${dailyStats.completed} ذكر</strong></div>
    <div class="stat-chip"><i class="fas fa-star"></i> المفضلة: <strong>${favorites.length}</strong></div>
  `;

  updateHero(
    "أذكار المسلم",
    "صدقة جارية عننا جميعاً",
    "fa-heart",
    "ألا بذكر الله تطمئن القلوب",
    heroStatsHtml,
  );

  elements.grid.className = "welcome-section";
  elements.grid.innerHTML = `
        <div class="welcome-hero">
            <h1>مرحباً بكم في منصة صدقة</h1>
            <p>منصة إسلامية شاملة، صدقة جارية عني وعن جميع المسلمين الأحياء والأموات.</p>
            <div class="cta-group">
                <button class="cta-btn" onclick="triggerAnimation(() => document.querySelector('[data-category=\\'أذكار الصباح\\']').click())">أذكار الصباح</button>
                <button class="cta-btn secondary" onclick="triggerAnimation(() => document.querySelector('[data-view=\\'quran\\']').click())">القرآن الكريم</button>
            </div>
            
            <div class="quick-grid">
              <div class="quick-card" onclick="triggerAnimation(() => document.querySelector('[data-category=\\'أذكار المساء\\']').click())">
                <i class="fas fa-moon"></i>
                <span>أذكار المساء</span>
              </div>
              <div class="quick-card" onclick="triggerAnimation(() => document.querySelector('[data-view=\\'tasbih\\']').click())">
                <i class="fas fa-pray"></i>
                <span>المسبحة الرقمية</span>
              </div>
              <div class="quick-card" onclick="triggerAnimation(() => document.querySelector('[data-category=\\'أذكار بعد الصلاة\\']').click())">
                <i class="fas fa-praying-hands"></i>
                <span>أذكار بعد الصلاة</span>
              </div>
              <div class="quick-card" onclick="triggerAnimation(() => document.querySelector('[data-view=\\'prayer-times\\']').click())">
                <i class="fas fa-clock"></i>
                <span>مواقيت الصلاة</span>
              </div>
            </div>
        </div>
    `;
  updateActiveNav("home");
  window.scrollTo(0, 0);
}

// ==== AZKAR MODULE ====
function loadCategory(rawCat) {
  localStorage.setItem("lastView", "category");
  localStorage.setItem("lastCategory", rawCat);
  updateHero(rawCat, "حصن نفسك بذكر الله", "fa-book-open", "قراءة الأذكار");

  elements.title.textContent = rawCat;
  elements.grid.className = "azkar-container-wrapper";

  // Setup toolbar (Search + View Toggle)
  elements.grid.innerHTML = `
    <div class="section-toolbar">
      <div class="search-wrapper">
        <i class="fas fa-search"></i>
        <input type="text" id="azkar-search" placeholder="ابحث في الأذكار...">
      </div>
      <button class="view-toggle-btn" id="view-toggle" title="تغيير طريقة العرض">
        <i class="fas ${isListView ? "fa-th-large" : "fa-list"}"></i>
      </button>
    </div>
    <div class="azkar-grid ${isListView ? "list-view" : ""}" id="azkar-items-container"></div>
  `;

  const container = document.getElementById("azkar-items-container");
  const targetCategories = categoryMap[rawCat] || [rawCat];
  let items = [];

  targetCategories.forEach((catName) => {
    // If we have local rawData loaded
    if (rawData && rawData.length) {
      const categoryData = rawData.find((item) =>
        item.category.includes(catName),
      );
      if (categoryData && categoryData.array) items.push(...categoryData.array);
    }
  });

  if (rawCat === "أذكار الصباح")
    items = items.filter((i) => !i.text.includes("إذا أمسى"));
  else if (rawCat === "أذكار المساء")
    items = items.filter((i) => !i.text.includes("إذا أصبح"));

  const transformedItems = transformAzkarForContext(items, rawCat);
  const explodedItems = processAzkarItems(transformedItems);

  renderAzkarItems(explodedItems, container);

  // Search logic
  document.getElementById("azkar-search").addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = explodedItems.filter((item) =>
      (item.text || item.content).toLowerCase().includes(term),
    );
    container.innerHTML = "";
    renderAzkarItems(filtered, container);
  });

  // View toggle logic
  document.getElementById("view-toggle").addEventListener("click", (e) => {
    isListView = !isListView;
    container.className = `azkar-grid ${isListView ? "list-view" : ""}`;
    e.currentTarget.querySelector("i").className =
      `fas ${isListView ? "fa-th-large" : "fa-list"}`;
  });

  updateActiveNav(null, rawCat);
  const activeLink = Array.from(elements.navLinks).find(
    (l) => l.getAttribute("data-category") === rawCat,
  );
  if (activeLink) moveNavIndicator(activeLink);
}

function renderAzkarItems(items, container) {
  if (items.length === 0) {
    container.innerHTML =
      '<p style="text-align:center;width:100%;grid-column:1/-1;">لا يوجد نتائج.</p>';
    return;
  }

  items.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "zekr-card animate-in";
    card.style.animationDelay = `${index * 0.03}s`;

    const total = parseInt(item.count) || 1;
    let left = total;
    const textContent = item.text || item.content;

    // Check if favorite
    const isFav = favorites.some((f) => f.text === textContent);

    card.innerHTML = `
            <button class="fav-btn ${isFav ? "active" : ""}" title="حفظ في المفضلة">
              <i class="fas fa-star"></i>
            </button>
            <div class="zekr-content">${textContent}</div>
            <div class="zekr-footer">
                <div class="count-badge">المتبقي: <span class="num">${left}</span></div>
                <div class="required-badge">المطلوب: ${total}</div>
            </div>
        `;

    // Click on card to decrease count
    card.addEventListener("click", (e) => {
      if (e.target.closest(".fav-btn")) return; // Ignore if clicked on fav button
      if (left > 0) {
        left--;
        card.querySelector(".num").textContent = left;
        incrementDailyStats();
        if (left === 0) card.classList.add("finished");
      }
    });

    // Favorite logic
    const favBtn = card.querySelector(".fav-btn");
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isFav) {
        favorites = favorites.filter((f) => f.text !== textContent);
        favBtn.classList.remove("active");
      } else {
        favorites.push({ text: textContent, count: total });
        favBtn.classList.add("active");
      }
      localStorage.setItem("azkarFavorites", JSON.stringify(favorites));
    });

    container.appendChild(card);
  });
}

function incrementDailyStats() {
  dailyStats.completed++;
  localStorage.setItem("dailyStats", JSON.stringify(dailyStats));
}

function transformAzkarForContext(items, context) {
  return items.map((item) => {
    let text = item.text || item.content || "";
    if (context === "أذكار المساء") {
      const eveningMatch =
        text.match(/\[وإذَا\s*أَمْسَى\s*قَالَ:\s*(.*?)\]/) ||
        text.match(/\[وإذا\s*أمسى\s*قال:\s*(.*?)\]/);
      if (eveningMatch && eveningMatch[1] && !eveningMatch[1].includes("...")) {
        text = eveningMatch[1];
      } else {
        text = replaceArabicKeyword(text, "أصبحت", "أَمْسَيْتُ");
        text = replaceArabicKeyword(text, "أصبحنا", "أَمْسَيْنَا");
        text = replaceArabicKeyword(text, "أصبح", "أَمْسَى");
        text = replaceArabicKeyword(text, "هذا اليوم", "هذه الليلة");
        text = replaceArabicKeyword(text, "النشور", "المصير");
      }
      text = text.replace(
        /\[(?:وإذَا|وإذا)\s*(?:أَمْسَى|أمسى)\s*(?:قَالَ|قال):.*?\]/g,
        "",
      );
    } else if (context === "أذكار الصباح") {
      text = text.replace(
        /\[(?:وإذَا|وإذا)\s*(?:أَمْسَى|أمسى)\s*(?:قَالَ|قال):.*?\]/g,
        "",
      );
    }
    // Global manual fixes for common typos in API data (using regex for robustness)
    text = text.replace(/\(\s*وثلاثين\s*\)/g, "(ثلاثاً وثلاثين)");
    
    return { ...item, text: text };
  });
}

function replaceArabicKeyword(source, keyword, replacement) {
  const harakat = "[\\u064B-\\u065F]*";
  const regexPattern = keyword
    .split("")
    .map((char) => char + harakat)
    .join("");
  const regex = new RegExp(regexPattern, "g");
  return source.replace(regex, replacement);
}

function processAzkarItems(items) {
  let exploded = [];
  try {
    items.forEach((item) => {
      let text = item.text || item.content || "";
      if (!text) return;
      const basmalahReg = /بسم الله الرحمن الرحيم/g;
      const basmalahCount = (text.match(basmalahReg) || []).length;

      if (text.includes("سورة") || basmalahCount > 1) {
        if (basmalahCount > 1) {
          const parts = text.split(/(?=بسم الله الرحمن الرحيم)/);
          parts.forEach((p) => {
            const pText = p.trim();
            if (pText) {
              let pCount = item.count;
              if (text.includes("ثلاث") || text.includes("3")) pCount = 3;
              exploded.push({ text: cleanText(pText), count: pCount });
            }
          });
        } else {
          const surahParts = text.split(/(?=سورة)/);
          surahParts.forEach((s) => {
            const sText = s.trim();
            if (sText)
              exploded.push({ text: cleanText(sText), count: item.count });
          });
        }
        return;
      }

      let parts = [text];
      if (text.includes("]")) {
        parts = text.split(/\]\s*[،.,؛]\s*/);
        for (let i = 0; i < parts.length - 1; i++) {
          if (parts[i]) parts[i] += "]";
        }
      } else if (
        text.includes("))") &&
        (text.match(/\)\)/g) || []).length > 1
      ) {
        parts = text.split(/(?<=\)\))\s*[،.,؛\s]*\s*/);
      }

      if (parts.length > 1) {
        parts.forEach((p) => {
          let pText = p.trim();
          if (!pText) return;
          let pCount = item.count;
          if (pText.includes("ثلاثاً") || pText.includes("ثلاث مرات"))
            pCount = 3;
          else if (pText.includes("مرة واحدة") || pText.includes("مرةً واحدة"))
            pCount = 1;
          else if (pText.includes("عشر مرات") || pText.includes("10 مرات"))
            pCount = 10;
          else if (pText.includes("سبع")) pCount = 7;
          else if (pText.includes("أربع")) pCount = 4;

          const cleaned = cleanText(pText);
          if (cleaned) exploded.push({ text: cleaned, count: pCount });
        });
      } else {
        const cleaned = cleanText(text);
        if (cleaned) exploded.push({ text: cleaned, count: item.count });
      }
    });
  } catch (e) {
    console.error("Splitting error:", e);
    return items;
  }
  return exploded.length > 0 ? exploded : items;
}

function cleanText(text) {
  if (!text) return "";
  return text
    .replace(/\[ثلاثاً\]/g, "")
    .replace(/\(ثلاثاً\)/g, "")
    .replace(/ثلاثاً/g, "")
    .replace(/ثلاث مرات/g, "")
    .replace(/\(ثلاثَ مرَّاتٍ\)/g, "")
    .replace(/\[مرة واحدة\]/g, "")
    .replace(/مرة واحدة/g, "")
    .replace(/\[.*?\]/g, "")
    .replace(/^\(\(/, "")
    .replace(/\)\)$/, "")
    .replace(/[،.,؛\s]+$/g, "")
    .replace(/^[،.,؛\s]+/g, "")
    .trim();
}

const initCustomDropdown = (id, onChange) => {
  const dropdown = document.getElementById(id);
  if (!dropdown) return;
  const trigger = dropdown.querySelector(".dropdown-trigger");
  const options = dropdown.querySelectorAll(".option");

  trigger.addEventListener("click", () => {
    dropdown.classList.toggle("open");
  });

  options.forEach((opt) => {
    opt.addEventListener("click", () => {
      const val = opt.getAttribute("data-value");
      const text = opt.textContent;
      trigger.querySelector("span").textContent = text;
      dropdown.classList.remove("open");
      dropdown.setAttribute("data-selected", val);
      onChange(val);
    });
  });

  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) dropdown.classList.remove("open");
  });
};

// ==== TASBIH MODULE ====
let currentTasbihCount = 0;
function loadTasbih() {
  localStorage.setItem("lastView", "tasbih");
  elements.title.textContent = "المسبحة الرقمية";
  updateHero(
    "المسبحة الرقمية",
    "أبقِ لسانك رطباً بذكر الله",
    "fa-ring",
    "التسبيح المستمر",
  );

  const savedCount = localStorage.getItem("tasbihCount") || 0;
  currentTasbihCount = parseInt(savedCount);

  elements.grid.className = "";
  elements.grid.innerHTML = `
    <div class="tasbih-section">
      <div class="tasbih-controls">
        <div class="custom-dropdown" id="dropdown-type">
          <button class="dropdown-trigger"><span>سبحان الله</span> <i class="fas fa-chevron-down"></i></button>
          <div class="dropdown-options">
            <div class="option" data-value="سبحان الله">سبحان الله</div>
            <div class="option" data-value="الحمد لله">الحمد لله</div>
            <div class="option" data-value="لا إله إلا الله">لا إله إلا الله</div>
            <div class="option" data-value="الله أكبر">الله أكبر</div>
            <div class="option" data-value="أستغفر الله">أستغفر الله</div>
            <div class="option" data-value="اللهم صل وسلم على نبينا محمد">الصلاة على النبي</div>
            <div class="option" data-value="مفتوح">تسبيح حر (مفتوح)</div>
          </div>
        </div>

        <div class="custom-dropdown" id="dropdown-goal">
          <button class="dropdown-trigger"><span>الهدف: 33</span> <i class="fas fa-chevron-down"></i></button>
          <div class="dropdown-options">
            <div class="option" data-value="33">الهدف: 33</div>
            <div class="option" data-value="100">الهدف: 100</div>
            <div class="option" data-value="1000">الهدف: 1000</div>
            <div class="option" data-value="0">بدون هدف</div>
          </div>
        </div>
      </div>
      
      <div class="tasbih-goal-info" id="tasbih-goal-info">
        رطب لسانك بذكر الله
      </div>

      <div class="tasbih-physical-wrapper">
        <div class="tasbih-beads-container" id="tasbih-ring">
          <div class="bead-string"></div>
          <div class="beads-wrapper" id="beads-wrapper">
            ${Array.from({ length: 33 })
              .map((_, i) => `<div class="bead" style="--i: ${i}"></div>`)
              .join("")}
          </div>
          <div class="tasbih-display">
            <div class="tasbih-num" id="tasbih-num">${currentTasbihCount}</div>
            <div class="tasbih-label" id="tasbih-label">سبحان الله</div>
          </div>
        </div>
      </div>
      
      <button class="tasbih-reset" id="tasbih-reset">
        <i class="fas fa-undo"></i> تصفير العداد
      </button>
    </div>
  `;

  updateActiveNav("tasbih");

  const ring = document.getElementById("tasbih-ring");
  const numDisplay = document.getElementById("tasbih-num");
  const labelDisplay = document.getElementById("tasbih-label");
  const goalInfo = document.getElementById("tasbih-goal-info");
  const resetBtn = document.getElementById("tasbih-reset");

  function updateGoalText() {
    const goalEl = document.getElementById("dropdown-goal");
    if (!goalEl) return;
    const goalVal = goalEl.getAttribute("data-selected") || "33";
    const goal = parseInt(goalVal);
    if (goal > 0) {
      if (currentTasbihCount >= goal) {
        goalInfo.textContent = `🎉 اكتمل الهدف (${goal})`;
        goalInfo.style.color = "var(--primary)";
        ring.classList.add("tasbih-done-flash");
        setTimeout(() => ring.classList.remove("tasbih-done-flash"), 500);
      } else {
        goalInfo.textContent = `المتبقي: ${goal - currentTasbihCount}`;
        goalInfo.style.color = "var(--text-light)";
      }
    } else {
      goalInfo.textContent = "تسبيح حر";
      goalInfo.style.color = "var(--text-light)";
    }
  }

  initCustomDropdown("dropdown-type", (val) => {
    labelDisplay.textContent = val === "مفتوح" ? "تسبيح" : val;
    currentTasbihCount = 0;
    numDisplay.textContent = currentTasbihCount;
    updateGoalText();
  });

  initCustomDropdown("dropdown-goal", updateGoalText);

  ring.addEventListener("click", () => {
    currentTasbihCount++;
    numDisplay.textContent = currentTasbihCount;
    localStorage.setItem("tasbihCount", currentTasbihCount);
    incrementDailyStats();

    // Rotate beads
    const beadsWrapper = document.getElementById("beads-wrapper");
    if (beadsWrapper) {
      const rotation = (currentTasbihCount % 33) * (360 / 33);
      beadsWrapper.style.transform = `rotate(${-rotation}deg)`;
    }

    // Animation
    ring.classList.remove("tasbih-vibrate");
    void ring.offsetWidth;
    ring.classList.add("tasbih-vibrate");

    // Haptic feedback if supported
    if (navigator.vibrate) navigator.vibrate(10);

    updateGoalText();
  });

  resetBtn.addEventListener("click", () => {
    currentTasbihCount = 0;
    numDisplay.textContent = currentTasbihCount;
    localStorage.setItem("tasbihCount", 0);
    updateGoalText();
  });

  updateGoalText();
}

// ==== PRAYER TIMES MODULE ====
let prayerTimesData = null;
function loadPrayerTimes() {
  localStorage.setItem("lastView", "prayer-times");
  elements.title.textContent = "مواقيت الصلاة";
  updateHero(
    "مواقيت الصلاة",
    "إن الصلاة كانت على المؤمنين كتاباً موقوتاً",
    "fa-mosque",
    "مواقيت الصلاة",
  );
  elements.grid.className = "";

  elements.grid.innerHTML = `
    <div class="prayer-section">
      <div class="prayer-location" id="prayer-location">
        جاري تحديد الموقع... <i class="fas fa-spinner fa-spin"></i>
      </div>
      <div class="hijri-date" id="hijri-date"></div>
      <div class="prayer-countdown-wrapper">
        <div class="prayer-countdown" id="prayer-countdown">
          الصلاة القادمة خلال: <span>--:--:--</span>
        </div>
      </div>
      <div class="prayer-grid" id="prayer-grid">
        <div class="loading-spinner"></div>
      </div>
    </div>
  `;
  updateActiveNav("prayer-times");

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchPrayerTimes(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        // Default to Makkah if geolocation fails or is denied
        fetchPrayerTimes(21.4225, 39.8262, "مكة المكرمة (افتراضي)");
      },
    );
  } else {
    fetchPrayerTimes(21.4225, 39.8262, "مكة المكرمة (افتراضي)");
  }
}

async function fetchPrayerTimes(lat, lng, defaultLocName = null) {
  try {
    let locName = defaultLocName;
    if (!locName) {
      try {
        const geoRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`,
        );
        const geoData = await geoRes.json();
        locName =
          geoData.city ||
          geoData.locality ||
          geoData.principalSubdivision ||
          "موقعك الحالي";
      } catch (e) {
        locName = "موقعك الحالي";
      }
    }

    const date = new Date();
    const ts = Math.floor(date.getTime() / 1000);
    // Method 5 is Egyptian General Authority of Survey (very accurate for Egypt and Arab region)
    const res = await fetch(
      `https://api.aladhan.com/v1/timings/${ts}?latitude=${lat}&longitude=${lng}&method=5`,
    );
    const data = await res.json();
    prayerTimesData = data.data;

    document.getElementById("prayer-location").innerHTML =
      `${locName} <i class="fas fa-map-marker-alt"></i>`;
    document.getElementById("hijri-date").textContent =
      `${prayerTimesData.date.hijri.weekday.ar}، ${prayerTimesData.date.hijri.day} ${prayerTimesData.date.hijri.month.ar} ${prayerTimesData.date.hijri.year} هـ`;

    renderPrayerTimes();
    startPrayerCountdown();
  } catch (e) {
    console.error("Prayer times error", e);
    document.getElementById("prayer-grid").innerHTML =
      '<p style="text-align:center">حدث خطأ في جلب مواقيت الصلاة.</p>';
  }
}

function renderPrayerTimes() {
  const timings = prayerTimesData.timings;
  const prayers = [
    { id: "Fajr", name: "الفجر", icon: "fa-cloud-moon" },
    { id: "Sunrise", name: "الشروق", icon: "fa-sun" },
    { id: "Dhuhr", name: "الظهر", icon: "fa-sun" },
    { id: "Asr", name: "العصر", icon: "fa-cloud-sun" },
    { id: "Maghrib", name: "المغرب", icon: "fa-sunset" }, // FontAwesome sunset/cloud-sun
    { id: "Isha", name: "العشاء", icon: "fa-moon" },
  ];

  const grid = document.getElementById("prayer-grid");
  grid.innerHTML = "";

  const nextPrayerId = getNextPrayer();

  prayers.forEach((p) => {
    const time24 = timings[p.id];
    // Convert 24h to 12h format
    let [h, m] = time24.split(":");
    let ampm = h >= 12 ? "م" : "ص";
    h = h % 12 || 12;
    const time12 = `${h}:${m} ${ampm}`;

    const isNext = p.id === nextPrayerId;

    const card = document.createElement("div");
    card.className = `prayer-card ${isNext ? "next-prayer" : ""}`;
    card.innerHTML = `
      <div class="prayer-name">${p.name}</div>
      <div class="prayer-time">${time12}</div>
      ${isNext ? '<span class="prayer-next-label">الصلاة القادمة</span>' : ""}
    `;
    grid.appendChild(card);
  });
}

function getNextPrayer() {
  if (!prayerTimesData) return null;
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const prayers = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  for (let p of prayers) {
    const [h, m] = prayerTimesData.timings[p].split(":");
    const pMinutes = parseInt(h) * 60 + parseInt(m);
    if (pMinutes > currentMinutes) return p;
  }
  return "Fajr"; // Tomorrow's Fajr
}

let countdownInterval;
function startPrayerCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);
  const el = document.getElementById("prayer-countdown").querySelector("span");

  countdownInterval = setInterval(() => {
    const nextP = getNextPrayer();
    if (!nextP || !prayerTimesData) return;

    const now = new Date();
    let [h, m] = prayerTimesData.timings[nextP].split(":");
    let target = new Date();
    target.setHours(h, m, 0);

    if (target < now) {
      // It's tomorrow's prayer
      target.setDate(target.getDate() + 1);
    }

    const diff = target - now;
    if (diff <= 0) {
      renderPrayerTimes(); // Re-render to highlight next prayer
      return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    el.textContent = `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, 1000);
}

// ==== QURAN MODULE (Audio & Text) ====
function loadReciters() {
  localStorage.setItem("lastView", "quran");
  localStorage.removeItem("lastReciterId");
  localStorage.removeItem("lastMoshafId");
  elements.title.textContent = "القرآن الكريم";
  updateHero(
    "القرآن الكريم",
    "استمع واقرأ كلام الله عز وجل",
    "fa-quran",
    "شفاء لما في الصدور",
  );

  // Tabs for Audio vs Text
  elements.grid.className = "quran-container-wrapper";
  elements.grid.innerHTML = `
    <div class="section-toolbar" style="justify-content: center; gap: 20px;">
      <button id="tab-audio" class="cta-btn" onclick="triggerAnimation(() => renderRecitersGrid(), false)">استماع (صوتيات)</button>
      <button id="tab-text" class="cta-btn secondary" onclick="triggerAnimation(() => loadQuranText(), false)">قراءة (مصحف)</button>
    </div>
    <div class="search-wrapper" id="quran-search-wrapper">
        <i class="fas fa-search"></i>
        <input type="text" id="reciter-search" placeholder="ابحث عن قارئ...">
    </div>
    <div class="quran-grid" id="quran-content-area"></div>
  `;
  updateActiveNav("quran");
  renderRecitersGrid();

  document.getElementById("reciter-search").addEventListener("input", (e) => {
    renderRecitersGrid(e.target.value.toLowerCase());
  });
}

function renderRecitersGrid(filterTerm = "") {
  const container = document.getElementById("quran-content-area");
  if (!container) return;

  // Update Tab Styling
  const tabAudio = document.getElementById("tab-audio");
  const tabText = document.getElementById("tab-text");
  const searchWrapper = document.getElementById("quran-search-wrapper");
  if (tabAudio && tabText) {
    tabAudio.className = "cta-btn";
    tabText.className = "cta-btn secondary";
  }
  if (searchWrapper) searchWrapper.style.display = "flex";

  container.className = "quran-grid";
  container.innerHTML = "";

  const seenNames = new Set();
  const cleanForSearch = (txt) => txt.replace(/[\u064B-\u065F]/g, "").trim();

  const filtered = recitersData.filter((r) => {
    const rNameClean = cleanForSearch(r.name);
    if (filterTerm && !rNameClean.includes(filterTerm)) return false;

    if (!filterTerm) {
      const matchedKey = FAMOUS_KEYWORDS.find((key) => {
        const keyParts = cleanForSearch(key).split(/\s+/);
        return keyParts.every((part) => rNameClean.includes(part));
      });
      if (matchedKey && !seenNames.has(matchedKey)) {
        if (matchedKey.includes("الحذيفي") && !rNameClean.includes("علي"))
          return false;
        seenNames.add(matchedKey);
        return true;
      }
      return false;
    }
    return true; // If filtering, show all matches
  });

  filtered.forEach((reciter, index) => {
    let selectedMoshaf = reciter.moshaf[0];
    if (reciter.name.includes("المنشاوي")) {
      const pureVersion = reciter.moshaf.find(
        (m) => m.name.includes("مرتل") || m.name.includes("مجود"),
      );
      if (pureVersion) selectedMoshaf = pureVersion;
    } else if (reciter.name.includes("مشاري")) {
      const hafs = reciter.moshaf.find((m) => m.name.includes("حفص"));
      if (hafs) selectedMoshaf = hafs;
    } else {
      const murattal = reciter.moshaf.find((m) => m.name.includes("مرتل"));
      if (murattal) selectedMoshaf = murattal;
    }

    const card = document.createElement("div");
    card.className = "radio-card";
    card.style.animationDelay = `${(index % 15) * 0.05}s`;
    card.style.opacity = "0";
    card.style.animation = "cardEntrance 0.5s forwards";
    card.innerHTML = `
            <i class="fas fa-headphones"></i>
            <h3>${reciter.name}</h3>
            <p>${selectedMoshaf.name}</p>
        `;
    card.addEventListener("click", () =>
      triggerAnimation(() => loadAudioSurahs(reciter, selectedMoshaf), false),
    );
    container.appendChild(card);
  });
}

function loadAudioSurahs(reciter, moshaf) {
  // Save state for session restore
  localStorage.setItem("lastView", "audio-surahs");
  localStorage.setItem("lastReciterId", reciter.id);
  localStorage.setItem("lastMoshafId", moshaf.id);

  elements.grid.className = "quran-container-wrapper";
  elements.title.textContent = `استماع بصوت ${reciter.name}`;
  elements.grid.innerHTML = `
        <button class="back-btn" onclick="triggerAnimation(() => loadReciters())"><i class="fas fa-arrow-right"></i> العودة للقراء</button>
        <div class="search-wrapper" style="margin-top: 15px;">
            <i class="fas fa-search"></i>
            <input type="text" id="surah-search" placeholder="ابحث عن سورة...">
        </div>
        <div class="surah-grid" id="surahs-container"></div>
    `;

  const grid = document.getElementById("surahs-container");
  const surahList = moshaf.surah_list.split(",");

  activeAudioQueue = surahList.map((id) => {
    const num = parseInt(id);
    const sName = SURAH_NAMES[num - 1];
    return {
      url: `${moshaf.server}${id.padStart(3, "0")}.mp3`,
      title: `${reciter.name} - ${sName}`,
      surahName: sName,
      num: num,
    };
  });

  const renderSurahs = (term = "") => {
    grid.innerHTML = "";
    activeAudioQueue.forEach((item, index) => {
      if (term && !item.surahName.includes(term)) return;

      const card = document.createElement("div");
      card.className = "surah-card";

      const isCurrent = currentPlayingUrl === item.url;
      if (isCurrent) card.classList.add("playing");

      card.innerHTML = `
        <div class="surah-card-inner">
          <div class="surah-card-front">
            <div class="surah-name">${item.surahName}</div>
            <i class="fas ${isCurrent && !audioPlayer.paused ? "fa-pause-circle" : "fa-play-circle"} card-play-icon"></i>
          </div>
          <div class="surah-card-back" onclick="event.stopPropagation()">
            <div class="back-controls">
              <button class="card-stop-btn" title="إيقاف"><i class="fas fa-times"></i></button>
              <button class="card-toggle-play"><i class="fas ${isCurrent && !audioPlayer.paused ? "fa-pause" : "fa-play"}"></i></button>
            </div>
            <input type="range" class="card-progress" value="${isCurrent ? audioPlayer.currentTime : 0}" min="0" max="${isCurrent ? audioPlayer.duration : 3600}" step="1">
            <div class="back-timer">${isCurrent ? formatTime(audioPlayer.currentTime) + " / " + formatTime(audioPlayer.duration) : "0:00 / 0:00"}</div>
          </div>
        </div>
      `;

      const playBtn = card.querySelector(".card-toggle-play");
      const stopBtn = card.querySelector(".card-stop-btn");
      const cardProgress = card.querySelector(".card-progress");

      stopBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        stopAudioPlayback();
      });

      playBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isNowCurrent = currentPlayingUrl === item.url;
        if (isNowCurrent) {
          if (audioPlayer.paused) audioPlayer.play();
          else audioPlayer.pause();
          updateCardPlayIcons();
        } else {
          startPlayingSurah(index, card, item);
        }
      });

      cardProgress.addEventListener(
        "mousedown",
        () => (cardProgress.dataset.dragging = "true"),
      );
      cardProgress.addEventListener(
        "touchstart",
        () => (cardProgress.dataset.dragging = "true"),
      );
      cardProgress.addEventListener(
        "mouseup",
        () => delete cardProgress.dataset.dragging,
      );
      cardProgress.addEventListener(
        "touchend",
        () => delete cardProgress.dataset.dragging,
      );

      cardProgress.addEventListener("input", (e) => {
        e.stopPropagation();
        const seekTime = parseFloat(e.target.value);
        const timerEl = card.querySelector(".back-timer");
        // Check dynamically whether THIS surah is currently loaded
        const isNowCurrent = currentPlayingUrl === item.url;
        // Immediate timer feedback
        if (timerEl)
          timerEl.textContent = `${formatTime(seekTime)} / ${isNowCurrent ? formatTime(audioPlayer.duration) : "..."}`;
        if (isNowCurrent) {
          // Seek directly in the already-loaded audio
          audioPlayer.currentTime = seekTime;
        } else {
          // Start this surah then jump to chosen time once loaded
          startPlayingSurah(index, card, item);
          audioPlayer.addEventListener("loadedmetadata", () => {
            audioPlayer.currentTime = Math.min(seekTime, audioPlayer.duration);
            cardProgress.max = audioPlayer.duration;
            if (timerEl)
              timerEl.textContent = `${formatTime(seekTime)} / ${formatTime(audioPlayer.duration)}`;
          }, { once: true });
        }
      });

      card.addEventListener("click", () => {
        const isNowCurrent = currentPlayingUrl === item.url;
        if (isNowCurrent) {
          // If already playing and clicked, just toggle pause
          if (audioPlayer.paused) audioPlayer.play();
          else audioPlayer.pause();
          updateCardPlayIcons();
        } else {
          startPlayingSurah(index, card, item);
        }
      });
      grid.appendChild(card);
    });
  };

  const stopAudioPlayback = () => {
    audioPlayer.pause();
    audioPlayer.src = "";
    currentPlayingUrl = "";
    localStorage.removeItem("audioState");
    document
      .querySelectorAll(".surah-card")
      .forEach((c) => c.classList.remove("playing"));
    updateCardPlayIcons();

    // Reset Hero
    updateHero(
      "القرآن الكريم",
      "استمع واقرأ كلام الله عز وجل",
      "fa-quran",
      "شفاء لما في الصدور",
    );
  };

  const startPlayingSurah = (index, card, item) => {
    currentQueueIndex = index;
    document
      .querySelectorAll(".surah-card")
      .forEach((c) => c.classList.remove("playing"));
    card.classList.add("playing");

    const playingStatsHtml = `<div class="stat-chip"><i class="fas fa-list-ol"></i> <strong>سورة رقم ${item.num}</strong></div>`;
    updateHero(
      item.surahName,
      item.title.split(" - ")[0],
      "fa-play-circle",
      "يتم التشغيل الآن",
      playingStatsHtml,
    );

    playAudio(item.url, item.title);
    updateCardPlayIcons();
  };

  const updateCardPlayIcons = () => {
    const cards = document.querySelectorAll(".surah-card");
    cards.forEach((c) => {
      const isCurrent = c.classList.contains("playing");
      const playBtn = c.querySelector(".card-toggle-play i");
      const frontIcon = c.querySelector(".card-play-icon");
      if (isCurrent) {
        const iconClass = audioPlayer.paused ? "fa-play" : "fa-pause";
        if (playBtn) playBtn.className = `fas ${iconClass}`;
        if (frontIcon)
          frontIcon.className = `fas ${iconClass}-circle card-play-icon`;
      } else {
        if (playBtn) playBtn.className = `fas fa-play`;
        if (frontIcon)
          frontIcon.className = `fas fa-play-circle card-play-icon`;
      }
    });

    // Also sync footer button if it exists (hidden but logic still there)
    const footerPlayBtn = document.getElementById("toggle-play");
    if (footerPlayBtn) {
      footerPlayBtn.innerHTML = `<i class="fas ${audioPlayer.paused ? "fa-play" : "fa-pause"}"></i>`;
    }
  };

  // Add event listeners to audioPlayer to sync icons
  audioPlayer.onplay = updateCardPlayIcons;
  audioPlayer.onpause = updateCardPlayIcons;

  renderSurahs();

  document.getElementById("surah-search").addEventListener("input", (e) => {
    renderSurahs(e.target.value);
  });
}

function playAudio(url, title) {
  if (currentPlayingUrl === url && !audioPlayer.paused) {
    audioPlayer.pause();
    return;
  }
  audioPlayer.src = url;
  audioPlayer.play();
  currentPlayingUrl = url;

  const bar = document.getElementById("sticky-player");
  document.getElementById("player-title").textContent = title;
  bar.classList.add("active");
  document.getElementById("toggle-play").innerHTML =
    '<i class="fas fa-pause"></i>';
  saveAudioState();
}

// ==== QURAN TEXT READER ====
let currentSurahText = 1;
async function loadQuranText(surahNum = 1) {
  currentSurahText = surahNum;
  const surahName = SURAH_NAMES[surahNum - 1];
  elements.title.textContent = `المصحف الشريف - سورة ${surahName}`;
  // Hero will be updated once data arrives with stats
  updateHero(
    `سورة ${surahName}`,
    "جاري تحميل بيانات السورة...",
    "fa-quran",
    "المصحف الشريف",
  );

  const containerCheck = document.getElementById("quran-content-area");
  if (!containerCheck) {
    // If we're loading directly, we need to setup the quran structure first
    elements.grid.className = "quran-container-wrapper";
    elements.grid.innerHTML = `
      <div class="section-toolbar" style="justify-content: center; gap: 20px;">
        <button id="tab-audio" class="cta-btn secondary" onclick="triggerAnimation(() => renderRecitersGrid(), false)">استماع (صوتيات)</button>
        <button id="tab-text" class="cta-btn" onclick="triggerAnimation(() => loadQuranText(), false)">قراءة (مصحف)</button>
      </div>
      <div class="quran-grid" id="quran-content-area"></div>
    `;
  }
  const container = document.getElementById("quran-content-area");

  // Update Tab Styling
  const tabAudio = document.getElementById("tab-audio");
  const tabText = document.getElementById("tab-text");
  const searchWrapper = document.getElementById("quran-search-wrapper");
  if (tabAudio && tabText) {
    tabAudio.className = "cta-btn secondary";
    tabText.className = "cta-btn";
  }
  if (searchWrapper) searchWrapper.style.display = "none";

  container.className = "quran-reader-section";
  container.innerHTML = `
    <div class="quran-reader-controls">
      <div class="custom-dropdown" id="dropdown-surah">
        <button class="dropdown-trigger"><span>${surahNum}. سورة ${surahName}</span> <i class="fas fa-chevron-down"></i></button>
        <div class="dropdown-options">
          ${SURAH_NAMES.map((name, i) => `<div class="option" data-value="${i + 1}">${i + 1}. سورة ${name}</div>`).join("")}
        </div>
      </div>
      <div class="custom-dropdown" id="dropdown-ayah-reciter">
        <button class="dropdown-trigger"><span>اختر القارئ</span> <i class="fas fa-chevron-down"></i></button>
        <div class="dropdown-options">
          <div class="option" data-value="none">بدون صوت (إيقاف)</div>
          ${ayahRecitersData.length > 0 ? 
            (() => {
              const seenNames = new Set();
              return ayahRecitersData
                .filter(r => {
                  const excludedKeywords = ["بصفر", "الرفاعي", "الأخضر", "جبريل", "شهريار", "سويد", "السويدي", "عبد الباسط", "المجود", "شريم", "سديس"];
                  const excludedIds = ["ar.basfar", "ar.hanirifai", "ar.ibrahimalakhdar", "ar.muhammadjibreel", "ar.parhizgar", "ar.aymanswed", "ar.abdulsamad", "ar.husarymujawwad", "ar.shuraym", "ar.sudais"];
                  
                  if (excludedKeywords.some(key => r.name.includes(key))) return false;
                  if (excludedIds.includes(r.identifier)) return false;
                  
                  if (seenNames.has(r.name)) return false;
                  seenNames.add(r.name);
                  return true;
                })
                .map(r => `<div class="option" data-value="${r.identifier}">${r.name}</div>`).join("");
            })() :
            `<div class="option" data-value="ar.minshawi">المنشاوي (مرتل)</div>
             <div class="option" data-value="ar.alafasy">مشاري العفاسي</div>`
          }
        </div>
      </div>
      <button class="cta-btn secondary" id="stop-ayah-audio" style="display:none; padding: 10px 20px;"><i class="fas fa-stop"></i> إيقاف القراءة</button>
    </div>
    <div class="quran-reader-box" id="quran-text-box">
      <div class="loading-spinner"></div>
    </div>
    <div class="quran-nav-btns">
      <button class="quran-nav-btn" id="next-surah" ${surahNum >= 114 ? "disabled" : ""}><i class="fas fa-chevron-right"></i> السورة التالية</button>
      <button class="quran-nav-btn" id="prev-surah" ${surahNum <= 1 ? "disabled" : ""}>السورة السابقة <i class="fas fa-chevron-left"></i></button>
    </div>
  `;

  initCustomDropdown("dropdown-surah", (val) => {
    loadQuranText(parseInt(val));
  });

  initCustomDropdown("dropdown-ayah-reciter", (val) => {
    localStorage.setItem("selectedAyahReciter", val);
  });
  
  // Restore selection
  const lastAyahReciter = localStorage.getItem("selectedAyahReciter") || "ar.minshawi";
  const recTrigger = document.querySelector("#dropdown-ayah-reciter .dropdown-trigger span");
  const recOpt = document.querySelector(`#dropdown-ayah-reciter .option[data-value="${lastAyahReciter}"]`);
  if (recTrigger && recOpt) {
    recTrigger.textContent = recOpt.textContent;
    document.getElementById("dropdown-ayah-reciter").setAttribute("data-selected", lastAyahReciter);
  } else {
    document.getElementById("dropdown-ayah-reciter").setAttribute("data-selected", "ar.minshawi");
  }

  document.getElementById("next-surah").addEventListener("click", () => {
    if (currentSurahText < 114) loadQuranText(currentSurahText + 1);
  });
  document.getElementById("prev-surah").addEventListener("click", () => {
    if (currentSurahText > 1) loadQuranText(currentSurahText - 1);
  });

  localStorage.setItem("lastView", "quran-text");
  localStorage.setItem("lastSurahNum", surahNum);
  updateActiveNav("quran");

  try {
    const res = await fetch(`${API_QURAN_TEXT}/${surahNum}`);
    const data = await res.json();
    const surah = data.data;
    currentSurahData = surah; // Set global current surah
    const lastBookmark = localStorage.getItem(`bookmark_surah_${surahNum}`);

    // Move stats to Hero
    const quranStatsHtml = `
      <div class="stat-chip"><i class="fas fa-list-ol"></i> <strong>${surah.numberOfAyahs} آية</strong></div>
      <div class="stat-chip"><i class="fas fa-map-marker-alt"></i> <strong>${surah.revelationType === "Meccan" ? "مكية" : "مدنية"}</strong></div>
    `;
    updateHero(
      surah.name,
      surah.englishNameTranslation,
      "fa-book-open",
      `سورة رقم ${surah.number}`,
      quranStatsHtml,
    );

    const box = document.getElementById("quran-text-box");
    let html = "";

    // Basmalah header removed as per user request

    let textHtml = "";
    surah.ayahs.forEach((ayah) => {
      let text = ayah.text;

      // Wrap Basmalah in yellow color instead of removing it
      if (surahNum !== 9 && ayah.numberInSurah === 1) {
        if (surahNum === 1) {
          text = `<span class="ayah-bismillah">${text}</span>`;
        } else {
          const targetWord = "الرَّحِيمِ";
          const bismillahEndIndex = text.indexOf(targetWord);
          if (bismillahEndIndex !== -1 && bismillahEndIndex < 65) {
            const bismillah = text.substring(
              0,
              bismillahEndIndex + targetWord.length,
            );
            const rest = text.substring(bismillahEndIndex + targetWord.length);
            text = `<span class="ayah-bismillah">${bismillah}</span>${rest}`;
          }
        }
      }

      const isBookmarked = lastBookmark == ayah.numberInSurah;
      textHtml += `
        <span class="quran-ayah-wrapper ${isBookmarked ? "bookmarked" : ""}" data-ayah="${ayah.numberInSurah}">
          <span class="quran-ayah">${text}</span>
          <span class="quran-ayah-num">${ayah.numberInSurah}</span>
        </span> `;
    });

    html += `<div class="quran-content-display">${textHtml}</div>`;
    box.innerHTML = html;

    const stopBtn = document.getElementById("stop-ayah-audio");

    const playAyah = (idx) => {
      const wrappers = box.querySelectorAll(".quran-ayah-wrapper");
      if (idx >= wrappers.length || idx < 0) {
        isQuranContinuousPlay = false;
        if (stopBtn) stopBtn.style.display = "none";
        return;
      }

      currentAyahIdx = idx;
      const wrapper = wrappers[idx];
      const ayahNum = wrapper.getAttribute("data-ayah");
      const ayahObj = currentSurahData.ayahs[idx];
      const reciter =
        document
          .getElementById("dropdown-ayah-reciter")
          .getAttribute("data-selected") || "ar.minshawi";

      if (reciter === "none") return;

      if (stopBtn) stopBtn.style.display = "block";

      wrappers.forEach((w) => w.classList.remove("playing-ayah"));
      wrapper.classList.add("playing-ayah");
      wrapper.scrollIntoView({ behavior: "smooth", block: "center" });

      const audioUrl = `https://cdn.islamic.network/quran/audio/128/${reciter}/${ayahObj.number}.mp3`;
      audioPlayer.src = audioUrl;
      audioPlayer.play();

      updateHero(
        currentSurahData.name,
        `الآية رقم ${ayahNum}`,
        "fa-volume-up",
        "جاري التلاوة المتواصلة...",
      );
    };

    // Global reference for the listener
    window.playCurrentAyah = playAyah;

    // Global listener for continuous play (handled once)
    if (!audioPlayer.dataset.ayahListener) {
      audioPlayer.addEventListener("ended", () => {
        if (isQuranContinuousPlay && currentAyahIdx !== -1) {
          if (typeof window.playCurrentAyah === "function") {
            window.playCurrentAyah(currentAyahIdx + 1);
          }
        }
      });
      audioPlayer.dataset.ayahListener = "true";
    }

    if (stopBtn) {
      stopBtn.onclick = () => {
        isQuranContinuousPlay = false;
        audioPlayer.pause();
        box.querySelectorAll(".quran-ayah-wrapper").forEach(w => w.classList.remove("playing-ayah"));
        stopBtn.style.display = "none";
        updateHero(currentSurahData.name, currentSurahData.englishNameTranslation, "fa-book-open", "تم إيقاف القراءة");
      };
    }

    // Add click listeners for playing ayah audio
    box.querySelectorAll(".quran-ayah-wrapper").forEach((wrapper, idx) => {
      wrapper.addEventListener("click", () => {
        isQuranContinuousPlay = true;
        playAyah(idx);
      });

      wrapper.addEventListener("dblclick", () => {
        const ayahNum = wrapper.getAttribute("data-ayah");
        const alreadyBookmarked = wrapper.classList.contains("bookmarked");
        box.querySelectorAll(".quran-ayah-wrapper").forEach((w) => w.classList.remove("bookmarked"));
        if (!alreadyBookmarked) {
          wrapper.classList.add("bookmarked");
          localStorage.setItem(`bookmark_surah_${surahNum}`, ayahNum);
        } else {
          localStorage.removeItem(`bookmark_surah_${surahNum}`);
        }
      });
    });

    if (lastBookmark) {
      const bookmarkedEl = box.querySelector(`[data-ayah="${lastBookmark}"]`);
      if (bookmarkedEl)
        bookmarkedEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  } catch (e) {
    document.getElementById("quran-text-box").innerHTML =
      '<p style="text-align:center">حدث خطأ أثناء تحميل السورة.</p>';
  }
}

// Notification logic removed

function updateActiveNav(view, cat) {
  elements.navLinks.forEach((link) => {
    link.classList.remove("active");
    if (view && link.getAttribute("data-view") === view)
      link.classList.add("active");
    else if (cat && link.getAttribute("data-category") === cat)
      link.classList.add("active");
  });

  // Move indicator to the new active link
  const activeLink = document.querySelector(".nav-links a.active");
  if (activeLink) moveNavIndicator(activeLink);
}

function updateThemeIcon(theme) {
  if (elements.themeToggle) {
    elements.themeToggle.querySelector("i").className =
      theme === "light" ? "fas fa-moon" : "fas fa-sun";
  }
}

document.addEventListener("DOMContentLoaded", init);

// Register Service Worker for Offline Support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => console.log("Service Worker registered"))
      .catch((err) => console.log("Service Worker registration failed", err));
  });
}

window.loadReciters = loadReciters;
window.renderRecitersGrid = renderRecitersGrid;
window.loadQuranText = loadQuranText;
