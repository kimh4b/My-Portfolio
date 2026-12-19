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
  signal,
  ViewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight } from '@lucide/angular';
import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';

/** Target spotlight radius in CSS pixels when hovered/revealed. */
const SPOTLIGHT_RADIUS_PX = 130;

/** 60fps-normalized lerp factors (0..1, higher = faster response). */
const POSITION_LERP = 0.2;
const RADIUS_OPEN_LERP = 0.16;
const RADIUS_CLOSE_LERP = 0.14;

/** Normalized face center (0..1) shared by kimhab.png and Spider-Man.png. */
const FACE_CENTER_X = 0.5;
const FACE_CENTER_Y = 0.21;

interface TouchTrackingState {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startTime: number;
  moved: boolean;
  inFaceBounds: boolean;
  wasToggledOnStart: boolean;
}

@Component({
  selector: 'app-about-preview',
  standalone: true,
  imports: [RouterLink, LucideArrowRight, SectionHeading],
  templateUrl: './about-preview.html',
  styleUrl: './about-preview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPreview {
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('portraitStage', { static: true })
  private portraitStageRef!: ElementRef<HTMLElement>;

  /** Tracks tap/keyboard toggle state for aria-pressed. */
  protected readonly isTouchRevealed = signal(false);

  private currentX = 0;
  private currentY = 0;
  private currentR = 0;

  private targetX = 0;
  private targetY = 0;
  private targetR = 0;

  private rafId: number | null = null;
  private lastFrameTime = 0;
  private touchState: TouchTrackingState | null = null;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      const stage = this.portraitStageRef.nativeElement;

      // Prevent vertical scroll hijack ONLY while actively dragging inside face bounds
      const handleTouchMove = (event: TouchEvent): void => {
        if (this.touchState?.inFaceBounds && event.cancelable) {
          event.preventDefault();
        }
      };

      this.ngZone.runOutsideAngular(() => {
        stage.addEventListener('touchmove', handleTouchMove, { passive: false });
      });

      this.destroyRef.onDestroy(() => {
        stage.removeEventListener('touchmove', handleTouchMove);
        this.stopLoop();
      });
    });
  }

  protected onPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'touch' || !isPlatformBrowser(this.platformId)) return;

    const stage = this.portraitStageRef.nativeElement;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (this.isTouchRevealed()) {
      this.isTouchRevealed.set(false);
    }

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.targetX = x;
    this.targetY = y;
    this.targetR = this.computeRadius(rect.width);

    // If opening from idle, anchor directly under entry cursor so it blooms in place
    if (this.currentR < 0.5) {
      this.currentX = x;
      this.currentY = y;
      this.writeCssVars(stage, x, y, this.currentR);
    }

    stage.classList.add('is-active');
    this.commitOrAnimate(stage);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const stage = this.portraitStageRef.nativeElement;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (event.pointerType === 'touch') {
      if (!this.touchState || this.touchState.pointerId !== event.pointerId) return;

      const travel = Math.hypot(
        event.clientX - this.touchState.startClientX,
        event.clientY - this.touchState.startClientY,
      );
      if (travel > 8) {
        this.touchState.moved = true;
      }

      if (this.touchState.moved || !this.touchState.wasToggledOnStart) {
        this.targetX = this.clamp(x, 0, rect.width);
        this.targetY = this.clamp(y, 0, rect.height);
        this.targetR = this.computeRadius(rect.width);
        stage.classList.add('is-active');
        this.commitOrAnimate(stage);
      }
      return;
    }

    this.targetX = x;
    this.targetY = y;
    this.targetR = this.computeRadius(rect.width);

    if (this.currentR < 0.5 && !stage.classList.contains('is-active')) {
      this.currentX = x;
      this.currentY = y;
    }

    stage.classList.add('is-active');
    this.commitOrAnimate(stage);
  }

  protected onPointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'touch' || !isPlatformBrowser(this.platformId)) return;

    const stage = this.portraitStageRef.nativeElement;
    this.targetR = 0;
    this.commitOrAnimate(stage);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'touch' || !isPlatformBrowser(this.platformId)) return;

    const stage = this.portraitStageRef.nativeElement;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = this.clamp(event.clientX - rect.left, 0, rect.width);
    const y = this.clamp(event.clientY - rect.top, 0, rect.height);
    const normX = x / rect.width;
    const normY = y / rect.height;

    // Face/head bounds: allows omnidirectional scrubbing over the mask while body keeps normal vertical scroll
    const inFaceBounds = normX >= 0.22 && normX <= 0.78 && normY >= 0.06 && normY <= 0.44;
    const wasToggledOnStart = this.isTouchRevealed();

    this.touchState = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startTime: performance.now(),
      moved: false,
      inFaceBounds,
      wasToggledOnStart,
    };

    if (!wasToggledOnStart && inFaceBounds) {
      if (this.currentR < 0.5) {
        this.currentX = x;
        this.currentY = y;
      }
      this.targetX = x;
      this.targetY = y;
      this.targetR = this.computeRadius(rect.width);
      stage.classList.add('is-active');
      this.commitOrAnimate(stage);
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    if (event.pointerType !== 'touch' || !this.touchState) return;
    if (this.touchState.pointerId !== event.pointerId) return;

    const state = this.touchState;
    this.touchState = null;

    const stage = this.portraitStageRef.nativeElement;
    const elapsed = performance.now() - state.startTime;
    const isTap = !state.moved && elapsed < 350;

    if (isTap) {
      this.toggleCenteredReveal();
      return;
    }

    // Finger lifted after a press/drag -> smoothly close
    if (this.isTouchRevealed()) {
      this.isTouchRevealed.set(false);
    }
    this.targetR = 0;
    this.commitOrAnimate(stage);
  }

  protected onPointerCancel(event: PointerEvent): void {
    if (event.pointerType !== 'touch') return;
    this.touchState = null;

    if (!this.isTouchRevealed()) {
      this.targetR = 0;
      this.commitOrAnimate(this.portraitStageRef.nativeElement);
    }
  }

  protected toggleCenteredReveal(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const stage = this.portraitStageRef.nativeElement;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nextRevealed = !this.isTouchRevealed();
    this.isTouchRevealed.set(nextRevealed);

    if (nextRevealed) {
      const centerX = rect.width * FACE_CENTER_X;
      const centerY = rect.height * FACE_CENTER_Y;
      if (this.currentR < 0.5) {
        this.currentX = centerX;
        this.currentY = centerY;
      }
      this.targetX = centerX;
      this.targetY = centerY;
      this.targetR = this.computeRadius(rect.width);
      stage.classList.add('is-active');
    } else {
      this.targetR = 0;
    }

    this.commitOrAnimate(stage);
  }

  private commitOrAnimate(stage: HTMLElement): void {
    if (this.prefersReducedMotion()) {
      this.stopLoop();
      this.currentX = this.targetX;
      this.currentY = this.targetY;
      this.currentR = this.targetR;
      this.writeCssVars(stage, this.currentX, this.currentY, this.currentR);
      if (this.currentR <= 0) {
        stage.classList.remove('is-active');
      }
      return;
    }

    this.startLoop();
  }

  private startLoop(): void {
    if (this.rafId !== null) return;

    this.ngZone.runOutsideAngular(() => {
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    });
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly tick = (now: number): void => {
    const stage = this.portraitStageRef.nativeElement;
    const dtFrames = Math.min(Math.max((now - this.lastFrameTime) / 16.667, 0.25), 3);
    this.lastFrameTime = now;

    const posAlpha = 1 - Math.pow(1 - POSITION_LERP, dtFrames);
    const radBase = this.targetR > this.currentR ? RADIUS_OPEN_LERP : RADIUS_CLOSE_LERP;
    const radAlpha = 1 - Math.pow(1 - radBase, dtFrames);

    this.currentX += (this.targetX - this.currentX) * posAlpha;
    this.currentY += (this.targetY - this.currentY) * posAlpha;
    this.currentR += (this.targetR - this.currentR) * radAlpha;

    const posSettled =
      Math.abs(this.targetX - this.currentX) < 0.2 &&
      Math.abs(this.targetY - this.currentY) < 0.2;
    const radSettled = Math.abs(this.targetR - this.currentR) < 0.35;

    if (this.targetR === 0 && this.currentR < 0.5) {
      this.currentR = 0;
      this.writeCssVars(stage, this.currentX, this.currentY, 0);
      stage.classList.remove('is-active');
      this.rafId = null;
      return;
    }

    if (posSettled && radSettled) {
      this.currentX = this.targetX;
      this.currentY = this.targetY;
      this.currentR = this.targetR;
      this.writeCssVars(stage, this.currentX, this.currentY, this.currentR);
      this.rafId = null;
      return;
    }

    this.writeCssVars(stage, this.currentX, this.currentY, this.currentR);
    this.rafId = requestAnimationFrame(this.tick);
  };

  private writeCssVars(stage: HTMLElement, x: number, y: number, r: number): void {
    stage.style.setProperty('--mx', `${x.toFixed(2)}px`);
    stage.style.setProperty('--my', `${y.toFixed(2)}px`);
    stage.style.setProperty('--r', `${Math.max(0, r).toFixed(2)}px`);
  }

  private computeRadius(containerWidth: number): number {
    return Math.min(SPOTLIGHT_RADIUS_PX, Math.round(containerWidth * 0.48));
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }
}
