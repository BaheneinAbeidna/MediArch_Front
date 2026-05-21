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
import { AnalyseDialogComponent } from './analyse-dialog/analyse-dialog.component';
import {
  AnalyseForm,
  Consultation,
  TimelineEvent,
  Medication,
  VitalSign,
  ImagingItem,
  PatientAnalyse,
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
  imports: [CommonModule, ChipComponent, ConsultationDialogComponent, AnalyseDialogComponent],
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
  showAnalyseDialog = signal(false);

  patientId!: number;
  patientDetails: any = null;

  consultations = signal<Consultation[]>([]);
  timeline:  TimelineEvent[]   = [];
  medications: Medication[]     = [];
  vitals:    VitalSign[]       = [];
  analyses = signal<PatientAnalyse[]>([]);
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

    this.patientSvc.getAnalyses(id).subscribe(res => {
      this.analyses.set(res);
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

  openAnalyseDialog(): void {
    this.showAnalyseDialog.set(true);
  }

  closeAnalyseDialog(): void {
    this.showAnalyseDialog.set(false);
  }

  onConsultSaved(data: Partial<ConsultationForm>): void {
    if (!this.patientId) return;

    this.consultationSvc.create(this.patientId, data).subscribe(() => {
      this.loadPatientData(this.patientId);
      this.closeDialog();
    });
  }

  onAnalyseSaved(data: Partial<AnalyseForm>): void {
    if (!this.patientId) return;

    this.patientSvc.createAnalyse(this.patientId, data).subscribe(() => {
      this.loadPatientData(this.patientId);
      this.closeAnalyseDialog();
    });
  }

  formatAnalyseDate(date?: string): string {
    if (!date) return 'N/A';
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString('fr-FR');
  }

  formatAnalyseResult(resultats?: string): string {
    if (!resultats) return 'Non renseigné';

    try {
      const parsed = JSON.parse(resultats) as Record<string, unknown>;
      return Object.entries(parsed)
        .map(([key, value]) => `${key}: ${String(value)}`)
        .join(', ');
    } catch {
      return resultats;
    }
  }

  trackByDate(_: number, t: TimelineEvent): string {
    return t.date + t.title;
  }

  trackByName(_: number, item: { name: string }): string {
    return item.name;
  }

  trackByAnalyse(_: number, item: PatientAnalyse): number | string {
    return item.id ?? `${item.typeAnalyse}-${item.dateRealisation ?? ''}`;
  }
}
