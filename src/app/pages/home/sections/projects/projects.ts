import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROJECTS_DATA } from '../../../../data/projects';
import { ProjectCard } from '../../../../shared/components/project-card/project-card';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [ProjectCard],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturedProjects {
  protected readonly featuredProjects = PROJECTS_DATA.filter((project) => project.featured);
}
