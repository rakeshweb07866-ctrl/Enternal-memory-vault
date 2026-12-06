// ==========================================
// VISUAL EFFECTS ENGINE
// (Canvas Floating Hearts, Confetti & Grand Fireworks)
// ==========================================

// 1. Background Floating Hearts & Golden Stardust
function initCanvasHearts() {
  const canvas = document.getElementById('canvas-container');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = 16;

  // Pre-render heart & gold star sprites once so scrolling stays butter-smooth (zero per-frame shadowBlur/fillText)
  const heartSprite = document.createElement('canvas');
  heartSprite.width = 32;
  heartSprite.height = 32;
  const hs = heartSprite.getContext('2d');
  hs.fillStyle = '#ff4d88';
  hs.beginPath();
  hs.moveTo(16, 26);
  hs.bezierCurveTo(6, 19, 4, 10, 10, 7);
  hs.bezierCurveTo(13.5, 5.5, 16, 9, 16, 10.5);
  hs.bezierCurveTo(16, 9, 18.5, 5.5, 22, 7);
  hs.bezierCurveTo(28, 10, 26, 19, 16, 26);
  hs.fill();

  const goldSprite = document.createElement('canvas');
  goldSprite.width = 24;
  goldSprite.height = 24;
  const gs = goldSprite.getContext('2d');
  const gGrad = gs.createRadialGradient(12, 12, 0, 12, 12, 12);
  gGrad.addColorStop(0, '#fff7d6');
  gGrad.addColorStop(0.4, '#ffd700');
  gGrad.addColorStop(1, 'rgba(255, 215, 0, 0)');
  gs.fillStyle = gGrad;
  gs.fillRect(0, 0, 24, 24);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 14 + 10;
      this.speedY = Math.random() * 0.8 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.opacity = Math.random() * 0.55 + 0.2;
      this.isHeart = Math.random() > 0.35;
    }
    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      if (this.y < -20) { this.reset(); this.y = height + 10; }
    }
    draw() {
      ctx.globalAlpha = this.opacity;
      const s = this.isHeart ? this.size : this.size * 0.7;
      ctx.drawImage(this.isHeart ? heartSprite : goldSprite, this.x - s / 2, this.y - s / 2, s, s);
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  let _lastF = 0, _paused = false;
  const _fms = 1000 / 18;
  const _pin = document.getElementById('login-pin-input');
  if (_pin) {
    _pin.addEventListener('focus', () => { _paused = true; }, { passive: true });
    _pin.addEventListener('blur', () => { _paused = false; }, { passive: true });
  }
  function animateParticles(now) {
    requestAnimationFrame(animateParticles);
    if (_paused || document.hidden || window._pauseBgHearts || now - _lastF < _fms) return;
    _lastF = now;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(animateParticles);
}

// 2. Rose Petals & Golden Confetti Shower
function triggerAnniversaryConfetti() {
  for (let i = 0; i < 60; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.animationDuration = (Math.random() * 3 + 2) + 's';
    petal.style.opacity = Math.random();
    petal.style.width = (Math.random() * 12 + 8) + 'px';
    petal.style.height = (Math.random() * 12 + 8) + 'px';
    petal.style.background = Math.random() > 0.5 ? '#f59e0b' : '#f43f5e';
    document.body.appendChild(petal);

    setTimeout(() => petal.remove(), 5000);
  }
}

// 2b. Emerald Sparkles & Green Hearts Shower for Vanshika's Eyes Tribute
function triggerEmeraldSparkles() {
  const emojis = ['💚', '✨', '❇️', '👸', '💚', '🌟'];
  for (let i = 0; i < 35; i++) {
    const spark = document.createElement('div');
    spark.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    spark.className = 'fixed z-50 text-xl md:text-2xl pointer-events-none select-none';
    spark.style.left = (Math.random() * 85 + 5) + 'vw';
    spark.style.top = (Math.random() * 80 + 10) + 'vh';
    spark.style.filter = 'drop-shadow(0 0 10px rgba(16, 185, 129, 0.8))';
    spark.style.transform = `scale(${Math.random() * 0.8 + 0.6}) rotate(${Math.random() * 40 - 20}deg)`;
    spark.style.transition = 'all 2.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
    spark.style.opacity = '1';
    document.body.appendChild(spark);

    requestAnimationFrame(() => {
      spark.style.transform = `translateY(-${Math.random() * 120 + 80}px) scale(${Math.random() * 0.5 + 1.2})`;
      spark.style.opacity = '0';
    });

    setTimeout(() => spark.remove(), 2600);
  }
}

// 3. Grand Fullscreen Cinematic Fireworks Engine
let fireworksAnimFrame = null;
let fireworksCanvas = null;
let fireworksCtx = null;
let fireworksParticles = [];
let fireworksRockets = [];
let floatingHearts = [];
let fireworksActive = false;

class CinematicRocket {
  constructor(w, h) {
    this.x = Math.random() * (w * 0.8) + (w * 0.1);
    this.y = h;
    this.targetY = Math.random() * (h * 0.45) + (h * 0.08);
    this.speed = Math.random() * 4 + 7;
    this.angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.2;
    this.color = ['#ffd700', '#ff3b77', '#f43f5e', '#a855f7', '#38bdf8', '#fbbf24', '#34d399'][Math.floor(Math.random() * 7)];
    this.trail = [];
  }
  update() {
    this.trail.push({ x: this.x, y: this.y, alpha: 1 });
    if (this.trail.length > 8) this.trail.shift();
    this.trail.forEach(t => t.alpha *= 0.85);

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    return this.y <= this.targetY;
  }
  draw(ctx) {
    this.trail.forEach(t => {
      ctx.save();
      ctx.globalAlpha = t.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class FireworkSpark {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 1.5;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.color = color;
    this.alpha = 1;
    this.decay = Math.random() * 0.02 + 0.012;
    this.gravity = 0.08;
    this.friction = 0.96;
    this.size = Math.random() * 2.5 + 1.5;
  }
  update() {
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
    return this.alpha <= 0;
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class CinematicHeart {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.reset();
    this.y = Math.random() * h;
  }
  reset() {
    this.x = Math.random() * this.w;
    this.y = this.h + 20;
    this.speedY = Math.random() * 1.5 + 0.8;
    this.amplitude = Math.random() * 30 + 10;
    this.frequency = Math.random() * 0.02 + 0.01;
    this.phase = Math.random() * Math.PI * 2;
    this.size = Math.random() * 18 + 12;
    this.alpha = Math.random() * 0.6 + 0.3;
    this.char = Math.random() > 0.4 ? '💖' : (Math.random() > 0.5 ? '🌹' : '✨');
  }
  update() {
    this.y -= this.speedY;
    this.phase += this.frequency;
    this.currX = this.x + Math.sin(this.phase) * this.amplitude;
    if (this.y < -30) this.reset();
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.font = `${this.size}px serif`;
    ctx.fillText(this.char, this.currX || this.x, this.y);
    ctx.restore();
  }
}

function initFireworksEngine() {
  fireworksCanvas = document.getElementById('anniv-fireworks-canvas');
  if (!fireworksCanvas) return;
  fireworksCtx = fireworksCanvas.getContext('2d');
  fireworksCanvas.width = window.innerWidth;
  fireworksCanvas.height = window.innerHeight;

  floatingHearts = [];
  for (let i = 0; i < 25; i++) {
    floatingHearts.push(new CinematicHeart(fireworksCanvas.width, fireworksCanvas.height));
  }
}

function launchRocketBurst(w, h) {
  if (fireworksRockets.length < 5) {
    fireworksRockets.push(new CinematicRocket(w, h));
  }
}

function explodeRocket(x, y, color) {
  const colors = [color, '#ffd700', '#ffffff', '#ff3b77', '#f43f5e', '#a855f7'];
  const count = 55;
  for (let i = 0; i < count; i++) {
    const c = colors[Math.floor(Math.random() * colors.length)];
    fireworksParticles.push(new FireworkSpark(x, y, c));
  }
}

function loopFireworks() {
  if (!fireworksActive || !fireworksCtx) return;
  const w = fireworksCanvas.width;
  const h = fireworksCanvas.height;

  fireworksCtx.clearRect(0, 0, w, h);

  if (Math.random() < 0.08) launchRocketBurst(w, h);

  for (let i = fireworksRockets.length - 1; i >= 0; i--) {
    const r = fireworksRockets[i];
    const exploded = r.update();
    r.draw(fireworksCtx);
    if (exploded) {
      explodeRocket(r.x, r.y, r.color);
      fireworksRockets.splice(i, 1);
    }
  }

  for (let i = fireworksParticles.length - 1; i >= 0; i--) {
    const p = fireworksParticles[i];
    const dead = p.update();
    p.draw(fireworksCtx);
    if (dead) fireworksParticles.splice(i, 1);
  }

  floatingHearts.forEach(heart => {
    heart.update();
    heart.draw(fireworksCtx);
  });

  fireworksAnimFrame = requestAnimationFrame(loopFireworks);
}

function playGrandCinematicAnniversaryAnimation() {
  if (!isAnniversaryActive()) {
    openAnniversarySurpriseModal();
    return;
  }
  const screen = document.getElementById('anniv-grand-cinematic-screen');
  if (!screen) return;

  screen.classList.remove('hidden');
  screen.classList.add('flex');
  fireworksActive = true;

  initFireworksEngine();
  if (fireworksAnimFrame) cancelAnimationFrame(fireworksAnimFrame);
  loopFireworks();

  triggerAnniversaryConfetti();

  if (typeof toggleRomanticMusic === 'function' && !isPlayingMusic) {
    toggleRomanticMusic();
  }
}

function dismissGrandCinematicScreen() {
  const screen = document.getElementById('anniv-grand-cinematic-screen');
  if (screen) {
    screen.classList.add('hidden');
    screen.classList.remove('flex');
  }
  fireworksActive = false;
  if (fireworksAnimFrame) cancelAnimationFrame(fireworksAnimFrame);
  if (fireworksCtx && fireworksCanvas) fireworksCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
  const isUserLoggedIn = (sessionStorage.getItem('chat_user_name') || localStorage.getItem('chat_user_name')) && 
                         (sessionStorage.getItem('chat_user_pin') || localStorage.getItem('_mv_auth_key'));
  if (!isUserLoggedIn && typeof openNameLoginModal === 'function') {
    setTimeout(openNameLoginModal, 300);
  }
}

function enterCelebrationFromCinematic() {
  dismissGrandCinematicScreen();
  sessionStorage.setItem('anniv_cinematic_played', 'true');
  const isUserLoggedIn = (sessionStorage.getItem('chat_user_name') || localStorage.getItem('chat_user_name')) && 
                         (sessionStorage.getItem('chat_user_pin') || localStorage.getItem('_mv_auth_key'));
  if (!isUserLoggedIn && typeof openNameLoginModal === 'function') {
    setTimeout(openNameLoginModal, 300);
  } else {
    setTimeout(() => {
      if (typeof openPrincessWelcomeModal === 'function') openPrincessWelcomeModal(true);
    }, 300);
  }
}
