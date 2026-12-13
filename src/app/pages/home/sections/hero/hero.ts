import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideMail, LucideCodeXml } from '@lucide/angular';
import { PROFILE_INFO } from '../../../../data/profile';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink, LucideArrowRight, LucideMail, LucideCodeXml],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero implements OnInit, AfterViewInit, OnDestroy {
  protected readonly profile = PROFILE_INFO;
  protected readonly displayedText = signal('');
  protected readonly isTyping = signal(false);

  private readonly phrase = `I'm ${PROFILE_INFO.fullName}.`;
  private typewriterTimer?: ReturnType<typeof setTimeout>;

  @ViewChild('portraitCanvas', { static: true })
  private canvasRef!: ElementRef<HTMLCanvasElement>;

  private resizeObserver?: ResizeObserver;
  private animationFrameId = 0;
  private image?: HTMLImageElement;
  private offscreenCanvas = document.createElement('canvas');
  private dots: Array<{
    originX: number;
    originY: number;
    x: number;
    y: number;
    velocityX: number;
    velocityY: number;
    baseRadius: number;
    color: string;
  }> = [];
  private cursor: { x: number; y: number } | null = null;

  private readonly gap = 4;
  private readonly repulsionRadius = 35;
  private readonly springEase = 0.08;
  private readonly springFriction = 0.88;

  ngOnInit(): void {
    if (
      typeof window === 'undefined' ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      this.displayedText.set(this.phrase);
      return;
    }

    this.typeNextCharacter();
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    const image = new Image();
    image.onload = () => {
      this.image = image;
      this.resizeCanvas();
    };
    image.src = '/images/me.png';

    canvas.addEventListener('mousemove', this.handleMouseMove);
    canvas.addEventListener('mouseleave', this.handleMouseLeave);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
      this.resizeObserver.observe(canvas);
    }

    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }

  ngOnDestroy(): void {
    const canvas = this.canvasRef?.nativeElement;
    canvas?.removeEventListener('mousemove', this.handleMouseMove);
    canvas?.removeEventListener('mouseleave', this.handleMouseLeave);
    this.resizeObserver?.disconnect();
    cancelAnimationFrame(this.animationFrameId);
    if (this.typewriterTimer !== undefined) {
      clearTimeout(this.typewriterTimer);
      this.typewriterTimer = undefined;
    }
  }

  private typeNextCharacter(): void {
    const characters = Array.from(this.phrase);
    this.isTyping.set(true);
    this.typewriterTimer = setTimeout(() => {
      if (!this.isTyping()) return;

      const displayedCharacters = Array.from(this.displayedText());
      displayedCharacters.push(characters[displayedCharacters.length]);
      this.displayedText.set(displayedCharacters.join(''));

      if (displayedCharacters.length >= characters.length) {
        this.isTyping.set(false);
        this.typewriterTimer = setTimeout(() => this.backspaceCharacter(), 3000);
        return;
      }

      this.typeNextCharacter();
    }, 80);
  }

  private backspaceCharacter(): void {
    this.isTyping.set(false);
    const displayedCharacters = Array.from(this.displayedText());
    displayedCharacters.pop();
    this.displayedText.set(displayedCharacters.join(''));

    if (displayedCharacters.length === 0) {
      this.typewriterTimer = setTimeout(() => {
        this.typeNextCharacter();
      }, 300);
      return;
    }

    this.typewriterTimer = setTimeout(() => this.backspaceCharacter(), 45);
  }

  private handleMouseMove = (event: MouseEvent): void => {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.cursor = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  private handleMouseLeave = (): void => {
    this.cursor = null;
  };

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const context = canvas.getContext('2d');
    if (!context) return;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.buildDotGrid(rect.width, rect.height);
  }

  private buildDotGrid(cardWidth: number, cardHeight: number): void {
    if (!this.image) return;

    const imageWidth = this.image.naturalWidth;
    const imageHeight = this.image.naturalHeight;
    if (!imageWidth || !imageHeight) return;

    const scale = Math.min(
      (cardWidth * 1) / imageWidth,
      (cardHeight * 1) / imageHeight,
    );
    const drawWidth = imageWidth * scale;
    const drawHeight = imageHeight * scale;
    const drawX = (cardWidth - drawWidth) / 2;
    const drawY = cardHeight - drawHeight;

    this.offscreenCanvas.width = Math.ceil(drawWidth);
    this.offscreenCanvas.height = Math.ceil(drawHeight);
    const offscreenContext = this.offscreenCanvas.getContext('2d', { willReadFrequently: true });
    if (!offscreenContext) return;

    offscreenContext.clearRect(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
    offscreenContext.drawImage(
      this.image,
      0,
      0,
      this.offscreenCanvas.width,
      this.offscreenCanvas.height,
    );

    const pixels = offscreenContext.getImageData(
      0,
      0,
      this.offscreenCanvas.width,
      this.offscreenCanvas.height,
    ).data;
    const dots: typeof this.dots = [];

    for (let offscreenY = 0; offscreenY < this.offscreenCanvas.height; offscreenY += this.gap) {
      for (let offscreenX = 0; offscreenX < this.offscreenCanvas.width; offscreenX += this.gap) {
        const pixelIndex =
          (offscreenY * this.offscreenCanvas.width + offscreenX) * 4;
        const alpha = pixels[pixelIndex + 3];
        if (alpha < 128) continue;

        const red = pixels[pixelIndex];
        const green = pixels[pixelIndex + 1];
        const blue = pixels[pixelIndex + 2];
        const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
        const contrastedLuminance =
          luminance * luminance * (3 - 2 * luminance);
        let baseRadius: number;
        let color: string;
        if (luminance < 0.12) {
          baseRadius = 0.5;
          color = 'rgba(255, 255, 255, 0.2)';
        } else {
          const monochrome = Math.round(122 + contrastedLuminance * (255 - 122));
          baseRadius = Math.pow(contrastedLuminance, 0.85) * 1.75;
          color = `rgb(${monochrome}, ${monochrome}, ${monochrome})`;
        }
        dots.push({
          originX: drawX + offscreenX,
          originY: drawY + offscreenY,
          x: drawX + offscreenX,
          y: drawY + offscreenY,
          velocityX: 0,
          velocityY: 0,
          baseRadius,
          color,
        });
      }
    }

    this.dots = dots;
  }

  private animate = (): void => {
    const canvas = this.canvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (context) {
      const dpr = window.devicePixelRatio || 1;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      const canvasHeight = canvas.height / dpr;
      const fadeStart = canvasHeight * 0.85;

      for (const dot of this.dots) {
        if (this.cursor) {
          const deltaX = dot.x - this.cursor.x;
          const deltaY = dot.y - this.cursor.y;
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

          if (distance < this.repulsionRadius) {
            const strength = 1 - distance / this.repulsionRadius;
            const safeDistance = distance || 1;
            dot.velocityX += (deltaX / safeDistance) * strength * 0.55;
            dot.velocityY += (deltaY / safeDistance) * strength * 0.55;
          }
        }

        const springX = dot.originX - dot.x;
        const springY = dot.originY - dot.y;
        dot.velocityX += springX * this.springEase;
        dot.velocityY += springY * this.springEase;
        dot.velocityX *= this.springFriction;
        dot.velocityY *= this.springFriction;
        dot.x += dot.velocityX;
        dot.y += dot.velocityY;

        const displacementX = dot.x - dot.originX;
        const displacementY = dot.y - dot.originY;
        const displacement = Math.hypot(displacementX, displacementY);
        if (displacement > 8) {
          dot.x = dot.originX + (displacementX / displacement) * 8;
          dot.y = dot.originY + (displacementY / displacement) * 8;
        }

        let radius = dot.baseRadius;
        if (this.cursor) {
          const distance = Math.hypot(dot.x - this.cursor.x, dot.y - this.cursor.y);
          if (distance < this.repulsionRadius) {
            radius *= 1.05;
          }
        }

        let fade = 1;
        if (dot.originY > fadeStart) {
          const fadeProgress =
            (dot.originY - fadeStart) / Math.max(canvasHeight - fadeStart, 1);
          fade = 1 - Math.pow(fadeProgress, 1.5);
          fade = Math.max(0, fade);
        }

        context.beginPath();
        context.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        context.fillStyle = dot.color;
        context.globalAlpha = fade;
        context.fill();
      }
      context.globalAlpha = 1;
    }

    this.animationFrameId = requestAnimationFrame(this.animate);
  };
}
