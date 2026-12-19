import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  NgZone,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';

/** Stars per square CSS pixel (0.00012 ≈ 12 stars per 100k px² — ultra-sparse). */
export const STAR_DENSITY = 0.00012;

/** Maximum opacity for the brightest pinpoint stars (0..1). */
export const MAX_OPACITY = 0.7;

/** Toggle slow 4s–8s twinkle animation on ~10% of brighter stars. */
export const TWINKLE_ENABLED = true;

/** Toggle subtle occasional shooting stars across visible middle sections. */
export const SHOOTING_STARS_ENABLED = true;
export const SHOOTING_STAR_MIN_INTERVAL_MS = 1000;
export const SHOOTING_STAR_MAX_INTERVAL_MS = 2000;
export const SHOOTING_STAR_DURATION_MS = 1000;

const TILE_SIZE = 256;
const BASE_SEED = 91373;
const MAX_CANVAS_DIM = 8192;
const TWINKLE_FRAME_MS = 33; // ~30fps for slow twinkle; 60fps while a shooting star is active

interface Star {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly baseOpacity: number;
  readonly isPinpoint: boolean;
  readonly twinkle: boolean;
  readonly periodMs: number;
  readonly phase: number;
}

interface ShootingStar {
  readonly startX: number;
  readonly startY: number;
  readonly dirX: number;
  readonly dirY: number;
  readonly distance: number;
  readonly tailLength: number;
  readonly strokeWidth: number;
  readonly maxOpacity: number;
  readonly startTime: number;
  readonly durationMs: number;
}

/** Deterministic integer hash -> Mulberry32 PRNG per spatial tile so resize never moves stars. */
function tileRng(tileX: number, tileY: number): () => number {
  let state = (BASE_SEED ^ Math.imul(tileX + 1, 374761393) ^ Math.imul(tileY + 1, 668265263)) >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

@Component({
  selector: 'app-starfield-canvas',
  standalone: true,
  templateUrl: './starfield-canvas.html',
  styleUrl: './starfield-canvas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StarfieldCanvas {
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('canvas', { static: true })
  private canvasRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('host', { static: true })
  private hostRef!: ElementRef<HTMLElement>;

  private stars: Star[] = [];
  private cssWidth = 0;
  private cssHeight = 0;
  private rafId: number | null = null;
  private lastDrawTime = 0;
  private resizeObserver: ResizeObserver | null = null;

  private activeShootingStar: ShootingStar | null = null;
  private nextShootingStarAt = 0;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      const host = this.hostRef.nativeElement;

      const handleVisibility = (): void => {
        if (document.hidden) {
          this.activeShootingStar = null;
          this.stopAnimation();
        } else if (this.shouldRunLoop()) {
          this.scheduleNextShootingStar(performance.now());
          this.startAnimation();
        }
      };

      this.ngZone.runOutsideAngular(() => {
        this.resizeAndBuild();

        if (typeof ResizeObserver !== 'undefined') {
          this.resizeObserver = new ResizeObserver(() => this.resizeAndBuild());
          this.resizeObserver.observe(host);
        }

        document.addEventListener('visibilitychange', handleVisibility);

        if (this.shouldRunLoop()) {
          this.scheduleNextShootingStar(performance.now());
          this.startAnimation();
        }
      });

      this.destroyRef.onDestroy(() => {
        this.activeShootingStar = null;
        this.stopAnimation();
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        document.removeEventListener('visibilitychange', handleVisibility);
      });
    });
  }

  private resizeAndBuild(): void {
    const host = this.hostRef.nativeElement;
    const canvas = this.canvasRef.nativeElement;
    const rect = host.getBoundingClientRect();
    const width = Math.ceil(rect.width);
    const height = Math.ceil(rect.height);
    if (width <= 0 || height <= 0) return;

    this.cssWidth = width;
    this.cssHeight = height;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backingWidth = Math.min(Math.round(width * dpr), MAX_CANVAS_DIM);
    const backingHeight = Math.min(Math.round(height * dpr), MAX_CANVAS_DIM);

    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }

    this.stars = this.generateTileStars(width, height);
    this.draw(performance.now());
  }

  private generateTileStars(width: number, height: number): Star[] {
    const cols = Math.ceil(width / TILE_SIZE);
    const rows = Math.ceil(height / TILE_SIZE);
    const expectedPerTile = TILE_SIZE * TILE_SIZE * STAR_DENSITY;
    const baseCount = Math.floor(expectedPerTile);
    const fractional = expectedPerTile - baseCount;

    const result: Star[] = [];

    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        const rng = tileRng(tx, ty);
        const count = baseCount + (rng() < fractional ? 1 : 0);

        for (let i = 0; i < count; i++) {
          const x = tx * TILE_SIZE + rng() * TILE_SIZE;
          const y = ty * TILE_SIZE + rng() * TILE_SIZE;
          if (x > width || y > height) continue;

          // ~25% sharper pinpoint stars (1px–1.5px, 35%–70% opacity), ~75% tiny dust specks (0.6px–1px, 10%–28%)
          const isPinpoint = rng() < 0.25;
          const size = isPinpoint ? 1 + rng() * 0.5 : 0.6 + rng() * 0.4;
          const rawOpacity = isPinpoint
            ? 0.35 + rng() * Math.max(0, MAX_OPACITY - 0.35)
            : 0.1 + rng() * 0.18;
          const baseOpacity = Math.min(rawOpacity, MAX_OPACITY);

          // Gently twinkle only ~10% of the brighter pinpoint stars over 4s–8s
          const twinkle = TWINKLE_ENABLED && isPinpoint && rng() < 0.1;
          const periodMs = 4000 + rng() * 4000;
          const phase = rng() * Math.PI * 2;

          result.push({
            x,
            y,
            size,
            baseOpacity,
            isPinpoint,
            twinkle,
            periodMs,
            phase,
          });
        }
      }
    }

    return result;
  }

  private draw(now: number): void {
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx || this.cssWidth <= 0 || this.cssHeight <= 0) return;

    const scaleX = canvas.width / this.cssWidth;
    const scaleY = canvas.height / this.cssHeight;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);

    const animateTwinkle = this.shouldAnimateTwinkle();

    ctx.fillStyle = '#ffffff';
    for (const star of this.stars) {
      let alpha = star.baseOpacity;
      if (animateTwinkle && star.twinkle) {
        const wave = 0.5 + 0.5 * Math.sin((now / star.periodMs) * Math.PI * 2 + star.phase);
        alpha = star.baseOpacity * (0.35 + 0.65 * wave);
      }

      ctx.globalAlpha = alpha;
      if (star.isPinpoint) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(star.x, star.y, star.size, star.size);
      }
    }

    ctx.globalAlpha = 1;

    if (this.shouldAnimateShootingStars()) {
      this.updateAndDrawShootingStar(ctx, now);
    }
  }

  private updateAndDrawShootingStar(ctx: CanvasRenderingContext2D, now: number): void {
    if (!this.activeShootingStar) {
      if (now >= this.nextShootingStarAt) {
        this.activeShootingStar = this.spawnShootingStar(now);
        if (!this.activeShootingStar) {
          this.scheduleNextShootingStar(now);
        }
      }
      return;
    }

    const s = this.activeShootingStar;
    const elapsed = now - s.startTime;
    const progress = elapsed / s.durationMs;

    if (progress >= 1) {
      this.activeShootingStar = null;
      this.scheduleNextShootingStar(now);
      return;
    }

    // Smooth ease-out travel with gentle fade-in (0..18%) and fade-out (62%..100%)
    const easedTravel = 1 - Math.pow(1 - progress, 1.4);
    const travel = s.distance * easedTravel;
    const headX = s.startX + s.dirX * travel;
    const headY = s.startY + s.dirY * travel;

    const currentTail = Math.min(s.tailLength, travel);
    const tailX = headX - s.dirX * currentTail;
    const tailY = headY - s.dirY * currentTail;

    const fadeIn = smoothstep(0, 0.18, progress);
    const fadeOut = 1 - smoothstep(0.62, 1, progress);
    const headOpacity = s.maxOpacity * fadeIn * fadeOut;

    if (headOpacity <= 0.005 || currentTail <= 1) return;

    const gradient = ctx.createLinearGradient(headX, headY, tailX, tailY);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${headOpacity.toFixed(3)})`);
    gradient.addColorStop(0.3, `rgba(255, 255, 255, ${(headOpacity * 0.45).toFixed(3)})`);
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.save();
    ctx.strokeStyle = gradient;
    ctx.lineWidth = s.strokeWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    // Crisp pinpoint head
    ctx.fillStyle = `rgba(255, 255, 255, ${headOpacity.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(headX, headY, s.strokeWidth * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private spawnShootingStar(now: number): ShootingStar | null {
    if (document.hidden || this.cssWidth <= 0 || this.cssHeight <= 0) return null;

    // Intersect middle-section bounds with the viewport so the streak spawns in view
    const rect = this.hostRef.nativeElement.getBoundingClientRect();
    const vh = window.innerHeight || 0;
    const visibleTop = Math.max(80, -rect.top + 40);
    const visibleBottom = Math.min(this.cssHeight - 120, vh - rect.top - 80);
    const visibleSpan = visibleBottom - visibleTop;
    if (visibleSpan < 100) return null;

    const goingRight = Math.random() < 0.5;
    const angleDeg = 25 + Math.random() * 10; // gentle 25°–35° downward angle
    const angleRad = (angleDeg * Math.PI) / 180;
    const dirX = (goingRight ? 1 : -1) * Math.cos(angleRad);
    const dirY = Math.sin(angleRad);

    const startX = goingRight
      ? this.cssWidth * (0.08 + Math.random() * 0.55)
      : this.cssWidth * (0.37 + Math.random() * 0.55);
    const startY = visibleTop + Math.random() * visibleSpan * 0.65;

    const distance = 220 + Math.random() * 140;
    const tailLength = 80 + Math.random() * 60; // 80px–140px
    const strokeWidth = 1 + Math.random() * 0.5; // 1px–1.5px
    const maxOpacity = 0.65 + Math.random() * 0.2; // 0.65–0.85
    const durationMs = SHOOTING_STAR_DURATION_MS * (0.85 + Math.random() * 0.3);

    return {
      startX,
      startY,
      dirX,
      dirY,
      distance,
      tailLength,
      strokeWidth,
      maxOpacity,
      startTime: now,
      durationMs,
    };
  }

  private scheduleNextShootingStar(now: number): void {
    const min = Math.min(SHOOTING_STAR_MIN_INTERVAL_MS, SHOOTING_STAR_MAX_INTERVAL_MS);
    const max = Math.max(SHOOTING_STAR_MIN_INTERVAL_MS, SHOOTING_STAR_MAX_INTERVAL_MS);
    this.nextShootingStarAt = now + min + Math.random() * (max - min);
  }

  private startAnimation(): void {
    if (this.rafId !== null) return;
    this.lastDrawTime = 0;

    const loop = (now: number): void => {
      const interval = this.activeShootingStar ? 0 : TWINKLE_FRAME_MS;
      if (now - this.lastDrawTime >= interval) {
        this.lastDrawTime = now;
        this.draw(now);
      }
      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  private stopAnimation(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private shouldAnimateTwinkle(): boolean {
    return TWINKLE_ENABLED && !this.prefersReducedMotion();
  }

  private shouldAnimateShootingStars(): boolean {
    return SHOOTING_STARS_ENABLED && !this.prefersReducedMotion();
  }

  private shouldRunLoop(): boolean {
    return this.shouldAnimateTwinkle() || this.shouldAnimateShootingStars();
  }
}
