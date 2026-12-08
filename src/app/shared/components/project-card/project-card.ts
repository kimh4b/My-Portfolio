import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight } from '@lucide/angular';
import { Project } from '../../../core/models/project.model';
import { BrandIcon } from '../brand-icon/brand-icon';
import { ProjectMockup } from '../project-mockup/project-mockup';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [RouterLink, LucideArrowRight, BrandIcon, ProjectMockup],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCard {
  readonly project = input.required<Project>();
}
