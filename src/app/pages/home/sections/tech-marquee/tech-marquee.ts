import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SKILLS_DATA } from '../../../../data/skills';

@Component({
  selector: 'app-tech-marquee',
  standalone: true,
  imports: [],
  templateUrl: './tech-marquee.html',
  styleUrl: './tech-marquee.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TechMarquee {
  protected readonly skills = SKILLS_DATA;
}
