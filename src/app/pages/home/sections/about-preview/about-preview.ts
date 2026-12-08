import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideCode, LucideGraduationCap, LucideLayers } from '@lucide/angular';
import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';

@Component({
  selector: 'app-about-preview',
  standalone: true,
  imports: [
    RouterLink,
    LucideArrowRight,
    LucideCode,
    LucideGraduationCap,
    LucideLayers,
    SectionHeading,
  ],
  templateUrl: './about-preview.html',
  styleUrl: './about-preview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPreview {}
