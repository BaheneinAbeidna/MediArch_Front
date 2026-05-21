import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';
import { SignupRequest, UserRole } from '../../../core/models/auth.model';

function passwordMatchValidator(
  control: AbstractControl
): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  if (!password || !confirm) return null;
  return password === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['../auth-shared.scss', './signup.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  readonly roles: { value: UserRole; label: string }[] = [
    { value: 'MEDECIN', label: 'Médecin' },
    { value: 'CHERCHEUR', label: 'Chercheur' },
    { value: 'ADMIN', label: 'Administrateur' },
  ];

  readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      login: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: ['MEDECIN' as UserRole, Validators.required],
      medecinId: [''],
    },
    { validators: passwordMatchValidator }
  );

  /** Appelé au clic sur « Créer mon compte » (ngSubmit) */
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.cdr.markForCheck();

    const { name, login, password, role, medecinId } = this.form.getRawValue();
    const rawMedecinId = String(medecinId ?? '').trim();
    const medecinIdNum =
      rawMedecinId !== '' ? Number(rawMedecinId) : undefined;

    const payload: SignupRequest = {
      name: name.trim(),
      login: login.trim(),
      password,
      role,
    };
    if (medecinIdNum != null && !Number.isNaN(medecinIdNum)) {
      payload.medecinId = medecinIdNum;
    }

    this.auth.signup(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.cdr.markForCheck();
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(this.extractError(err));
        this.cdr.markForCheck();
      },
    });
  }

  private extractError(err: HttpErrorResponse): string {
    const body = err.error;
    if (typeof body === 'string') return body;
    if (body?.message) return body.message;
    if (body?.error) return body.error;
    if (err.status === 0) {
      return 'Impossible de joindre le serveur. Vérifiez que le backend tourne sur le port 8080.';
    }
    if (err.status === 409) return 'Cet identifiant est déjà utilisé.';
    const msg = String(body ?? '');
    if (msg.includes('already exists') || msg.includes('Login already')) {
      return 'Cet identifiant est déjà utilisé.';
    }
    if (msg.includes('Medecin not found')) {
      return 'Médecin introuvable pour cet identifiant.';
    }
    return 'Inscription impossible. Vérifiez les informations saisies.';
  }
}
