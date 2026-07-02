/**
 * <star-field> — the deep-space background (§4, §8).
 * Canvas 2D, pixel (square) stars for the brutalist grid feel. Ambient but
 * cheap and disciplined:
 *   - DPR capped (2 desktop / 1.5 mobile)
 *   - particle count scales with viewport area, hard-capped
 *   - pauses on hidden tab (visibilitychange) and if scrolled off-screen (IO)
 *   - reduced-motion  → single static frame, no rAF
 *   - saveData        → single static frame, no rAF
 *   - parallax only with a fine pointer (dropped on touch)
 *   - re-tints from --star / --star-warm on themechange
 */

type Star = {
  x: number;
  y: number;
  z: number;
  size: number;
  base: number;
  phase: number;
  tw: number;
  vx: number;
  vy: number;
  warm: boolean;
};

type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number };

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
const COARSE = matchMedia('(pointer: coarse)');

function saveData(): boolean {
  const c = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  return Boolean(c && c.saveData);
}

class StarField extends HTMLElement {
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private stars: Star[] = [];
  private raf = 0;
  private running = false;
  private onScreen = true;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private last = 0;
  private px = 0;
  private py = 0;
  private cx = 0;
  private cy = 0;
  private cool = '#c9d4ff';
  private warm = '#ffe9c7';
  private meteor: Meteor | null = null;
  private nextMeteor = 0;
  private io?: IntersectionObserver;

  private get isStatic(): boolean {
    return REDUCE.matches || saveData();
  }

  private onResize = () => this.resize();
  private onVis = () => (document.hidden ? this.stop() : this.maybeStart());
  private onTheme = () => this.readColors();
  private onPointer = (e: PointerEvent) => {
    this.px = e.clientX / this.w - 0.5;
    this.py = e.clientY / this.h - 0.5;
  };
  private onReduceChange = () => {
    this.stop();
    this.readColors();
    this.maybeStart();
  };
  // `stars` terminal easter egg — fling a shooting star on demand.
  private onBurst = () => {
    if (this.isStatic || this.meteor) return;
    const fromLeft = Math.random() < 0.5;
    this.meteor = {
      x: fromLeft ? -20 : this.w + 20,
      y: Math.random() * this.h * 0.4,
      vx: (fromLeft ? 1 : -1) * (8 + Math.random() * 4),
      vy: 3 + Math.random() * 2,
      life: 0,
      max: 60,
    };
    this.maybeStart();
  };

  connectedCallback() {
    this.canvas = document.createElement('canvas');
    this.appendChild(this.canvas);
    const ctx = this.canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    this.ctx = ctx;

    this.readColors();
    this.resize();

    window.addEventListener('resize', this.onResize, { passive: true });
    document.addEventListener('visibilitychange', this.onVis);
    window.addEventListener('themechange', this.onTheme);
    REDUCE.addEventListener('change', this.onReduceChange);
    window.addEventListener('console:stars', this.onBurst);
    if (!COARSE.matches) window.addEventListener('pointermove', this.onPointer, { passive: true });

    this.io = new IntersectionObserver((entries) => {
      this.onScreen = entries[0]?.isIntersecting ?? true;
      this.onScreen ? this.maybeStart() : this.stop();
    });
    this.io.observe(this);

    this.maybeStart();
  }

  disconnectedCallback() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVis);
    window.removeEventListener('themechange', this.onTheme);
    window.removeEventListener('console:stars', this.onBurst);
    REDUCE.removeEventListener('change', this.onReduceChange);
    window.removeEventListener('pointermove', this.onPointer);
    this.io?.disconnect();
  }

  private readColors() {
    const cs = getComputedStyle(document.documentElement);
    this.cool = cs.getPropertyValue('--star').trim() || this.cool;
    this.warm = cs.getPropertyValue('--star-warm').trim() || this.warm;
    if (this.isStatic && this.ctx) this.render(0);
  }

  private resize() {
    const mobile = COARSE.matches || window.innerWidth <= 720;
    this.dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.seed(mobile);
    if (!this.running) this.render(0);
  }

  private seed(mobile: boolean) {
    const count = Math.max(24, Math.min(mobile ? 130 : 240, Math.round((this.w * this.h) / (mobile ? 15000 : 8500))));
    this.stars = Array.from({ length: count }, () => {
      const z = 0.25 + Math.random() * 0.75;
      return {
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        z,
        size: z > 0.82 ? 2 : 1,
        base: 0.22 + z * 0.6,
        phase: Math.random() * Math.PI * 2,
        tw: 0.4 + Math.random() * 1.2,
        vx: -(z * 0.06),
        vy: z * 0.015,
        warm: Math.random() < 0.08,
      };
    });
  }

  private maybeStart() {
    if (this.isStatic) {
      this.render(0);
      return;
    }
    if (this.running || document.hidden || !this.onScreen) return;
    this.running = true;
    this.last = 0;
    this.nextMeteor = performance.now() / 1000 + 4 + Math.random() * 8;
    this.raf = requestAnimationFrame(this.loop);
  }

  private stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private loop = (t: number) => {
    if (!this.running) return;
    const dt = this.last ? Math.min(3, (t - this.last) / 16.6667) : 1;
    this.last = t;
    this.render(dt);
    this.raf = requestAnimationFrame(this.loop);
  };

  private render(dt: number) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    const moving = !this.isStatic && dt > 0;
    this.cx += (this.px - this.cx) * 0.05;
    this.cy += (this.py - this.cy) * 0.05;
    const now = performance.now() / 1000;

    for (const s of this.stars) {
      if (moving) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < -2) s.x = this.w + 2;
        if (s.y > this.h + 2) s.y = -2;
      }
      const tw = this.isStatic ? 1 : 0.6 + 0.4 * Math.sin(now * s.tw + s.phase);
      const ox = this.cx * s.z * 24;
      const oy = this.cy * s.z * 24;
      ctx.globalAlpha = Math.min(1, s.base * tw);
      ctx.fillStyle = s.warm ? this.warm : this.cool;
      ctx.fillRect(Math.round(s.x + ox), Math.round(s.y + oy), s.size, s.size);
    }
    ctx.globalAlpha = 1;

    if (moving) this.updateMeteor(dt, now);
  }

  private updateMeteor(dt: number, now: number) {
    if (!this.meteor) {
      if (now >= this.nextMeteor) {
        const fromLeft = Math.random() < 0.5;
        this.meteor = {
          x: fromLeft ? -20 : this.w + 20,
          y: Math.random() * this.h * 0.45,
          vx: (fromLeft ? 1 : -1) * (6 + Math.random() * 4),
          vy: 2.5 + Math.random() * 2,
          life: 0,
          max: 46 + Math.random() * 34,
        };
      }
      return;
    }
    const m = this.meteor;
    const ctx = this.ctx;
    ctx.globalAlpha = Math.max(0, 1 - m.life / m.max) * 0.65;
    ctx.strokeStyle = this.cool;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.lineTo(m.x - m.vx * 1.6, m.y - m.vy * 1.6);
    ctx.stroke();
    ctx.globalAlpha = 1;

    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.life += dt;
    if (m.life >= m.max || m.x < -30 || m.x > this.w + 30 || m.y > this.h + 30) {
      this.meteor = null;
      this.nextMeteor = now + 7 + Math.random() * 11;
    }
  }
}

if (!customElements.get('star-field')) {
  customElements.define('star-field', StarField);
}

export {};
