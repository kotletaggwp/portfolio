(function () {
  const CONFIG = {
    color: '#000000ff',
    colorDark: '#ffffff',
    width: 1.5,
    maxPoints: 40,
    shrinkSpeed: 2,
    zIndex: 9999
  };
  if (window.matchMedia('(hover: none)').matches) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: String(CONFIG.zIndex)
  });
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const points = [];
  let lastMove = 0;
  window.addEventListener('mousemove', (e) => {
    points.push({ x: e.clientX, y: e.clientY });
    lastMove = performance.now();
  }, { passive: true });
  document.addEventListener('mouseleave', () => { lastMove = 0; });
  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const midX = (points[i].x + points[i + 1].x) / 2;
      const midY = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.strokeStyle = document.documentElement.dataset.theme === 'dark' ? CONFIG.colorDark : CONFIG.color;
    ctx.lineWidth = CONFIG.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  function tick(now) {
    if (document.body.classList.contains('cursor-line-off')) {
      points.length = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      requestAnimationFrame(tick);
      return;
    }
    const idle = now - lastMove > 16;
    if (points.length > CONFIG.maxPoints) {
      points.splice(0, Math.min(CONFIG.shrinkSpeed, points.length - CONFIG.maxPoints));
    } else if (idle && points.length > 0) {
      points.splice(0, CONFIG.shrinkSpeed);
    }
    draw();
    requestAnimationFrame(tick);
  }
  function init() {
    document.body.appendChild(canvas);
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(tick);
  }
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
