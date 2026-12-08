import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-project-mockup',
  standalone: true,
  templateUrl: './project-mockup.html',
  styleUrl: './project-mockup.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectMockup {
  readonly title = input.required<string>();
  readonly mockupType = input<'dashboard' | 'console' | 'components'>('dashboard');
  readonly imageUrl = input<string | undefined>(undefined);
  readonly label = input<string>('Preview');
}
