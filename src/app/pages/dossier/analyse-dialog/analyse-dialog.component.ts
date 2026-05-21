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
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AnalyseForm } from '../../../core/models/consultation.model';

@Component({
  selector: 'app-analyse-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './analyse-dialog.component.html',
  styleUrls: ['./analyse-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyseDialogComponent implements OnInit {
  @Input() visible = false;
  @Input() patientName = '';
  @Input() patientIpp = '';

  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<Partial<AnalyseForm>>();

  private fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      typeAnalyse: ['', Validators.required],
      resultats: [''],
      dateRealisation: [this.defaultDate()],
      laboratoire: [''],
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saved.emit(this.form.getRawValue() as Partial<AnalyseForm>);
    this.form.reset({
      typeAnalyse: '',
      resultats: '',
      dateRealisation: this.defaultDate(),
      laboratoire: '',
    });
  }

  close(): void {
    this.closed.emit();
  }

  private defaultDate(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
