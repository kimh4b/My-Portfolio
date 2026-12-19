import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';
import { SeoService } from '../../core/services/seo.service';
import { AboutPreview } from './sections/about-preview/about-preview';
import { Contact } from './sections/contact/contact';
import { ExperiencePreview } from './sections/experience/experience';
import { FeaturedProjects } from './sections/projects/projects';
import { Hero } from './sections/hero/hero';
import { TechMarquee } from './sections/tech-marquee/tech-marquee';
import { TechStack } from './sections/tech-stack/tech-stack';
import { StarfieldCanvas } from '../../shared/components/starfield-canvas/starfield-canvas';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    Hero,
    StarfieldCanvas,
    TechMarquee,
    AboutPreview,
    TechStack,
    FeaturedProjects,
    ExperiencePreview,
    Contact,
  ],
  templateUrl: './home.page.html',
  styleUrl: './home.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly animationService = inject(AnimationService);
  private readonly seoService = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.seoService.updatePageMeta(
      'Meach Kimhab — Portfolio',
      'Personal portfolio of Meach Kimhab, Web Developer and Information Technology Engineering student at RUPP.',
    );

    afterNextRender(() => {
      const container = this.hostRef.nativeElement;
      const heroCtx = this.animationService.animateHero(container);
      const scrollCtx = this.animationService.animateScrollReveals(container);

      this.destroyRef.onDestroy(() => {
        heroCtx?.revert();
        scrollCtx?.revert();
      });
    });
  }
}
