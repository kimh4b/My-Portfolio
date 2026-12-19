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

  it('renders Spider-Man on the bottom layer (aria-hidden) and Kimhab on top with eager loading and no active bleed at idle', () => {
    const fixture = TestBed.createComponent(AboutPreview);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const stage = host.querySelector<HTMLElement>('.portrait-reveal');
    expect(stage).toBeTruthy();
    expect(stage?.classList.contains('is-active')).toBe(false);

    const images = stage!.querySelectorAll('img');
    expect(images).toHaveLength(2);

    const spiderImg = images[0];
    const realImg = images[1];

    expect(spiderImg.getAttribute('src')).toBe('/images/Spider-Man.png');
    expect(spiderImg.getAttribute('aria-hidden')).toBe('true');
    expect(spiderImg.getAttribute('loading')).toBe('eager');
    expect(spiderImg.getAttribute('draggable')).toBe('false');

    expect(realImg.getAttribute('src')).toBe('/images/kimhab.png');
    expect(realImg.getAttribute('alt')).toContain('Meach Kimhab');
    expect(realImg.getAttribute('loading')).toBe('eager');
    expect(realImg.getAttribute('draggable')).toBe('false');
  });

  it('activates spotlight coordinates on pointerenter and toggles centered reveal via keyboard', () => {
    const fixture = TestBed.createComponent(AboutPreview);
    fixture.detectChanges();

    const stage = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.portrait-reveal',
    )!;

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
    expect(stage.style.getPropertyValue('--mx')).toBe('180.00px');
    expect(stage.style.getPropertyValue('--my')).toBe('100.00px');

    stage.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(stage.getAttribute('aria-pressed')).toBe('true');
  });
});
