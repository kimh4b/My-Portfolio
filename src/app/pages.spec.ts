import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Contact } from './pages/home/sections/contact/contact';
import { ProjectsPage } from './pages/projects/projects.page';

describe('Portfolio Pages & Routing', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should navigate to Home route and render hero heading and tech marquee', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement?.textContent).toContain('Meach Kimhab');
    expect(harness.routeNativeElement?.textContent).toContain('Available for Opportunities');
    const marquee = harness.routeNativeElement?.querySelector('section[aria-label="Technologies marquee"]');
    expect(marquee).toBeTruthy();
    expect(marquee?.textContent).toContain('Angular');
    expect(marquee?.textContent).toContain('NestJS');
  });

  it('should navigate to About route and render RUPP background', async () => {
    const harness = await RouterTestingHarness.create('/about');
    expect(harness.routeNativeElement?.textContent).toContain('Royal University of Phnom Penh');
  });

  it('should filter projects by category on ProjectsPage', async () => {
    const fixture = TestBed.createComponent(ProjectsPage);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('weOrder');
    expect(compiled.textContent).toContain('Mini POS System');
    expect(compiled.textContent).toContain('Angular Projects');

    const buttons = Array.from(compiled.querySelectorAll('button'));
    const oopButton = buttons.find((btn) => btn.textContent?.includes('TypeScript & OOP'));
    expect(oopButton).toBeTruthy();
    oopButton?.click();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Mini POS System');
    expect(compiled.textContent).not.toContain('weOrder');
  });

  it('should render Project Detail page for valid slug and fallback for unknown slug', async () => {
    const harness = await RouterTestingHarness.create('/projects/weorder');
    expect(harness.routeNativeElement?.textContent).toContain('weOrder');
    expect(harness.routeNativeElement?.textContent).toContain('Problem Statement');
    expect(harness.routeNativeElement?.textContent).toContain('GitHub Repository (Placeholder)');

    await harness.navigateByUrl('/projects/non-existent-slug');
    expect(harness.routeNativeElement?.textContent).toContain('Project Not Found');
  });

  it('should render the contact section on Home and validate form fields', async () => {
    const harness = await RouterTestingHarness.create('/');
    const homeSection = harness.routeNativeElement?.querySelector('#contact');
    expect(homeSection).toBeTruthy();
    expect(homeSection?.textContent).toContain("Let's Build Something Together.");

    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const form = compiled.querySelector('form') as HTMLFormElement;

    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(compiled.textContent).toContain('This field is required.');

    const component = fixture.componentInstance as unknown as {
      contactForm: { setValue: (v: Record<string, string>) => void };
      onSubmit: () => void;
    };
    component.contactForm.setValue({
      name: 'Recruiter Name',
      email: 'recruiter@example.com',
      subject: 'Web Developer Internship',
      message: 'We would love to discuss an internship opportunity with you.',
    });
    component.onSubmit();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Message Validated (Not Sent — No Backend Configured)');
  });
});
