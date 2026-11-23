/**
 * ==========================================================================
 * PORTOFOLIO ELEGAN & LENGKAP - SATRIA PRATAMA
 * Logika Interaktif, Multi-Tema & Audio
 * (Vanilla JavaScript ES6+ Murni)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. MANAJEMEN TEMA (EFEK SUARA TOMBOL DINONAKTIFKAN / TOTAL SILENT)
  // --------------------------------------------------------------------------
  const rootHtml = document.documentElement;
  localStorage.setItem('satria_sound', 'false');

  // Generator Efek Suara (No-op / Silent Mode agar tombol tidak bersuara)
  const playSound = {
    click: () => {},
    success: () => {},
    laser: () => {},
    explosion: () => {},
    powerup: () => {},
    dimension3d: () => {},
    warp: () => {}
  };
  window.playSound = playSound;

  // Tema Warna Switcher (Mode Gelap / Terang)
  const btnToggleTheme = document.getElementById('btnToggleTheme');
  const themeToggleIcon = document.getElementById('themeToggleIcon');
  const rawSavedTheme = localStorage.getItem('satria_theme');
  const savedTheme = ['cyan', 'light'].includes(rawSavedTheme) ? rawSavedTheme : 'cyan';
  setTheme(savedTheme);

  function setTheme(themeName) {
    const validTheme = ['cyan', 'light'].includes(themeName) ? themeName : 'cyan';
    const isLight = validTheme === 'light';
    rootHtml.setAttribute('data-theme', validTheme);
    localStorage.setItem('satria_theme', validTheme);

    if (themeToggleIcon) {
      themeToggleIcon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    }
    if (btnToggleTheme) {
      const label = isLight ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang';
      btnToggleTheme.setAttribute('aria-label', label);
      btnToggleTheme.setAttribute('title', label);
    }

    if (window.updateParticleColors) window.updateParticleColors(validTheme);
  }

  function toggleThemeMode() {
    const current = rootHtml.getAttribute('data-theme') || 'cyan';
    const next = current === 'light' ? 'cyan' : 'light';
    setTheme(next);
    playSound.success();
    showToast(next === 'light' ? 'Mode Terang diaktifkan.' : 'Mode Gelap diaktifkan.', 'info');
  }

  if (btnToggleTheme) {
    btnToggleTheme.addEventListener('click', toggleThemeMode);
  }

  // --------------------------------------------------------------------------
  // 2. SISTEM KANVAS PARTIKEL 2D RESPONSIF & RINGAN (Clean Performance Canvas)
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('particleCanvas');
  let currentParticleMode = localStorage.getItem('satria_particle_mode') || 'constellation';
  if (['cybercore', 'galaxy', 'matrix', 'none', 'constellation', 'starfield'].includes(currentParticleMode)) {
    if (['cybercore', 'galaxy'].includes(currentParticleMode)) {
      currentParticleMode = 'constellation';
      localStorage.setItem('satria_particle_mode', 'constellation');
    }
  } else {
    currentParticleMode = 'constellation';
  }

  // Helper Warna Tema untuk Kanvas (Hex dan HSL)
  function getThemeColors() {
    const currentTheme = rootHtml.getAttribute('data-theme') || 'cyan';
    switch (currentTheme) {
      case 'light': return ['#0284c7', '#2563eb', '#7c3aed'];
      default: return ['#00f2fe', '#4facfe', '#9d4edd'];
    }
  }

  // 2D Canvas State
  let ctx2D = null;
  let particles2DArray = [];
  let animFrame2DId = null;
  let matrixDrops = [];
  const matrixChars = '01SATRIA01DEV<>/#*&{}[]!@';
  const matrixFontSize = 14;
  let stars2DArray = [];
  let isHeroSectionInView = true;
  const heroSectionEl = document.getElementById('hero');

  // --------------------------------------------------------------------------
  // LOGIKA 2D CANVAS (Constellation, Matrix, Starfield)
  // --------------------------------------------------------------------------
  function init2DMode(mode) {
    if (animFrame2DId) {
      cancelAnimationFrame(animFrame2DId);
      animFrame2DId = null;
    }
    if (!canvas) return;
    ctx2D = canvas.getContext('2d');
    if (!ctx2D) return;

    function resize2D() {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
      } else {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    }
    resize2D();

    particles2DArray = [];
    matrixDrops = [];
    stars2DArray = [];

    if (mode === 'constellation') {
      const count = Math.min(Math.max(Math.floor((canvas.width * canvas.height) / 14000), 25), 70);
      for (let i = 0; i < count; i++) {
        particles2DArray.push(new ConstellationParticle2D());
      }
    } else if (mode === 'matrix') {
      const cols = Math.floor(canvas.width / matrixFontSize);
      for (let i = 0; i < cols; i++) matrixDrops[i] = Math.random() * -100;
    } else if (mode === 'starfield') {
      const num = Math.min(Math.floor((canvas.width * canvas.height) / 7000), 120);
      for (let i = 0; i < num; i++) {
        stars2DArray.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.8 + 0.5,
          speed: Math.random() * 0.6 + 0.2,
          opacity: Math.random() * 0.7 + 0.3
        });
      }
    }

    if (mode !== 'none') {
      animate2D(mode);
    } else {
      ctx2D.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  class ConstellationParticle2D {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = (Math.random() - 0.5) * 0.7;
      this.speedY = (Math.random() - 0.5) * 0.7;
      const colors = getThemeColors();
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.opacity = Math.random() * 0.6 + 0.2;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
      if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;
    }
    draw() {
      ctx2D.beginPath();
      ctx2D.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx2D.fillStyle = this.color;
      ctx2D.globalAlpha = this.opacity;
      ctx2D.fill();
      ctx2D.globalAlpha = 1;
    }
  }

  function animate2D(mode) {
    if (!ctx2D || !isHeroSectionInView || mode === 'none') return;
    ctx2D.clearRect(0, 0, canvas.width, canvas.height);

    if (mode === 'constellation') {
      particles2DArray.forEach(p => { p.update(); p.draw(); });
      const strokeColor = getThemeColors()[0];
      for (let a = 0; a < particles2DArray.length; a++) {
        for (let b = a + 1; b < particles2DArray.length; b++) {
          const dx = particles2DArray[a].x - particles2DArray[b].x;
          const dy = particles2DArray[a].y - particles2DArray[b].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110) {
            ctx2D.strokeStyle = strokeColor;
            ctx2D.globalAlpha = (1 - (dist / 110)) * 0.18;
            ctx2D.lineWidth = 0.8;
            ctx2D.beginPath();
            ctx2D.moveTo(particles2DArray[a].x, particles2DArray[a].y);
            ctx2D.lineTo(particles2DArray[b].x, particles2DArray[b].y);
            ctx2D.stroke();
            ctx2D.globalAlpha = 1;
          }
        }
      }
    } else if (mode === 'matrix') {
      ctx2D.fillStyle = rootHtml.getAttribute('data-theme') === 'light'
        ? 'rgba(255, 255, 255, 0.16)'
        : 'rgba(8, 9, 14, 0.12)';
      ctx2D.fillRect(0, 0, canvas.width, canvas.height);
      ctx2D.fillStyle = getThemeColors()[0];
      ctx2D.font = `${matrixFontSize}px monospace`;
      for (let i = 0; i < matrixDrops.length; i++) {
        const text = matrixChars.charAt(Math.floor(Math.random() * matrixChars.length));
        ctx2D.fillText(text, i * matrixFontSize, matrixDrops[i] * matrixFontSize);
        if (matrixDrops[i] * matrixFontSize > canvas.height && Math.random() > 0.975) matrixDrops[i] = 0;
        matrixDrops[i]++;
      }
    } else if (mode === 'starfield') {
      const colors = getThemeColors();
      stars2DArray.forEach(star => {
        star.y += star.speed;
        if (star.y > canvas.height) {
          star.y = 0;
          star.x = Math.random() * canvas.width;
        }
        ctx2D.beginPath();
        ctx2D.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx2D.fillStyle = colors[0];
        ctx2D.globalAlpha = star.opacity;
        ctx2D.fill();
        ctx2D.globalAlpha = 1;
      });
    }

    animFrame2DId = requestAnimationFrame(() => animate2D(mode));
  }

  // --------------------------------------------------------------------------
  // KONTROL MODE KANVAS
  // --------------------------------------------------------------------------
  function setParticleMode(mode) {
    currentParticleMode = mode;
    localStorage.setItem('satria_particle_mode', mode);
    init2DMode(mode);
  }

  // Alias kompatibilitas
  function set3DMode(mode) {
    if (['cybercore', 'galaxy'].includes(mode)) mode = 'constellation';
    setParticleMode(mode);
  }

  function initParticles() {
    setParticleMode(currentParticleMode);
  }

  // Sinkronisasi Warna Tema Realtime ke Kanvas
  window.updateParticleColors = (themeName) => {
    if (currentParticleMode !== 'none') {
      init2DMode(currentParticleMode);
    }
  };

  // Resize Handler
  window.addEventListener('resize', () => {
    if (currentParticleMode !== 'none') {
      init2DMode(currentParticleMode);
    }
  });

  // Observer Performa (Hentikan Render saat Hero Keluar Layar)
  if (heroSectionEl && 'IntersectionObserver' in window) {
    const heroPerfObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        isHeroSectionInView = entry.isIntersecting;
        if (isHeroSectionInView) {
          if (currentParticleMode !== 'none' && !animFrame2DId) {
            init2DMode(currentParticleMode);
          }
        } else if (animFrame2DId) {
          cancelAnimationFrame(animFrame2DId);
          animFrame2DId = null;
        }
      });
    }, { threshold: 0.05 });
    heroPerfObserver.observe(heroSectionEl);
  }

  // Inisialisasi Mode Awal
  initParticles();

  // --------------------------------------------------------------------------
  // 3. SCROLL PROGRESS BAR, SCROLLSPY & BACK TO TOP
  // --------------------------------------------------------------------------
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const btnBackToTop = document.getElementById('btnBackToTop');
  const progressRingIndicator = document.getElementById('progressRingIndicator');
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollFraction = scrollHeight > 0 ? scrollTop / scrollHeight : 0;
    const progressPercent = Math.min(Math.max(scrollFraction * 100, 0), 100);

    // Top Progress Bar
    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${progressPercent}%`;
    }

    // Circular Ring Progress Back-to-Top
    if (progressRingIndicator) {
      const circumference = 2 * Math.PI * 21; // r = 21 -> ~132
      const offset = circumference - (scrollFraction * circumference);
      progressRingIndicator.style.strokeDashoffset = offset;
    }

    if (btnBackToTop) {
      if (scrollTop > 300) {
        btnBackToTop.classList.add('visible');
      } else {
        btnBackToTop.classList.remove('visible');
      }
    }

    // Navbar Scrolled State
    if (navbar) {
      if (scrollTop > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Scrollspy
    const scrollPos = scrollTop + 140;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (btnBackToTop) {
    btnBackToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --------------------------------------------------------------------------
  // 4. LIVE DIGITAL CLOCK (Ruteng, NTT - WITA UTC+8)
  // --------------------------------------------------------------------------
  const localClockEl = document.getElementById('localClock');
  function updateRutengClock() {
    if (!localClockEl) return;
    try {
      // Zona Waktu WITA: Asia/Makassar
      const now = new Date();
      const options = { timeZone: 'Asia/Makassar', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' };
      const timeStr = new Intl.DateTimeFormat('id-ID', options).format(now);
      localClockEl.textContent = `${timeStr} WITA`;
    } catch (e) {
      const now = new Date();
      localClockEl.textContent = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} WITA`;
    }
  }
  updateRutengClock();
  setInterval(updateRutengClock, 1000);

  // --------------------------------------------------------------------------
  // 5. ANIMATED STATS COUNTERS DI HERO SECTION
  // --------------------------------------------------------------------------
  const statNumbers = document.querySelectorAll('.stat-num');
  let statsAnimated = false;

  function animateHeroStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    statNumbers.forEach(numEl => {
      const target = parseInt(numEl.getAttribute('data-target'), 10);
      let count = 0;
      const step = Math.ceil(target / 40);
      const timer = setInterval(() => {
        count += step;
        if (count >= target) {
          numEl.textContent = target;
          clearInterval(timer);
        } else {
          numEl.textContent = count;
        }
      }, 35);
    });
  }

  // Observer untuk Stats
  const heroSection = document.getElementById('hero');
  if (heroSection && 'IntersectionObserver' in window) {
    const statObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateHeroStats();
        statObserver.disconnect();
      }
    }, { threshold: 0.2 });
    statObserver.observe(heroSection);
  } else {
    animateHeroStats();
  }

  // --------------------------------------------------------------------------
  // 6. TYPEWRITER EFFECT
  // --------------------------------------------------------------------------
  const typewriterElement = document.getElementById('typewriter');
  if (typewriterElement) {
    const phrases = [
      'Front-End Specialist',
      'Creative Web Architect',
      'UI/UX Design Craftsman',
      'Digital Experience Engineer'
    ];
    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    function runTypewriter() {
      const cur = phrases[pIdx];
      if (deleting) {
        typewriterElement.textContent = cur.substring(0, cIdx - 1);
        cIdx--;
      } else {
        typewriterElement.textContent = cur.substring(0, cIdx + 1);
        cIdx++;
      }

      let speed = deleting ? 40 : 90;
      if (!deleting && cIdx === cur.length) {
        speed = 2000;
        deleting = true;
      } else if (deleting && cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        speed = 400;
      }
      setTimeout(runTypewriter, speed);
    }
    runTypewriter();
  }

  // --------------------------------------------------------------------------
  // 7. SPOTLIGHT COMMAND PALETTE (Ctrl+K / Cmd+K)
  // --------------------------------------------------------------------------
  const cmdPaletteModal = document.getElementById('commandPaletteModal');
  const cmdPaletteBackdrop = document.getElementById('cmdPaletteBackdrop');
  const btnOpenSearch = document.getElementById('btnOpenSearch');
  const cmdInput = document.getElementById('cmdInput');
  const cmdResultsList = document.getElementById('cmdResultsList');

  function openCommandPalette() {
    if (!cmdPaletteModal) return;
    cmdPaletteModal.classList.add('active');
    cmdPaletteModal.setAttribute('aria-hidden', 'false');
    if (cmdInput) {
      cmdInput.value = '';
      cmdInput.focus();
    }
    filterCmdItems('');
    playSound.click();
  }

  function closeCommandPalette() {
    if (!cmdPaletteModal) return;
    cmdPaletteModal.classList.remove('active');
    cmdPaletteModal.setAttribute('aria-hidden', 'true');
  }

  if (btnOpenSearch) btnOpenSearch.addEventListener('click', openCommandPalette);
  if (cmdPaletteBackdrop) cmdPaletteBackdrop.addEventListener('click', closeCommandPalette);

  // Shortcut Ctrl+K / Cmd+K
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdPaletteModal && cmdPaletteModal.classList.contains('active')) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
    }
    if (e.key === 'Escape') {
      closeCommandPalette();
    }
  });

  // Filter Command Items
  function filterCmdItems(query) {
    if (!cmdResultsList) return;
    const items = cmdResultsList.querySelectorAll('.cmd-item');
    const q = query.toLowerCase().trim();
    items.forEach(item => {
      const text = item.textContent.toLowerCase();
      if (!q || text.includes(q)) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', (e) => {
      filterCmdItems(e.target.value);
    });
  }

  // Execute Command Action
  if (cmdResultsList) {
    cmdResultsList.addEventListener('click', (e) => {
      const item = e.target.closest('.cmd-item');
      if (!item) return;
      const action = item.getAttribute('data-action');
      const target = item.getAttribute('data-target');

      closeCommandPalette();

      if (action === 'goto' && target) {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'theme-toggle') {
        toggleThemeMode();
      } else if (action === 'toggle-music') {
        togglePlay();
      } else if (action === 'download-cv') {
        window.open('cv-satria-pratama.pdf', '_blank', 'noopener,noreferrer');
        showToast('Membuka CV Satria Pratama (PDF)...', 'info');
      } else if (action === 'copy-email') {
        navigator.clipboard.writeText('satriajehadu@gmail.com');
        showToast('Alamat email disalin ke clipboard: satriajehadu@gmail.com', 'success');
      }
    });
  }

  // --------------------------------------------------------------------------
  // 8. INTERACTIVE SKILLS MATRIX & CODE PLAYGROUND
  // --------------------------------------------------------------------------
  const skillFilterBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');
  const skillSearchInput = document.getElementById('skillSearchInput');
  const inspectorTitle = document.getElementById('inspectorTitle');
  const inspectorLevel = document.getElementById('inspectorLevel');
  const inspectorDesc = document.getElementById('inspectorDesc');
  const inspectorCode = document.getElementById('inspectorCode');
  const codeLang = document.getElementById('codeLang');
  const btnCopyInspectorCode = document.getElementById('btnCopyInspectorCode');

  // Database Code Snippets untuk Tech Inspector
  const skillSnippets = {
    html5: {
      title: 'Semantic HTML5 Architecture',
      level: 'Tingkat Penguasaan: Expert',
      desc: 'Penataan hierarki semantik menggunakan elemen landmark (main, nav, article, aside) yang menjamin skor aksesibilitas Lighthouse 100 dan indeks SEO maksimal.',
      lang: 'HTML5 Semantik',
      code: `<article class="project-showcase" role="region" aria-labelledby="proj-heading">
  <header class="showcase-header">
    <h2 id="proj-heading">Aether Financial</h2>
    <span class="badge" aria-label="Kategori UI">Fintech</span>
  </header>
  <main class="showcase-visuals">
    <img src="dashboard.webp" alt="Dashboard Analitik" loading="lazy">
  </main>
</article>`
    },
    css3: {
      title: 'Modern CSS & Grid Architecture',
      level: 'Tingkat Penguasaan: Expert',
      desc: 'Implementasi layout adaptif masa depan menggunakan CSS Subgrid, Container Queries, dan HSL custom variables yang menghasilkan tampilan responsif tanpa ketergantungan framework berat.',
      lang: 'CSS Modern',
      code: `.responsive-glass-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: clamp(1rem, 2.5vw, 2.5rem);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(0, 242, 254, 0.25);
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}`
    },
    javascript: {
      title: 'Vanilla JavaScript (ES6+ Engine)',
      level: 'Tingkat Penguasaan: Advanced',
      desc: 'Pemrograman logika reaktif tanpa framework, manipulasi DOM berbasis virtualisasi batching, Web Audio API synthesizer, dan arsitektur Event-Driven terstruktur.',
      lang: 'JavaScript ES6+',
      code: `export class ReactiveState {
  constructor(initialData = {}) {
    this.listeners = new Set();
    this.state = new Proxy(initialData, {
      set: (target, key, val) => {
        target[key] = val;
        this.listeners.forEach(cb => cb(this.state));
        return true;
      }
    });
  }
}`
    },
    react: {
      title: 'React.js & Vite Ecosystem',
      level: 'Tingkat Penguasaan: Advanced',
      desc: 'Pengembangan Single Page Application (SPA) modular, manajemen custom hooks untuk sinkronisasi data cache, dan integrasi bundler Vite dengan HMR instan.',
      lang: 'React & TypeScript',
      code: `export const useThemeEngine = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'cyan');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return { theme, toggleTheme: (t) => setTheme(t) };
};`
    },
    figma: {
      title: 'Figma UI/UX & Design Systems',
      level: 'Tingkat Penguasaan: Expert',
      desc: 'Perancangan atomic design tokens, autolayout multi-viewport, wireframing interaktif, dan pedoman gaya yang siap diimplementasikan langsung ke kode nyata.',
      lang: 'Figma Token Schema',
      code: `{
  "color": {
    "neon": { "cyan": "#00f2fe", "purple": "#9d4edd" },
    "surface": { "glass": "rgba(21, 24, 38, 0.65)" }
  },
  "motion": {
    "smooth": "cubic-bezier(0.16, 1, 0.3, 1)"
  }
}`
    },
    canvas: {
      title: 'HTML5 Canvas 2D & Creative Code',
      level: 'Tingkat Penguasaan: Proficient',
      desc: 'Pembuatan partikel visual fisika 60fps, efek gelombang audio equalizer, dan game arcade ringan menggunakan requestAnimationFrame loop murni.',
      lang: 'HTML5 Canvas API',
      code: `function renderParticleLoop() {
  ctx.clearRect(0, 0, width, height);
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  });
  requestAnimationFrame(renderParticleLoop);
}`
    },
    git: {
      title: 'Git, GitHub & CI/CD Pipeline',
      level: 'Tingkat Penguasaan: Advanced',
      desc: 'Manajemen alur kerja Git Flow yang rapi, semantic commit messages, penyelesaian konflik merge, dan deployment otomatis tanpa downtime.',
      lang: 'Git CLI Workflow',
      code: `git checkout -b feature/interactive-terminal
git commit -m "feat(terminal): add command history and theme switcher"
git push origin feature/interactive-terminal`
    },
    perf: {
      title: 'Core Web Vitals & Performance Tuning',
      level: 'Tingkat Penguasaan: Advanced',
      desc: 'Audit komprehensif performa: eliminasi render-blocking assets, font display swap, decoding gambar asinkron, dan pencapaian 99+ skor Lighthouse.',
      lang: 'Performance Audit',
      code: `// Metric Target Standards:
LCP (Largest Contentful Paint) < 1.2s
FID (First Input Delay)       < 50ms
CLS (Cumulative Layout Shift) < 0.02
Performance Score             = 99/100`
    }
  };

  function updateInspector(skillKey) {
    const data = skillSnippets[skillKey] || skillSnippets.css3;
    if (inspectorTitle) inspectorTitle.textContent = data.title;
    if (inspectorLevel) inspectorLevel.textContent = data.level;
    if (inspectorDesc) inspectorDesc.textContent = data.desc;
    if (codeLang) codeLang.textContent = data.lang;
    if (inspectorCode) inspectorCode.textContent = data.code;
  }

  skillCards.forEach(card => {
    card.addEventListener('click', () => {
      skillCards.forEach(c => c.classList.remove('active-inspect'));
      card.classList.add('active-inspect');
      const name = card.getAttribute('data-name');
      updateInspector(name);
      playSound.click();
    });
  });

  // Filter Keahlian
  skillFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      skillFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-skill-filter');

      skillCards.forEach(card => {
        const cat = card.getAttribute('data-cat');
        if (filter === 'all' || cat === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Search Filter Keahlian
  if (skillSearchInput) {
    skillSearchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      skillCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (!q || text.includes(q)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // Copy Code Button
  if (btnCopyInspectorCode && inspectorCode) {
    btnCopyInspectorCode.addEventListener('click', () => {
      navigator.clipboard.writeText(inspectorCode.textContent);
      showToast('Kode berhasil disalin ke clipboard!', 'success');
      playSound.success();
    });
  }

  // --------------------------------------------------------------------------
  // 10. CAREER & EDUCATION JOURNEY TIMELINE FILTERING
  // --------------------------------------------------------------------------
  const tlFilterBtns = document.querySelectorAll('.tl-filter-btn');
  const tlNodes = document.querySelectorAll('.timeline-node');

  tlFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tlFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-tl-filter');

      tlNodes.forEach(node => {
        const type = node.getAttribute('data-type');
        if (filter === 'all' || type === filter) {
          node.style.display = 'block';
        } else {
          node.style.display = 'none';
        }
      });
      playSound.click();
    });
  });


  // --------------------------------------------------------------------------
  // --------------------------------------------------------------------------
  // 20. PEMUTAR MUSIK MINI KUSTOM (OFFICIAL NECK DEEP STREAM & LO-FI DOCK)
  // --------------------------------------------------------------------------
  const musicDock = document.getElementById('musicDock');
  const audioElement = document.getElementById('audioElement');
  const btnPlayPause = document.getElementById('btnPlayPause');
  const playIcon = document.getElementById('playIcon');
  const btnPrevTrack = document.getElementById('btnPrevTrack');
  const btnNextTrack = document.getElementById('btnNextTrack');
  const btnMute = document.getElementById('btnMute');
  const volumeIcon = document.getElementById('volumeIcon');
  const volumeSlider = document.getElementById('volumeSlider');
  const progressBar = document.getElementById('progressBar');
  const progressContainer = document.getElementById('progressContainer');
  const currentTimeEl = document.getElementById('currentTime');
  const musicDiscWrapper = document.getElementById('musicDiscWrapper');
  const musicTitleEl = document.getElementById('musicTitle');
  const musicArtistEl = document.getElementById('musicArtist');
  const btnDockToggle = document.getElementById('btnDockToggle');
  const musicVideoScreen = document.getElementById('musicVideoScreen');
  const btnToggleVideo = document.getElementById('btnToggleVideo');
  const btnCloseVideoScreen = document.getElementById('btnCloseVideoScreen');

  const playlist = [
    {
      title: 'Wish You Were Here',
      artist: 'Neck Deep',
      album: 'The Peace and The Panic',
      src: 'neck-deep-wish-you-were-here.m4a',
      ytId: 'VyPwEZTIpVc',
      cover: 'https://img.youtube.com/vi/VyPwEZTIpVc/hqdefault.jpg'
    },
    {
      title: 'December',
      artist: 'Neck Deep',
      album: "Life's Not Out to Get You",
      src: 'neck-deep-december.m4a',
      ytId: '8NnQs3EtoqU',
      cover: 'https://img.youtube.com/vi/8NnQs3EtoqU/hqdefault.jpg'
    },
    {
      title: 'In Bloom',
      artist: 'Neck Deep',
      album: 'The Peace and The Panic',
      src: 'neck-deep-in-bloom.m4a',
      ytId: 'd6uIsM7s6pY',
      cover: 'https://img.youtube.com/vi/d6uIsM7s6pY/hqdefault.jpg'
    },
    {
      title: 'A Part of Me',
      artist: 'Neck Deep ft. Laura Whiteside',
      album: 'Rain in Her Heart',
      src: 'neck-deep-a-part-of-me.m4a',
      ytId: 'VOyYwzkQB98',
      cover: 'https://img.youtube.com/vi/VOyYwzkQB98/hqdefault.jpg'
    },
    {
      title: 'Gold Steps',
      artist: 'Neck Deep',
      album: "Life's Not Out to Get You",
      src: 'neck-deep-gold-steps.m4a',
      ytId: 'tlO-KOvpPOw',
      cover: 'https://img.youtube.com/vi/tlO-KOvpPOw/hqdefault.jpg'
    },
    {
      title: 'Kali Ma',
      artist: 'Neck Deep',
      album: "Life's Not Out to Get You",
      src: 'neck-deep-kali-ma.m4a',
      ytId: 'wElVp9HzCt8',
      cover: 'https://img.youtube.com/vi/wElVp9HzCt8/hqdefault.jpg'
    }
  ];

  let currentTrackIdx = 0;
  let isPlaying = false;
  let isCustomFile = false;
  let ytPlayer = null;
  let ytReady = false;
  let pendingAutoPlay = false;
  let progressPollTimer = null;
  let webAudioSynthActive = false;
  let synthInterval = null;

  const playlistPopover = document.getElementById('playlistPopover');
  const playlistItemsList = document.getElementById('playlistItemsList');
  const btnOpenPlaylist = document.getElementById('btnOpenPlaylist');
  const playlistPopoverClose = document.getElementById('playlistPopoverClose');
  const btnUploadSong = document.getElementById('btnUploadSong');
  const btnPickLocalSong = document.getElementById('btnPickLocalSong');
  const audioFileInput = document.getElementById('audioFileInput');
  const musicDiscImg = document.getElementById('musicDiscImg');

  // Load YouTube IFrame Player API
  function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      initYTPlayer();
      return;
    }
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript && firstScript.parentNode) {
      firstScript.parentNode.insertBefore(tag, firstScript);
    } else {
      document.head.appendChild(tag);
    }
  }

  window.onYouTubeIframeAPIReady = function () {
    initYTPlayer();
  };

  function initYTPlayer() {
    if (ytPlayer || !document.getElementById('ytPlayerContainer')) return;
    try {
      const originParam = (window.location.origin && window.location.origin !== 'null') ? window.location.origin : undefined;
      ytPlayer = new window.YT.Player('ytPlayerContainer', {
        height: '100%',
        width: '100%',
        videoId: playlist[currentTrackIdx].ytId,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
          origin: originParam
        },
        events: {
          onReady: onYTPlayerReady,
          onStateChange: onYTPlayerStateChange,
          onError: onYTPlayerError
        }
      });
    } catch (err) {
      console.warn('YouTube Player initialization fallback:', err);
    }
  }

  function onYTPlayerReady(event) {
    ytReady = true;
    if (volumeSlider) {
      const currentVol = parseFloat(volumeSlider.value) * 100;
      try { event.target.setVolume(currentVol); } catch (e) { }
    }
    if (pendingAutoPlay) {
      pendingAutoPlay = false;
      playAudio();
    }
  }

  function onYTPlayerStateChange(event) {
    if (isCustomFile) return;
    // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
    if (event.data === 1) {
      setPlayState(true);
      startProgressPolling();
    } else if (event.data === 2) {
      setPlayState(false);
      stopProgressPolling();
    } else if (event.data === 0) {
      setPlayState(false);
      stopProgressPolling();
      nextTrack();
    }
  }

  function onYTPlayerError(e) {
    console.warn('YouTube error code:', e.data);
    startWebAudioFallback();
  }

  loadYouTubeAPI();

  function renderPlaylistUI() {
    if (!playlistItemsList) return;
    playlistItemsList.innerHTML = '';
    playlist.forEach((track, idx) => {
      const item = document.createElement('div');
      item.className = `playlist-item ${idx === currentTrackIdx ? 'active' : ''}`;
      item.innerHTML = `
        <div class="playlist-item-info">
          <span class="playlist-item-title">${track.title}</span>
          <span class="playlist-item-artist">${track.artist} • ${track.album || 'Pop-Punk'}</span>
        </div>
        <i class="playlist-item-icon ${idx === currentTrackIdx && isPlaying ? 'fa-solid fa-volume-high' : 'fa-solid fa-play'}"></i>
      `;
      item.addEventListener('click', () => {
        currentTrackIdx = idx;
        loadTrack(currentTrackIdx);
        playAudio();
        renderPlaylistUI();
        playSound.success();
      });
      playlistItemsList.appendChild(item);
    });
  }

  function loadTrack(idx) {
    currentTrackIdx = idx;
    const track = playlist[idx];
    if (!track) return;

    if (musicTitleEl) musicTitleEl.textContent = track.title;
    if (musicArtistEl) musicArtistEl.textContent = track.artist;
    if (musicDiscImg && track.cover) musicDiscImg.src = track.cover;
    if (progressBar) progressBar.style.width = '0%';
    if (currentTimeEl) currentTimeEl.textContent = '00:00';

    isCustomFile = !!track.isCustom;

    // Direct HTML5 Audio loading for guaranteed playback without YouTube restrictions
    if (audioElement && track.src) {
      const wasPlaying = isPlaying;
      audioElement.src = track.src;
      audioElement.load();
      if (wasPlaying) {
        audioElement.play().catch(() => { });
      }
    }

    // Update Direct Watch on YouTube button link
    const ytDirectWatchBtn = document.getElementById('ytDirectWatchBtn');
    if (ytDirectWatchBtn && track.ytId) {
      ytDirectWatchBtn.href = `https://www.youtube.com/watch?v=${track.ytId}`;
    }

    // Cue YouTube video for optional MV screen view (muted to avoid double sound)
    if (ytPlayer && typeof ytPlayer.cueVideoById === 'function' && track.ytId) {
      try {
        if (isPlaying) {
          ytPlayer.loadVideoById(track.ytId);
          ytPlayer.mute();
        } else {
          ytPlayer.cueVideoById(track.ytId);
        }
      } catch (e) {
        console.warn('loadVideoById error:', e);
      }
    }

    renderPlaylistUI();
  }
  loadTrack(currentTrackIdx);

  // Toggle Video Screen (MV View)
  if (btnToggleVideo && musicVideoScreen) {
    btnToggleVideo.addEventListener('click', () => {
      musicVideoScreen.classList.toggle('active');
      playSound.click();
    });
  }

  if (btnCloseVideoScreen && musicVideoScreen) {
    btnCloseVideoScreen.addEventListener('click', () => {
      musicVideoScreen.classList.remove('active');
      playSound.click();
    });
  }

  // Toggle Playlist Popover
  if (btnOpenPlaylist && playlistPopover) {
    btnOpenPlaylist.addEventListener('click', (e) => {
      e.stopPropagation();
      playlistPopover.classList.toggle('active');
      renderPlaylistUI();
      playSound.click();
    });
  }

  if (playlistPopoverClose && playlistPopover) {
    playlistPopoverClose.addEventListener('click', () => {
      playlistPopover.classList.remove('active');
    });
  }

  document.addEventListener('click', (e) => {
    if (playlistPopover && playlistPopover.classList.contains('active')) {
      if (!playlistPopover.contains(e.target) && (!btnOpenPlaylist || !btnOpenPlaylist.contains(e.target))) {
        playlistPopover.classList.remove('active');
      }
    }
  });

  // Upload & Putar MP3 Milik Sendiri dari Komputer
  function triggerLocalAudioPicker() {
    if (audioFileInput) audioFileInput.click();
  }

  if (btnUploadSong) btnUploadSong.addEventListener('click', triggerLocalAudioPicker);
  if (btnPickLocalSong) btnPickLocalSong.addEventListener('click', triggerLocalAudioPicker);

  if (audioFileInput) {
    audioFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const fileUrl = URL.createObjectURL(file);
      const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

      const customTrack = {
        title: cleanTitle,
        artist: 'Neck Deep (File MP3 Lokal)',
        album: 'File Laptop',
        cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=300&auto=format&fit=crop',
        src: fileUrl,
        isCustom: true
      };

      playlist.unshift(customTrack);
      currentTrackIdx = 0;
      loadTrack(0);
      playAudio();

      if (playlistPopover) playlistPopover.classList.remove('active');
      showToast(`Memutar file MP3 Neck Deep: "${cleanTitle}"`, 'success');
      playSound.success();
    });
  }

  function togglePlay() {
    if (isPlaying) pauseAudio();
    else playAudio();
  }

  function playAudio() {
    // Un-suspend Web Audio Context on user gesture
    try {
      if (typeof sfxAudioCtx !== 'undefined' && sfxAudioCtx && sfxAudioCtx.state === 'suspended') {
        sfxAudioCtx.resume();
      }
    } catch (e) { }

    if (audioElement) {
      if (volumeSlider) audioElement.volume = parseFloat(volumeSlider.value);
      if (!audioElement.src && playlist[currentTrackIdx] && playlist[currentTrackIdx].src) {
        audioElement.src = playlist[currentTrackIdx].src;
      }
      const playPromise = audioElement.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          setPlayState(true);
          startProgressPolling();
        }).catch((err) => {
          console.warn('Direct audio play error, trying Web Audio fallback:', err);
          startWebAudioFallback();
          setPlayState(true);
        });
      }
    } else {
      startWebAudioFallback();
      setPlayState(true);
    }

    // Sync YouTube video for optional MV screen (muted to prevent echo)
    if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
      try {
        ytPlayer.mute();
        ytPlayer.playVideo();
      } catch (e) { }
    }
  }

  function pauseAudio() {
    if (audioElement) {
      audioElement.pause();
    }
    if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      try { ytPlayer.pauseVideo(); } catch (e) { }
    }
    stopWebAudioFallback();
    stopProgressPolling();
    setPlayState(false);
  }

  function setPlayState(playing) {
    isPlaying = playing;
    if (playIcon) playIcon.className = playing ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    if (musicDiscWrapper) {
      if (playing) musicDiscWrapper.classList.add('playing');
      else musicDiscWrapper.classList.remove('playing');
    }
    renderPlaylistUI();
  }

  function startProgressPolling() {
    if (progressPollTimer) clearInterval(progressPollTimer);
    progressPollTimer = setInterval(() => {
      if (!isPlaying) return;
      if (audioElement && audioElement.duration) {
        const cur = audioElement.currentTime || 0;
        const dur = audioElement.duration || 0;
        const pct = dur > 0 ? (cur / dur) * 100 : 0;
        if (progressBar) progressBar.style.width = `${pct}%`;
        const curMins = Math.floor(cur / 60).toString().padStart(2, '0');
        const curSecs = Math.floor(cur % 60).toString().padStart(2, '0');
        const durMins = Math.floor(dur / 60).toString().padStart(2, '0');
        const durSecs = Math.floor(dur % 60).toString().padStart(2, '0');
        if (currentTimeEl) currentTimeEl.textContent = `${curMins}:${curSecs} / ${durMins}:${durSecs}`;
      }
    }, 250);
  }

  function stopProgressPolling() {
    if (progressPollTimer) {
      clearInterval(progressPollTimer);
      progressPollTimer = null;
    }
  }

  function startWebAudioFallback() {
    if (webAudioSynthActive) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!sfxAudioCtx) sfxAudioCtx = new AudioContext();
      if (sfxAudioCtx.state === 'suspended') sfxAudioCtx.resume();
      webAudioSynthActive = true;
      const chords = [
        [329.63, 415.30, 493.88],
        [246.94, 311.13, 369.99],
        [277.18, 329.63, 415.30],
        [220.00, 277.18, 329.63]
      ];
      let chordIndex = 0;

      synthInterval = setInterval(() => {
        if (!webAudioSynthActive) return;
        const currentChord = chords[chordIndex % chords.length];
        const randomFreq = currentChord[Math.floor(Math.random() * currentChord.length)];
        chordIndex++;

        const osc = sfxAudioCtx.createOscillator();
        const gain = sfxAudioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(randomFreq, sfxAudioCtx.currentTime);
        const currentVol = volumeSlider ? parseFloat(volumeSlider.value) : 0.5;
        gain.gain.setValueAtTime(currentVol * 0.08, sfxAudioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, sfxAudioCtx.currentTime + 1.8);
        osc.connect(gain);
        gain.connect(sfxAudioCtx.destination);
        osc.start();
        osc.stop(sfxAudioCtx.currentTime + 1.9);
      }, 500);
    } catch (e) { }
  }

  function stopWebAudioFallback() {
    webAudioSynthActive = false;
    if (synthInterval) clearInterval(synthInterval);
  }

  if (audioElement) {
    audioElement.addEventListener('ended', () => nextTrack());
    audioElement.addEventListener('timeupdate', () => {
      if (!audioElement.duration) return;
      const cur = audioElement.currentTime || 0;
      const dur = audioElement.duration || 0;
      const pct = (cur / dur) * 100;
      if (progressBar) progressBar.style.width = `${pct}%`;
      const curMins = Math.floor(cur / 60).toString().padStart(2, '0');
      const curSecs = Math.floor(cur % 60).toString().padStart(2, '0');
      const durMins = Math.floor(dur / 60).toString().padStart(2, '0');
      const durSecs = Math.floor(dur % 60).toString().padStart(2, '0');
      if (currentTimeEl) currentTimeEl.textContent = `${curMins}:${curSecs} / ${durMins}:${durSecs}`;
    });
    audioElement.addEventListener('play', () => setPlayState(true));
    audioElement.addEventListener('pause', () => {
      if (!webAudioSynthActive) setPlayState(false);
    });
  }

  if (progressContainer) {
    progressContainer.addEventListener('click', (e) => {
      const rect = progressContainer.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, clickX / rect.width));
      if (audioElement && audioElement.duration) {
        audioElement.currentTime = ratio * audioElement.duration;
      }
      if (ytPlayer && typeof ytPlayer.getDuration === 'function' && typeof ytPlayer.seekTo === 'function') {
        try {
          const dur = ytPlayer.getDuration();
          if (dur > 0) ytPlayer.seekTo(ratio * dur, true);
        } catch (e) { }
      }
    });
  }

  function nextTrack() {
    currentTrackIdx = (currentTrackIdx + 1) % playlist.length;
    loadTrack(currentTrackIdx);
    if (isPlaying) playAudio();
  }

  function prevTrack() {
    currentTrackIdx = (currentTrackIdx - 1 + playlist.length) % playlist.length;
    loadTrack(currentTrackIdx);
    if (isPlaying) playAudio();
  }

  if (btnPlayPause) btnPlayPause.addEventListener('click', togglePlay);
  if (btnNextTrack) btnNextTrack.addEventListener('click', nextTrack);
  if (btnPrevTrack) btnPrevTrack.addEventListener('click', prevTrack);

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
      const vol = parseFloat(e.target.value);
      if (audioElement) audioElement.volume = vol;
      if (ytPlayer && typeof ytPlayer.setVolume === 'function') {
        try {
          ytPlayer.setVolume(vol * 100);
          if (vol === 0) ytPlayer.mute();
          else if (typeof ytPlayer.unMute === 'function') ytPlayer.unMute();
        } catch (err) { }
      }
      if (volumeIcon) {
        if (vol === 0) volumeIcon.className = 'fa-solid fa-volume-xmark';
        else if (vol < 0.5) volumeIcon.className = 'fa-solid fa-volume-low';
        else volumeIcon.className = 'fa-solid fa-volume-high';
      }
    });
  }

  if (btnMute) {
    let lastVol = 0.75;
    btnMute.addEventListener('click', () => {
      const currentVol = volumeSlider ? parseFloat(volumeSlider.value) : 0.75;
      if (currentVol > 0) {
        lastVol = currentVol;
        if (volumeSlider) volumeSlider.value = 0;
        if (audioElement) audioElement.volume = 0;
        if (ytPlayer && typeof ytPlayer.mute === 'function') {
          try { ytPlayer.mute(); } catch (e) { }
        }
        if (volumeIcon) volumeIcon.className = 'fa-solid fa-volume-xmark';
      } else {
        const restoreVol = lastVol || 0.75;
        if (volumeSlider) volumeSlider.value = restoreVol;
        if (audioElement) audioElement.volume = restoreVol;
        if (ytPlayer && typeof ytPlayer.setVolume === 'function') {
          try {
            ytPlayer.unMute();
            ytPlayer.setVolume(restoreVol * 100);
          } catch (e) { }
        }
        if (volumeIcon) volumeIcon.className = 'fa-solid fa-volume-high';
      }
    });
  }

  if (btnDockToggle && musicDock) {
    btnDockToggle.addEventListener('click', () => {
      musicDock.classList.toggle('minimized');
    });
  }

  // Keyboard shortcut M to toggle music
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key.toLowerCase() === 'm') {
      togglePlay();
      showToast(isPlaying ? 'Musik Lo-Fi Diputar' : 'Musik Lo-Fi Dijeda', 'info');
    }
  });

  // --------------------------------------------------------------------------
  // 21. CONTACT FORM WITH VALIDATION & SUBMISSION
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const userName = document.getElementById('userName');
  const userEmail = document.getElementById('userEmail');
  const userMessage = document.getElementById('userMessage');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');
  const btnSubmitForm = document.getElementById('btnSubmitForm');

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validateContactInputs() {
    let valid = true;
    if (!userName.value.trim() || userName.value.trim().length < 3) {
      userName.classList.add('input-error');
      if (nameError) nameError.textContent = 'Nama lengkap minimal 3 karakter.';
      valid = false;
    } else {
      userName.classList.remove('input-error');
      if (nameError) nameError.textContent = '';
    }

    if (!userEmail.value.trim() || !isValidEmail(userEmail.value.trim())) {
      userEmail.classList.add('input-error');
      if (emailError) emailError.textContent = 'Format email tidak valid.';
      valid = false;
    } else {
      userEmail.classList.remove('input-error');
      if (emailError) emailError.textContent = '';
    }

    if (!userMessage.value.trim() || userMessage.value.trim().length < 8) {
      userMessage.classList.add('input-error');
      if (messageError) messageError.textContent = 'Deskripsi pesan minimal 8 karakter.';
      valid = false;
    } else {
      userMessage.classList.remove('input-error');
      if (messageError) messageError.textContent = '';
    }
    return valid;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateContactInputs()) return;

      btnSubmitForm.classList.add('loading');
      btnSubmitForm.disabled = true;

      setTimeout(() => {
        btnSubmitForm.classList.remove('loading');
        btnSubmitForm.disabled = false;
        showToast(`Terima kasih ${userName.value.trim()}! Pesan Anda telah diterima. Saya akan segera merespons.`, 'success');
        playSound.success();
        contactForm.reset();
      }, 1400);
    });
  }

  // --------------------------------------------------------------------------
  // 22. TOAST NOTIFICATION UTILITY
  // --------------------------------------------------------------------------
  const toast = document.getElementById('toastNotification');
  const toastDesc = document.getElementById('toastDesc');
  const toastClose = document.getElementById('toastClose');
  let toastTimer = null;

  function showToast(message, type = 'success') {
    if (!toast) return;
    if (toastTimer) clearTimeout(toastTimer);

    if (toastDesc) toastDesc.textContent = message;
    toast.classList.add('show');

    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 4500);
  }

  if (toastClose && toast) {
    toastClose.addEventListener('click', () => {
      toast.classList.remove('show');
    });
  }

  // --------------------------------------------------------------------------
  // 23. NAVBAR MOBILE TOGGLE & SCROLL REVEAL OBSERVER
  // --------------------------------------------------------------------------
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  function closeMobileNav() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    navLinks.forEach(link => {
      link.addEventListener('click', closeMobileNav);
    });

    navMenu.querySelectorAll('.nav-icon-btn').forEach(btn => {
      btn.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('open') && navbar && !navbar.contains(e.target)) {
        closeMobileNav();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMobileNav();
      }
    });
  }

  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('active'));
  }


  // Resume Download Notification
  const btnDownloadResume = document.getElementById('btnDownloadResume');
  if (btnDownloadResume) {
    btnDownloadResume.addEventListener('click', () => {
      showToast('Mengunduh CV Satria Pratama (PDF)...', 'success');
      playSound.success();
    });
  }
});
