import { useEffect, useRef } from 'react';

const TentaclesCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const c = canvas.getContext('2d');
    if (!c) return;

    const parent = canvas.parentElement || document.body;

    let w = (canvas.width = parent.clientWidth || window.innerWidth);
    let h = (canvas.height = parent.clientHeight || window.innerHeight);

    let mouse = { x: false, y: false };
    let last_mouse = {};
    let isRunning = true;
    let animationFrameId;

    function dist(p1x, p1y, p2x, p2y) {
      return Math.sqrt(Math.pow(p2x - p1x, 2) + Math.pow(p2y - p1y, 2));
    }

    class Segment {
      constructor(parentObj, l, a, first) {
        this.first = first;
        if (first) {
          this.pos = {
            x: parentObj.x,
            y: parentObj.y
          };
        } else {
          this.pos = {
            x: parentObj.nextPos.x,
            y: parentObj.nextPos.y
          };
        }
        this.l = l;
        this.ang = a;
        this.nextPos = {
          x: this.pos.x + this.l * Math.cos(this.ang),
          y: this.pos.y + this.l * Math.sin(this.ang)
        };
      }
      update(t) {
        this.ang = Math.atan2(t.y - this.pos.y, t.x - this.pos.x);
        this.pos.x = t.x + this.l * Math.cos(this.ang - Math.PI);
        this.pos.y = t.y + this.l * Math.sin(this.ang - Math.PI);
        this.nextPos.x = this.pos.x + this.l * Math.cos(this.ang);
        this.nextPos.y = this.pos.y + this.l * Math.sin(this.ang);
      }
      fallback(t) {
        this.pos.x = t.x;
        this.pos.y = t.y;
        this.nextPos.x = this.pos.x + this.l * Math.cos(this.ang);
        this.nextPos.y = this.pos.y + this.l * Math.sin(this.ang);
      }
      show() {
        c.lineTo(this.nextPos.x, this.nextPos.y);
      }
    }

    class Tentacle {
      constructor(x, y, l, n, a) {
        this.x = x;
        this.y = y;
        this.l = l;
        this.n = n;
        this.t = {};
        this.rand = Math.random();
        this.segments = [new Segment(this, this.l / this.n, 0, true)];
        for (let i = 1; i < this.n; i++) {
          this.segments.push(
            new Segment(this.segments[i - 1], this.l / this.n, 0, false)
          );
        }
      }
      move(last_target, target) {
        this.angle = Math.atan2(target.y - this.y, target.x - this.x);
        this.dt = dist(last_target.x, last_target.y, target.x, target.y) + 5;
        this.t = {
          x: target.x - 0.8 * this.dt * Math.cos(this.angle),
          y: target.y - 0.8 * this.dt * Math.sin(this.angle)
        };
        if (this.t.x) {
          this.segments[this.n - 1].update(this.t);
        } else {
          this.segments[this.n - 1].update(target);
        }
        for (let i = this.n - 2; i >= 0; i--) {
          this.segments[i].update(this.segments[i + 1].pos);
        }
        if (
          dist(this.x, this.y, target.x, target.y) <=
          this.l + dist(last_target.x, last_target.y, target.x, target.y)
        ) {
          this.segments[0].fallback({ x: this.x, y: this.y });
          for (let i = 1; i < this.n; i++) {
            this.segments[i].fallback(this.segments[i - 1].nextPos);
          }
        }
      }
      show(target, dark) {
        if (dist(this.x, this.y, target.x, target.y) <= this.l) {
          c.globalCompositeOperation = dark ? 'lighter' : 'source-over';
          c.beginPath();
          c.lineTo(this.x, this.y);
          for (let i = 0; i < this.n; i++) {
            this.segments[i].show();
          }
          if (dark) {
            c.strokeStyle =
              'hsl(' +
              (this.rand * 60 + 180) +
              ',100%,' +
              (this.rand * 60 + 25) +
              '%)';
          } else {
            c.strokeStyle =
              'hsl(' +
              (this.rand * 60 + 220) +
              ',85%,' +
              (this.rand * 25 + 40) +
              '%)';
          }
          c.lineWidth = this.rand * 2.2 + 0.6;
          c.lineCap = 'round';
          c.lineJoin = 'round';
          c.stroke();
          c.globalCompositeOperation = 'source-over';
        }
      }
      show2(target, dark) {
        c.beginPath();
        if (dist(this.x, this.y, target.x, target.y) <= this.l) {
          c.arc(this.x, this.y, 2 * this.rand + 1, 0, 2 * Math.PI);
          c.fillStyle = dark ? 'white' : '#6d28d9';
        } else {
          c.arc(this.x, this.y, this.rand * 2, 0, 2 * Math.PI);
          c.fillStyle = dark ? 'darkcyan' : '#0284c7';
        }
        c.fill();
      }
    }

    const maxl = 320;
    const minl = 60;
    const n = 18;
    const numt = 300;
    let tent = [];
    let clicked = false;
    let target = { x: w / 2, y: h / 2 };
    let last_target = { x: w / 2, y: h / 2 };
    let t = 0;
    const q = 10;

    const initTentacles = () => {
      tent = [];
      for (let i = 0; i < numt; i++) {
        tent.push(
          new Tentacle(
            Math.random() * w,
            Math.random() * h,
            Math.random() * (maxl - minl) + minl,
            n,
            Math.random() * 2 * Math.PI
          )
        );
      }
    };

    initTentacles();

    function draw(dark) {
      if (mouse.x !== false && mouse.y !== false) {
        target.errx = mouse.x - target.x;
        target.erry = mouse.y - target.y;
      } else {
        target.errx =
          w / 2 +
          ((h / 2 - q) *
            Math.sqrt(2) *
            Math.cos(t)) /
            (Math.pow(Math.sin(t), 2) + 1) -
          target.x;
        target.erry =
          h / 2 +
          ((h / 2 - q) *
            Math.sqrt(2) *
            Math.cos(t)) /
            (Math.pow(Math.sin(t), 2) + 1) -
          target.y;
      }

      target.x += target.errx / 10;
      target.y += target.erry / 10;

      t += 0.01;

      c.beginPath();
      c.arc(
        target.x,
        target.y,
        dist(last_target.x, last_target.y, target.x, target.y) + 5,
        0,
        2 * Math.PI
      );
      c.fillStyle = dark ? 'hsl(210,100%,80%)' : 'hsl(250,90%,60%)';
      c.fill();

      for (let i = 0; i < numt; i++) {
        tent[i].move(last_target, target);
        tent[i].show2(target, dark);
      }
      for (let i = 0; i < numt; i++) {
        tent[i].show(target, dark);
      }
      last_target.x = target.x;
      last_target.y = target.y;
    }

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      last_mouse.x = mouse.x;
      last_mouse.y = mouse.y;

      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = false;
      mouse.y = false;
    };

    const handleMouseDown = () => {
      clicked = true;
    };

    const handleMouseUp = () => {
      clicked = false;
    };

    const handleResize = () => {
      const rect = parent.getBoundingClientRect();
      const newW = rect.width || window.innerWidth;
      const newH = rect.height || window.innerHeight;
      if (newW !== w || newH !== h) {
        w = canvas.width = newW;
        h = canvas.height = newH;
        initTentacles();
      }
    };

    parent.addEventListener('mousemove', handleMouseMove, { passive: true });
    parent.addEventListener('mouseleave', handleMouseLeave);
    parent.addEventListener('mousedown', handleMouseDown);
    parent.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('resize', handleResize, { passive: true });

    let isVisible = true;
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

    const isDarkMode = () => document.documentElement.classList.contains('dark');

    const loop = () => {
      if (!isRunning || !isVisible) {
        animationFrameId = null;
        return;
      }
      const dark = isDarkMode();
      if (dark) {
        c.fillStyle = 'rgba(15, 18, 28, 1)';
      } else {
        c.fillStyle = 'rgba(237, 244, 252, 1)';
      }
      c.fillRect(0, 0, w, h);
      draw(dark);
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      parent.removeEventListener('mousemove', handleMouseMove);
      parent.removeEventListener('mouseleave', handleMouseLeave);
      parent.removeEventListener('mousedown', handleMouseDown);
      parent.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="canvas"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        display: 'block',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0
      }}
    />
  );
};

export default TentaclesCanvas;
