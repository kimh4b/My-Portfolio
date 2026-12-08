import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideMail, LucideCodeXml } from '@lucide/angular';
import { PROFILE_INFO } from '../../../../data/profile';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink, LucideArrowRight, LucideMail, LucideCodeXml],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly profile = PROFILE_INFO;
}
