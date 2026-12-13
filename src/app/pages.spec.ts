import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Contact } from './pages/home/sections/contact/contact';

describe('Portfolio Pages & Routing', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should render Home availability and the tech marquee', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement?.textContent).toContain('Available');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Welcome,');
    const marquee = harness.routeNativeElement?.querySelector(
      'section[aria-label="Technologies marquee"]',
    );
    expect(marquee).toBeTruthy();
    expect(marquee?.textContent).toContain('Angular');
    expect(marquee?.textContent).toContain('NestJS');
  });

  it('should render the About section on the Home route', async () => {
    const harness = await RouterTestingHarness.create('/');
    const aboutSection = harness.routeNativeElement?.querySelector('#about');
    expect(aboutSection).toBeTruthy();
    expect(aboutSection?.textContent).toContain('Royal University of Phnom Penh');
  });

  it('should redirect unknown routes to Home', async () => {
    const harness = await RouterTestingHarness.create('/not-a-route');
    expect(harness.routeNativeElement?.querySelector('#about')).toBeTruthy();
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
