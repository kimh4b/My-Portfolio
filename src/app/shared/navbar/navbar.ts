import { ChangeDetectionStrategy, Component, HostListener, signal } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideMenu, LucideX } from '@lucide/angular';
import { PROFILE_INFO } from '../../data/profile';

interface NavLinkItem {
  label: string;
  path: string;
  fragment?: string;
  exact: boolean;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideMenu, LucideX],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar {
  protected readonly profile = PROFILE_INFO;
  protected readonly mobileMenuOpen = signal(false);
  protected readonly sectionMatchOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'exact',
  };

  protected readonly navItems: NavLinkItem[] = [
    { label: 'Home', path: '/', exact: true },
    { label: 'About', path: '/', fragment: 'about', exact: false },
    { label: 'Skill', path: '/', fragment: 'skill', exact: false },
    { label: 'Projects', path: '/', fragment: 'projects', exact: false },
    { label: 'Education', path: '/', fragment: 'education', exact: false },
    { label: 'Contact', path: '/', fragment: 'contact', exact: false },
  ];

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
