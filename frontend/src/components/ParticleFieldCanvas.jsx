import { useEffect, useRef } from 'react';

const ParticleFieldCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const parent = canvas.parentElement || document.body;

    const isDarkMode = () => document.documentElement.classList.contains('dark');

    // ====== Config ======
    const CONFIG = {
      baseDensity: 0.05,
      maxSpeed: 0.5,
      radius: [1.0, 2.0],
      linkDist: 90,
      linkAlpha: 0.16,
      mouseInfluence: 100,
      repelStrength: 0.3,
      clickBurst: 100,
      colorParticleDark: '#c9e7ff',
      colorLinkDark: '#7dd3fc',
      colorParticleLight: '#0284c7',
      colorLinkLight: '#38bdf8'
    };

    let DPR = 1.0;
    let W = 0,
      H = 0;
    let isRunning = true;
    let isVisible = true;
    let animationFrameId;

    let particles = [];
    let targetCount = 0;

    function rand(min, max) {
      return Math.random() * (max - min) + min;
    }
    function clamp(v, a, b) {
      return Math.max(a, Math.min(b, v));
    }

    class Particle {
      constructor() {
        this.reset(true);
      }
      reset(randomPos = false) {
        this.x = randomPos ? rand(0, W) : Math.random() < 0.5 ? 0 : W;
        this.y = randomPos ? rand(0, H) : rand(0, H);
        const ang = rand(0, Math.PI * 2);
        const speed = rand(0.05, CONFIG.maxSpeed);
        this.vx = Math.cos(ang) * speed;
        this.vy = Math.sin(ang) * speed;
        this.r = rand(CONFIG.radius[0], CONFIG.radius[1]);
      }
      step(mx, my) {
        if (mx !== null && my !== null) {
          const dx = this.x - mx;
          const dy = this.y - my;
          const d2 = dx * dx + dy * dy;
          const r = CONFIG.mouseInfluence;
          if (d2 < r * r) {
            const d = Math.sqrt(d2) || 0.001;
            const ux = dx / d;
            const uy = dy / d;
            const strength = CONFIG.repelStrength;
            this.vx += ux * strength * (1 - d / r);
            this.vy += uy * strength * (1 - d / r);
          }
        }

        const sp = Math.hypot(this.vx, this.vy);
        const maxSp = CONFIG.maxSpeed;
        if (sp > maxSp) {
          this.vx *= maxSp / sp;
          this.vy *= maxSp / sp;
        }

        this.x += this.vx;
        this.y += this.vy;

        if (this.x < -30) this.x = W + 30;
        if (this.x > W + 30) this.x = -30;
        if (this.y < -30) this.y = H + 30;
        if (this.y > H + 30) this.y = -30;
      }
      draw(dark) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = dark ? CONFIG.colorParticleDark : CONFIG.colorParticleLight;
        ctx.globalAlpha = dark ? 0.9 : 0.85;
        ctx.fill();
      }
    }

    function computeParticlesCount() {
      const area = W * H;
      const per10k = CONFIG.baseDensity;
      targetCount = Math.round(per10k * (area / 10000));
      targetCount = clamp(targetCount, 25, 55);
      if (particles.length < targetCount) {
        const add = targetCount - particles.length;
        for (let i = 0; i < add; i++) particles.push(new Particle());
      } else if (particles.length > targetCount) {
        particles.length = targetCount;
      }
    }

    function resize() {
      const rect = parent.getBoundingClientRect();
      const cssW = rect.width || window.innerWidth;
      const cssH = rect.height || window.innerHeight;
      W = canvas.width = cssW;
      H = canvas.height = cssH;
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      computeParticlesCount();
    }

    const mouse = { x: null, y: null, down: false };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const handleMouseDown = () => {
      mouse.down = true;
    };

    const handleMouseUp = () => {
      mouse.down = false;
    };

    const handleClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - mx;
        const dy = p.y - my;
        const d2 = dx * dx + dy * dy;
        const r = CONFIG.mouseInfluence;
        if (d2 < r * r) {
          const d = Math.sqrt(d2) || 0.001;
          const ux = dx / d;
          const uy = dy / d;
          p.vx += ux * (CONFIG.clickBurst / 100);
          p.vy += uy * (CONFIG.clickBurst / 100);
        }
      }
    };

    function drawLinks(dark) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = dark ? CONFIG.colorLinkDark : CONFIG.colorLinkLight;
      const len = particles.length;
      for (let i = 0; i < len; i++) {
        const a = particles[i];
        for (let j = i + 1; j < len; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > CONFIG.linkDist || Math.abs(dy) > CONFIG.linkDist) continue;
          const dist = Math.hypot(dx, dy);
          if (dist < CONFIG.linkDist) {
            const alpha = CONFIG.linkAlpha * (1 - dist / CONFIG.linkDist);
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop() {
      if (!isRunning || !isVisible) {
        animationFrameId = null;
        return;
      }
      ctx.clearRect(0, 0, W, H);
      const dark = isDarkMode();

      for (let i = 0; i < particles.length; i++) {
        particles[i].step(mouse.x, mouse.y);
      }

      drawLinks(dark);

      for (let i = 0; i < particles.length; i++) {
        particles[i].draw(dark);
      }

      animationFrameId = requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !animationFrameId) {
          animationFrameId = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    resize();
    for (let i = 0; i < 40; i++) particles.push(new Particle());
    computeParticlesCount();
    loop();

    parent.addEventListener('mousemove', handleMouseMove, { passive: true });
    parent.addEventListener('mouseleave', handleMouseLeave);
    parent.addEventListener('mousedown', handleMouseDown);
    parent.addEventListener('mouseup', handleMouseUp);
    parent.addEventListener('click', handleClick);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      isRunning = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      parent.removeEventListener('mousemove', handleMouseMove);
      parent.removeEventListener('mouseleave', handleMouseLeave);
      parent.removeEventListener('mousedown', handleMouseDown);
      parent.removeEventListener('mouseup', handleMouseUp);
      parent.removeEventListener('click', handleClick);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="bg"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        zIndex: 1
      }}
    />
  );
};

export default ParticleFieldCanvas;
