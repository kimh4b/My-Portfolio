import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideCheck,
  LucideCircleAlert,
  LucideCopy,
  LucideInfo,
  LucideMail,
  LucideMapPin,
  LucideSend,
} from '@lucide/angular';
import { PROFILE_INFO } from '../../../../data/profile';
import { BrandIcon } from '../../../../shared/components/brand-icon/brand-icon';

interface ValidatedDraft {
  name: string;
  email: string;
  subject: string;
  message: string;
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideCheck,
    LucideCircleAlert,
    LucideCopy,
    LucideInfo,
    LucideMail,
    LucideMapPin,
    LucideSend,
    BrandIcon,
  ],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly profile = PROFILE_INFO;
  protected readonly submittedAttempt = signal(false);
  protected readonly submittedDraft = signal<ValidatedDraft | null>(null);
  protected readonly copiedKey = signal<string | null>(null);

  protected readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required, Validators.minLength(3)]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected hasError(controlName: 'name' | 'email' | 'subject' | 'message'): boolean {
    const control = this.contactForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty || this.submittedAttempt());
  }

  protected getErrorMessage(controlName: 'name' | 'email' | 'subject' | 'message'): string {
    const control = this.contactForm.controls[controlName];
    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('email')) return 'Please enter a valid email address.';
    if (control.hasError('minlength')) {
      const requiredLength = control.getError('minlength')?.requiredLength ?? 2;
      return `Please enter at least ${requiredLength} characters.`;
    }
    return 'Invalid value.';
  }

  protected onSubmit(): void {
    this.submittedAttempt.set(true);
    this.contactForm.markAllAsTouched();
    if (this.contactForm.invalid) {
      this.submittedDraft.set(null);
      return;
    }
    this.submittedDraft.set(this.contactForm.getRawValue());
  }

  protected copyDraft(draft: ValidatedDraft): void {
    this.copyText(
      `Name: ${draft.name}\nEmail: ${draft.email}\nSubject: ${draft.subject}\n\n${draft.message}`,
      'draft',
    );
  }

  protected copyText(value: string, key: string): void {
    if (!isPlatformBrowser(this.platformId) || !navigator.clipboard) return;
    navigator.clipboard.writeText(value).then(() => {
      this.copiedKey.set(key);
      window.setTimeout(() => {
        if (this.copiedKey() === key) this.copiedKey.set(null);
      }, 2200);
    });
  }
}
