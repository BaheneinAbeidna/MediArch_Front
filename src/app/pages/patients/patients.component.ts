import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ChipComponent } from '../../shared/components/chip/chip.component';
import { PatientService } from '../../core/services/patient.service';
import { Patient } from '../../core/models/patient.model';

type FilterStatus = 'all' | 'actif' | 'hospitalise' | 'archive';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ChipComponent],
  templateUrl: './patients.component.html',
  styleUrls: ['./patients.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientsComponent implements OnInit {
  private patientSvc = inject(PatientService);
  private cdr = inject(ChangeDetectorRef);

  allPatients: Patient[] = [];
  filteredPatients = signal<Patient[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  searchQuery = '';
  selectedService = '';
  activeFilter: FilterStatus = 'all';

  readonly filters: { key: FilterStatus; label: string }[] = [
    { key: 'all',         label: 'Tous' },
    { key: 'actif',       label: 'Actif' },
    { key: 'hospitalise', label: 'Hospitalisé' },
    { key: 'archive',     label: 'Archivé' },
  ];

  readonly services = ['Tous les services', 'Médecine Interne', 'Pédiatrie', 'Urgences', 'Cardiologie', 'Gynécologie'];

  ngOnInit(): void {
    this.loadPatients();
  }

  applyFilter(key: FilterStatus): void {
    this.activeFilter = key;
    this.runFilter();
  }

  onSearch(): void {
    this.runFilter();
  }

  trackByIpp(_: number, p: Patient): string | number {
    return p.id ?? p.ipp;
  }

  private loadPatients(): void {
    this.loading.set(true);
    this.error.set(null);
    this.patientSvc.getPatients().subscribe({
      next: (patients) => {
        this.allPatients = patients;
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
        (p) => p.name.toLowerCase().includes(q) || p.ipp.toLowerCase().includes(q)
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
}
