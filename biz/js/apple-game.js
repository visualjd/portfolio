(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const livesEl = document.getElementById('lives');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');
  const messageEl = document.getElementById('message');

  let apples = [];
  let lastTime = 0;
  let spawnTimer = 0;
  let spawnInterval = 800; // ms
  let score = 0;
  let lives = 3;
  let running = false;
  let rafId = null;

  function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 480;
    canvas.width = Math.floor(w * ratio);
    canvas.height = Math.floor(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function spawnApple() {
    const x = Math.random() * (canvas.width / (window.devicePixelRatio || 1) - 40) + 20;
    const r = 18 + Math.random() * 12;
    const speed = 60 + Math.random() * 80; // pixels/sec
    apples.push({ x, y: -r, r, speed, id: Date.now() + Math.random() });
  }

  function update(dt) {
    if (!running) return;
    spawnTimer += dt;
    if (spawnTimer > spawnInterval) {
      spawnTimer = 0;
      spawnApple();
    }

    for (let i = apples.length - 1; i >= 0; i--) {
      const a = apples[i];
      a.y += (a.speed * dt) / 1000;
      if (a.y - a.r > canvas.height / (window.devicePixelRatio || 1)) {
        apples.splice(i, 1);
        loseLife();
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // background
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // draw apples
    apples.forEach((a) => {
      // shadow
      ctx.beginPath();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.ellipse(a.x + 6, a.y + a.r + 6, a.r * 0.8, a.r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // apple body
      ctx.beginPath();
      const grad = ctx.createRadialGradient(a.x - a.r / 3, a.y - a.r / 2, 2, a.x, a.y, a.r);
      grad.addColorStop(0, '#fff1f0');
      grad.addColorStop(0.2, '#ff7b7b');
      grad.addColorStop(1, '#d32f2f');
      ctx.fillStyle = grad;
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      // stem
      ctx.beginPath();
      ctx.strokeStyle = '#4b3b2b';
      ctx.lineWidth = 3;
      ctx.moveTo(a.x + a.r * 0.2, a.y - a.r * 0.8);
      ctx.lineTo(a.x + a.r * 0.2, a.y - a.r * 1.25);
      ctx.stroke();
    });
  }

  function frame(t) {
    if (!lastTime) lastTime = t;
    const dt = t - lastTime;
    lastTime = t;
    update(dt);
    draw();
    rafId = requestAnimationFrame(frame);
  }

  function startGame() {
    apples = [];
    score = 0;
    lives = 3;
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    spawnTimer = 0;
    running = true;
    messageEl.hidden = true;
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  function endGame() {
    running = false;
    messageEl.hidden = false;
    messageEl.textContent = 'Game Over — Your score: ' + score;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function loseLife() {
    lives -= 1;
    livesEl.textContent = lives;
    if (lives <= 0) endGame();
  }

  function handleClick(e) {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left);
    const my = (e.clientY - rect.top);

    for (let i = apples.length - 1; i >= 0; i--) {
      const a = apples[i];
      const dx = mx - a.x;
      const dy = my - a.y;
      if (dx * dx + dy * dy <= a.r * a.r) {
        // hit
        apples.splice(i, 1);
        score += 10;
        scoreEl.textContent = score;
        // small pop effect (temporary)
        flashPoint(a.x, a.y);
        return;
      }
    }
  }

  function flashPoint(x, y) {
    const t0 = performance.now();
    const dur = 300;
    function f(t) {
      const p = (t - t0) / dur;
      if (p > 1) return;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.beginPath();
      ctx.fillStyle = '#ffffff';
      ctx.arc(x, y, 8 + 20 * p, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  canvas.addEventListener('click', handleClick);
  window.addEventListener('resize', resizeCanvas);

  startBtn.addEventListener('click', () => {
    startGame();
  });
  restartBtn.addEventListener('click', () => {
    startGame();
  });

  // initial setup
  resizeCanvas();
  // draw an initial frame
  draw();
})();
