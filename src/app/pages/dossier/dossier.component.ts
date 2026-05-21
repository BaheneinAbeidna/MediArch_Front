import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { ConsultationService } from '../../core/services/consultation.service';
import { ChipComponent } from '../../shared/components/chip/chip.component';
import { ConsultationDialogComponent } from './consultation-dialog/consultation-dialog.component';
import {
  Consultation,
  TimelineEvent,
  Medication,
  VitalSign,
  LabResult,
  ImagingItem,
  PatientDocument,
  ConsultationForm,
} from '../../core/models/consultation.model';
import { Patient } from '../../core/models/patient.model';

type DossierTab = 'resume' | 'consults' | 'bio' | 'img' | 'docs';

const TAB_CONFIG: { key: DossierTab; label: string }[] = [
  { key: 'resume',   label: 'Résumé'        },
  { key: 'consults', label: 'Consultations' },
  { key: 'bio',      label: 'Biologie'      },
  { key: 'img',      label: 'Imagerie'      },
  { key: 'docs',     label: 'Documents'     },
];

@Component({
  selector: 'app-dossier',
  standalone: true,
  imports: [CommonModule, ChipComponent, ConsultationDialogComponent],
  templateUrl: './dossier.component.html',
  styleUrls: ['./dossier.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DossierComponent implements OnInit {
  private patientSvc = inject(PatientService);
  private consultationSvc = inject(ConsultationService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  readonly tabs = TAB_CONFIG;
  activeTab = signal<DossierTab>('resume');
  showDialog = signal(false);

  patientId!: number;
  patientDetails: any = null;

  consultations = signal<Consultation[]>([]);
  timeline:  TimelineEvent[]   = [];
  medications: Medication[]     = [];
  vitals:    VitalSign[]       = [];
  labResults: LabResult[]      = [];
  imaging:   ImagingItem[]     = [];
  documents: PatientDocument[] = [];

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.patientId = +idParam;
        this.loadPatientData(this.patientId);
      }
    });
  }

  loadPatientData(id: number): void {
    this.patientSvc.getPatientDetails(id).subscribe({
      next: (data) => {
        this.patientDetails = data;
        this.cdr.markForCheck();
      }
    });

    this.consultationSvc.getByPatient(id).subscribe(res => {
      this.consultations.set(res);
      this.cdr.markForCheck();
    });

    this.patientSvc.getImageries(id).subscribe(res => {
      this.imaging = res;
      this.cdr.markForCheck();
    });
  }

  selectTab(tab: DossierTab): void {
    this.activeTab.set(tab);
  }

  openDialog(): void {
    this.showDialog.set(true);
  }

  closeDialog(): void {
    this.showDialog.set(false);
  }

  onConsultSaved(data: Partial<ConsultationForm>): void {
    if (!this.patientId) return;

    this.consultationSvc.create(this.patientId, data).subscribe(() => {
      this.loadPatientData(this.patientId);
      this.closeDialog();
    });
  }

  labStatusVariant(status: string): 'green' | 'amber' | 'red' {
    if (status === 'normal')     return 'green';
    if (status === 'borderline') return 'amber';
    return 'red';
  }

  trackByDate(_: number, t: TimelineEvent): string {
    return t.date + t.title;
  }

  trackByName(_: number, item: { name: string }): string {
    return item.name;
  }
}
