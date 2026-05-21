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
import { ExportService } from '../../core/services/export.service';
import { SearchPatient } from '../../core/models/patient.model';
import { PatientSearchParams } from '../../core/models/search-params.model';

interface ActiveFilter {
  id: string;
  label: string;
}

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ChipComponent],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchComponent implements OnInit {
  private patientSvc = inject(PatientService);
  private exportSvc = inject(ExportService);
  private cdr = inject(ChangeDetectorRef);

  heroQuery = 'Drépanocytose';
  filtersOpen = true;
  results = signal<SearchPatient[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  pathology = 'Drépanocytose';
  ageMin = '0';
  ageMax = '18';
  gender = 'all';
  service = 'Tous les services';
  dateFrom = '2023-01-01';
  dateTo = '2025-12-31';

  activeFilters = signal<ActiveFilter[]>([
    { id: 'path',  label: 'Drépanocytose' },
    { id: 'age',   label: 'Âge: 0–18 ans' },
    { id: 'dates', label: '2023–2025' },
  ]);

  ngOnInit(): void {
    this.runSearch();
  }

  toggleFilters(): void {
    this.filtersOpen = !this.filtersOpen;
  }

  runSearch(): void {
    this.loading.set(true);
    this.error.set(null);

    const params: PatientSearchParams = {
      pathologie: this.heroQuery.trim() || this.pathology || undefined,
      ageMin: this.ageMin || undefined,
      ageMax: this.ageMax || undefined,
      dateDebut: this.dateFrom || undefined,
      dateFin: this.dateTo || undefined,
    };

    if (this.gender !== 'all') {
      params.sexe = this.gender;
    }
    if (this.service && this.service !== 'Tous les services') {
      params.serviceId = this.service;
    }

    this.patientSvc.search(params).subscribe({
      next: (data) => {
        this.results.set(data);
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.error.set('Erreur lors de la recherche.');
        this.results.set([]);
        this.loading.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  exportCsv(): void {
    const params: PatientSearchParams = {
      pathologie: this.heroQuery.trim() || this.pathology || undefined,
    };
    if (this.gender !== 'all') {
      params.sexe = this.gender;
    }
    if (this.service && this.service !== 'Tous les services') {
      params.serviceId = this.service;
    }

    this.exportSvc.exportCsv(params).subscribe({
      next: (blob) => this.exportSvc.downloadCsv(blob),
      error: () => {
        this.error.set('Export CSV impossible.');
        this.cdr.markForCheck();
      },
    });
  }

  removeFilter(id: string): void {
    this.activeFilters.update((filters) => filters.filter((f) => f.id !== id));
  }

  setGender(g: string): void {
    this.gender = g;
  }

  trackByIpp(_: number, p: SearchPatient): string | number {
    return p.id ?? p.ipp;
  }
}
