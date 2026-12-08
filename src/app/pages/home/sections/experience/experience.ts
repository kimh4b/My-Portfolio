import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideCode, LucideGraduationCap, LucideRocket } from '@lucide/angular';
import { JOURNEY_DATA } from '../../../../data/journey';
import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';

@Component({
  selector: 'app-experience-preview',
  standalone: true,
  imports: [
    RouterLink,
    LucideArrowRight,
    LucideCode,
    LucideGraduationCap,
    LucideRocket,
    SectionHeading,
  ],
  templateUrl: './experience.html',
  styleUrl: './experience.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperiencePreview {
  protected readonly journey = JOURNEY_DATA;
}
