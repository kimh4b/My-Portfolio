import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AboutPreview } from './about-preview';

describe('AboutPreview cursor-reveal portrait', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutPreview],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders ambient red/blue glow and all three portrait layers in stacking order with no idle hover bleed', () => {
    const fixture = TestBed.createComponent(AboutPreview);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const frame = host.querySelector<HTMLElement>('.portrait-frame');
    const stage = host.querySelector<HTMLElement>('.portrait-reveal');
    expect(frame).toBeTruthy();
    expect(stage).toBeTruthy();
    expect(stage?.classList.contains('is-active')).toBe(false);

    // Ambient red & blue glow behind portrait
    expect(frame?.querySelector('.portrait-glow-red')).toBeTruthy();
    expect(frame?.querySelector('.portrait-glow-blue')).toBeTruthy();

    const images = stage!.querySelectorAll('img');
    expect(images).toHaveLength(3);

    const spiderHoverImg = images[0];
    const realImg = images[1];
    const spiderIntroImg = images[2];

    expect(spiderHoverImg.getAttribute('src')).toBe('/images/Spider-Man.png');
    expect(spiderHoverImg.getAttribute('aria-hidden')).toBe('true');
    expect(spiderHoverImg.getAttribute('loading')).toBe('eager');
    expect(spiderHoverImg.getAttribute('draggable')).toBe('false');

    expect(realImg.getAttribute('src')).toBe('/images/kimhab.png');
    expect(realImg.getAttribute('alt')).toContain('Meach Kimhab');
    expect(realImg.getAttribute('loading')).toBe('eager');
    expect(realImg.getAttribute('draggable')).toBe('false');

    expect(spiderIntroImg.getAttribute('src')).toBe('/images/Spider-Man.png');
    expect(spiderIntroImg.getAttribute('aria-hidden')).toBe('true');
    expect(spiderIntroImg.classList.contains('portrait-spider-intro')).toBe(true);
  });

  it('activates spotlight coordinates on pointerenter, boosts frame glow, and toggles centered reveal via keyboard', () => {
    const fixture = TestBed.createComponent(AboutPreview);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const frame = host.querySelector<HTMLElement>('.portrait-frame')!;
    const stage = host.querySelector<HTMLElement>('.portrait-reveal')!;

    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 360,
      height: 480,
      right: 460,
      bottom: 530,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    stage.dispatchEvent(
      new PointerEvent('pointerenter', {
        clientX: 280,
        clientY: 150,
        pointerType: 'mouse',
      }),
    );

    expect(stage.classList.contains('is-active')).toBe(true);
    expect(frame.classList.contains('is-active')).toBe(true);
    expect(stage.style.getPropertyValue('--mx')).toBe('180.00px');
    expect(stage.style.getPropertyValue('--my')).toBe('100.00px');

    stage.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(stage.getAttribute('aria-pressed')).toBe('true');
  });

  it('updates --scroll-reveal from 1 (entering bottom) to 0 (settled in view) on scroll', async () => {
    const fixture = TestBed.createComponent(AboutPreview);
    fixture.detectChanges();
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const frame = host.querySelector<HTMLElement>('.portrait-frame')!;
    const stage = host.querySelector<HTMLElement>('.portrait-reveal')!;

    const origInnerHeight = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 1000 });

    const rectSpy = vi.spyOn(stage, 'getBoundingClientRect');
    let pendingRaf: FrameRequestCallback | null = null;
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      pendingRaf = cb;
      return 1;
    });
    const flushRaf = (): void => {
      const cb = pendingRaf;
      pendingRaf = null;
      cb?.(performance.now());
    };

    // Entering near bottom of viewport (top = 900px = 0.90vh >= 0.85) -> --scroll-reveal = 1
    rectSpy.mockReturnValue({
      left: 0,
      top: 900,
      width: 360,
      height: 480,
      right: 360,
      bottom: 1380,
      x: 0,
      y: 900,
      toJSON: () => ({}),
    });
    window.dispatchEvent(new Event('scroll'));
    flushRaf();
    expect(Number(frame.style.getPropertyValue('--scroll-reveal'))).toBeCloseTo(1, 3);

    // Settled in view (top = 250px = 0.25vh <= 0.35) -> --scroll-reveal = 0
    rectSpy.mockReturnValue({
      left: 0,
      top: 250,
      width: 360,
      height: 480,
      right: 360,
      bottom: 730,
      x: 0,
      y: 250,
      toJSON: () => ({}),
    });
    window.dispatchEvent(new Event('scroll'));
    flushRaf();
    expect(Number(frame.style.getPropertyValue('--scroll-reveal'))).toBeCloseTo(0, 3);

    rafSpy.mockRestore();
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: origInnerHeight });
  });
});
