import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Injectable({
  providedIn: 'root',
})
export class AnimationService {
  private readonly platformId = inject(PLATFORM_ID);
  private scrollTriggerRegistered = false;

  private ensurePlugin(): boolean {
    if (!isPlatformBrowser(this.platformId) || typeof window.matchMedia !== 'function') {
      return false;
    }
    if (!this.scrollTriggerRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      this.scrollTriggerRegistered = true;
    }
    return true;
  }

  prefersReducedMotion(): boolean {
    if (!isPlatformBrowser(this.platformId) || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  animateHero(container: HTMLElement): gsap.Context | null {
    if (this.prefersReducedMotion() || !this.ensurePlugin()) {
      return null;
    }

    return gsap.context(() => {
      const heroItems = container.querySelectorAll('[data-hero-stagger]');
      const portrait = container.querySelector('[data-hero-portrait]');

      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      if (portrait) {
        gsap.from(portrait, {
          y: 24,
          scale: 0.96,
          opacity: 0,
          duration: 0.85,
          delay: 0.18,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }
    }, container);
  }

  animateScrollReveals(container: HTMLElement): gsap.Context | null {
    if (this.prefersReducedMotion() || !this.ensurePlugin()) {
      return null;
    }

    return gsap.context(() => {
      const blocks = container.querySelectorAll<HTMLElement>('[data-reveal]');
      blocks.forEach((block) => {
        gsap.from(block, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: block,
            start: 'top 86%',
            once: true,
          },
        });
      });

      const staggerGroups = container.querySelectorAll<HTMLElement>('[data-reveal-group]');
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll('[data-reveal-item]');
        if (items.length === 0) return;

        gsap.from(items, {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 85%',
            once: true,
          },
        });
      });
    }, container);
  }
}
