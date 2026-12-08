import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-icon',
  standalone: true,
  templateUrl: './brand-icon.html',
  styleUrl: './brand-icon.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandIcon {
  readonly brand = input.required<'github' | 'linkedin'>();
  readonly size = input<number>(18);
}
