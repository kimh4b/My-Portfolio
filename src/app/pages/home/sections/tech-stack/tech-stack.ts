import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SKILLS_DATA } from '../../../../data/skills';
import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';

@Component({
  selector: 'app-tech-stack',
  standalone: true,
  imports: [SectionHeading],
  templateUrl: './tech-stack.html',
  styleUrl: './tech-stack.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TechStack {
  protected readonly skills = SKILLS_DATA;
}
