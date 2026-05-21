import {
  ChangeDetectionStrategy,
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

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      dateTime:        ['2025-05-20T14:30', Validators.required],
      doctor:          ['Dr. Mariam Ba',    Validators.required],
      diagnosisCode:   ['D57.1 — Drépanocytose avec crises vaso-occlusives', Validators.required],
      treatment:       ['Hydroxyurée 500mg 1x/j — Acide folique 5mg 1x/j',  Validators.required],
      notes:           [''],
      status:          ['stable',           Validators.required],
      nextAppointment: [''],
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit(this.form.value as Partial<ConsultationForm>);
    this.form.reset({ doctor: 'Dr. Mariam Ba', status: 'stable' });
  }

  close(): void {
    this.closed.emit();
  }
}
