import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConsultationForm } from '../../../core/models/consultation.model';
import { Medecin } from '../../../core/models/medecin.model';
import { MedecinService } from '../../../core/services/medecin.service';

@Component({
  selector: 'app-consultation-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './consultation-dialog.component.html',
  styleUrls: ['./consultation-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsultationDialogComponent implements OnInit {
  @Input() visible = false;
  @Input() patientName = '';
  @Input() patientIpp  = '';

  @Output() closed = new EventEmitter<void>();
  @Output() saved  = new EventEmitter<Partial<ConsultationForm>>();

  private fb = inject(FormBuilder);
  private medecinSvc = inject(MedecinService);
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  medecins: Medecin[] = [];
  loadingMedecins = false;
  medecinsError = '';

  ngOnInit(): void {
    this.form = this.fb.group({
      dateTime:        [this.defaultDateTime(), Validators.required],
      medecinId:       ['', Validators.required],
      diagnosisCode:   [''],
      diagnosisLabel:  [''],
      treatment:       [''],
      notes:           [''],
      nextAppointment: [''],
      bloodPressure:   [''],
      temperature:     [''],
      heartRate:       [''],
    });
    this.loadMedecins();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit(this.form.getRawValue() as Partial<ConsultationForm>);
    this.form.reset({
      dateTime: this.defaultDateTime(),
      medecinId: this.medecins[0]?.id ?? '',
      diagnosisCode: '',
      diagnosisLabel: '',
      treatment: '',
      notes: '',
      nextAppointment: '',
      bloodPressure: '',
      temperature: '',
      heartRate: '',
    });
  }

  close(): void {
    this.closed.emit();
  }

  doctorLabel(medecin: Medecin): string {
    const fullName = `Dr. ${medecin.prenom} ${medecin.nom}`.trim();
    return medecin.specialite ? `${fullName} - ${medecin.specialite}` : fullName;
  }

  private loadMedecins(): void {
    this.loadingMedecins = true;
    this.medecinsError = '';
    this.medecinSvc.getAll().subscribe({
      next: (medecins) => {
        this.medecins = medecins;
        if (!this.form.value.medecinId && medecins.length > 0) {
          this.form.patchValue({ medecinId: medecins[0].id });
        }
        this.loadingMedecins = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.medecins = [];
        this.loadingMedecins = false;
        this.medecinsError = 'Impossible de charger la liste des médecins.';
        this.cdr.markForCheck();
      },
    });
  }

  private defaultDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }
}
