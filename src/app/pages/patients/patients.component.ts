import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ChipComponent } from '../../shared/components/chip/chip.component';
import { PatientService } from '../../core/services/patient.service';
import { Patient, PatientRequest, PatientSex } from '../../core/models/patient.model';
import { MedecinService } from '../../core/services/medecin.service';
import { Medecin } from '../../core/models/medecin.model';

type FilterStatus = 'all' | 'actif' | 'hospitalise' | 'archive';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, ChipComponent],
  templateUrl: './patients.component.html',
  styleUrls: ['./patients.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientsComponent implements OnInit {
  private patientSvc = inject(PatientService);
  private medecinSvc = inject(MedecinService);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);

  readonly pageSize = 10;

  allPatients: Patient[] = [];
  filteredPatients = signal<Patient[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  createDialogOpen = signal(false);
  creating = signal(false);
  createError = signal<string | null>(null);
  medecinError = signal<string | null>(null);

  patientCount = signal<number | null>(null);
  page = signal(0);
  totalElements = signal(0);
  totalPages = signal(0);

  searchQuery = '';
  selectedService = '';
  activeFilter: FilterStatus = 'all';
  medecins: Medecin[] = [];
  loadingMedecins = false;

  readonly bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
  readonly sexOptions: { value: PatientSex; label: string }[] = [
    { value: 'MASCULIN', label: 'Masculin' },
    { value: 'FEMININ', label: 'Féminin' },
  ];

  createForm = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    dateNaissance: ['', Validators.required],
    sexe: ['MASCULIN' as PatientSex, Validators.required],
    groupeSanguin: ['O+', Validators.required],
    telephone: ['', Validators.required],
    adresse: ['', Validators.required],
    allergies: [''],
    antecedentsMedicaux: [''],
    medecinReferentId: [null as number | null, Validators.required],
  });

  readonly filters: { key: FilterStatus; label: string }[] = [
    { key: 'all', label: 'Tous' },
    { key: 'actif', label: 'Actif' },
    { key: 'hospitalise', label: 'Hospitalisé' },
    { key: 'archive', label: 'Archivé' },
  ];

  readonly services = [
    'Tous les services',
    'Médecine Interne',
    'Pédiatrie',
    'Urgences',
    'Cardiologie',
    'Gynécologie',
  ];

  ngOnInit(): void {
    this.loadPatientCount();
    this.loadPatients(0);
  }

  get pageNumbers(): number[] {
    const total = this.totalPages();
    if (total <= 0) return [];
    const current = this.page();
    const maxVisible = 5;
    let start = Math.max(0, current - 2);
    let end = Math.min(total - 1, start + maxVisible - 1);
    start = Math.max(0, end - maxVisible + 1);
    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  get rangeStart(): number {
    if (this.totalElements() === 0) return 0;
    return this.page() * this.pageSize + 1;
  }

  get rangeEnd(): number {
    return Math.min((this.page() + 1) * this.pageSize, this.totalElements());
  }

  applyFilter(key: FilterStatus): void {
    this.activeFilter = key;
    this.runFilter();
  }

  onSearch(): void {
    this.runFilter();
  }

  openCreateDialog(): void {
    this.createError.set(null);
    this.createDialogOpen.set(true);
    if (this.medecins.length === 0 && !this.loadingMedecins) {
      this.loadMedecins();
    }
  }

  closeCreateDialog(): void {
    if (this.creating()) return;
    this.createDialogOpen.set(false);
    this.createError.set(null);
    this.resetCreateForm();
  }

  createPatient(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const raw = this.createForm.getRawValue();
    const payload: PatientRequest = {
      nom: this.requiredText(raw.nom),
      prenom: this.requiredText(raw.prenom),
      dateNaissance: this.requiredText(raw.dateNaissance),
      sexe: raw.sexe as PatientSex,
      groupeSanguin: this.requiredText(raw.groupeSanguin),
      telephone: this.requiredText(raw.telephone),
      adresse: this.requiredText(raw.adresse),
      allergies: this.optionalText(raw.allergies),
      antecedentsMedicaux: this.optionalText(raw.antecedentsMedicaux),
      medecinReferentId: Number(raw.medecinReferentId),
    };

    this.creating.set(true);
    this.createError.set(null);
    this.patientSvc.createPatient(payload).subscribe({
      next: () => {
        this.creating.set(false);
        this.createDialogOpen.set(false);
        this.resetCreateForm();
        this.loadPatientCount();
        this.loadPatients(0);
        this.cdr.markForCheck();
      },
      error: () => {
        this.createError.set('Impossible de créer le patient.');
        this.creating.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  goToPage(pageIndex: number): void {
    if (pageIndex < 0 || pageIndex >= this.totalPages() || pageIndex === this.page()) {
      return;
    }
    this.loadPatients(pageIndex);
  }

  trackByIpp(_: number, p: Patient): string | number {
    return p.id ?? p.ipp;
  }

  private loadPatientCount(): void {
    this.patientSvc.getPatientCount().subscribe({
      next: (count) => {
        this.patientCount.set(count);
        this.cdr.markForCheck();
      },
    });
  }

  private loadPatients(pageIndex: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.patientSvc
      .getPatientsPage({ page: pageIndex, size: this.pageSize, sort: 'nom,asc' })
      .subscribe({
        next: (res) => {
          this.allPatients = res.content;
          this.page.set(res.number);
          this.totalElements.set(res.totalElements);
          this.totalPages.set(res.totalPages);
          this.runFilter();
          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: () => {
          this.error.set('Impossible de charger les patients.');
          this.loading.set(false);
          this.cdr.markForCheck();
        },
      });
  }

  private runFilter(): void {
    let results = [...this.allPatients];

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(q) || p.ipp.toLowerCase().includes(q)
      );
    }

    if (this.selectedService && this.selectedService !== 'Tous les services') {
      results = results.filter((p) =>
        p.service.toLowerCase().includes(this.selectedService.toLowerCase())
      );
    }

    if (this.activeFilter === 'hospitalise') {
      results = results.filter((p) => p.status === 'teal');
    } else if (this.activeFilter === 'actif') {
      results = results.filter((p) => p.status === 'green' || p.status === 'amber');
    } else if (this.activeFilter === 'archive') {
      results = results.filter((p) => p.status === 'blue');
    }

    this.filteredPatients.set(results);
  }

  private loadMedecins(): void {
    this.loadingMedecins = true;
    this.medecinError.set(null);
    this.medecinSvc.getAll().subscribe({
      next: (medecins) => {
        this.medecins = medecins;
        this.loadingMedecins = false;
        if (medecins.length === 1) {
          this.createForm.patchValue({ medecinReferentId: medecins[0].id });
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.loadingMedecins = false;
        this.medecinError.set('Liste des médecins indisponible. Saisissez l’identifiant du médecin référent.');
        this.cdr.markForCheck();
      },
    });
  }

  private resetCreateForm(): void {
    this.createForm.reset({
      nom: '',
      prenom: '',
      dateNaissance: '',
      sexe: 'MASCULIN',
      groupeSanguin: 'O+',
      telephone: '',
      adresse: '',
      allergies: '',
      antecedentsMedicaux: '',
      medecinReferentId: null,
    });
  }

  private requiredText(value: string | null | undefined): string {
    return String(value ?? '').trim();
  }

  private optionalText(value: string | null | undefined): string | undefined {
    const text = this.requiredText(value);
    return text || undefined;
  }
}
