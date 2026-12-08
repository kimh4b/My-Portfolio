import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowUp, LucideMail } from '@lucide/angular';
import { PROFILE_INFO } from '../../data/profile';
import { BrandIcon } from '../components/brand-icon/brand-icon';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, LucideArrowUp, LucideMail, BrandIcon],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer {
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly profile = PROFILE_INFO;
  protected readonly currentYear = new Date().getFullYear();

  protected scrollToTop(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }
}
