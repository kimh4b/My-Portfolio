import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { PROJECTS_DATA } from './data/projects';
import { SKILLS_DATA } from './data/skills';

describe('Meach Kimhab Portfolio App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app shell with navbar and footer', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(compiled.querySelector('header nav')).toBeTruthy();
    expect(compiled.querySelector('footer')).toBeTruthy();
    expect(compiled.querySelector('header img[src="/images/portfolio-logo.png"]')).toBeTruthy();
    expect(compiled.querySelector('footer img[src="/images/portfolio-logo.png"]')).toBeTruthy();
  });

  it('should include all 15 required technologies without proficiency percentages', () => {
    const names = SKILLS_DATA.map((skill) => skill.name);
    expect(names).toHaveLength(15);
    expect(names).toEqual(
      expect.arrayContaining([
        'Angular',
        'TypeScript',
        'JavaScript',
        'HTML5',
        'CSS3',
        'Tailwind CSS',
        'NestJS',
        'Node.js',
        'Bootstrap',
        'Supabase',
        'React',
        'Next.js',
        'Vercel',
        'Git',
        'GitHub',
      ]),
    );
  });

  it('should include all 3 featured portfolio projects with unique slugs', () => {
    const slugs = PROJECTS_DATA.map((project) => project.slug);
    expect(slugs).toContain('weorder');
    expect(slugs).toContain('mini-pos-system');
    expect(slugs).toContain('angular-projects');
    expect(new Set(slugs).size).toBe(PROJECTS_DATA.length);
  });
});
