import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { ChipComponent } from '../../shared/components/chip/chip.component';
import { PatientService } from '../../core/services/patient.service';
import { StatistiqueService } from '../../core/services/statistique.service';
import { AuthService } from '../../core/services/auth.service';
import { Patient } from '../../core/models/patient.model';

interface ChartBar {
  d1Pct: number;
  d2Pct: number;
  d3Pct: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, KpiCardComponent, ChipComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);

  private patientSvc = inject(PatientService);
  private statSvc = inject(StatistiqueService);
  private cdr = inject(ChangeDetectorRef);

  recentPatients: Patient[] = [];
  chartBars: ChartBar[] = [];

  readonly donutSegments = [
    { color: '#0D9488', label: 'Méd. Interne', pct: '40%' },
    { color: '#1D4ED8', label: 'Pédiatrie',    pct: '23%' },
    { color: '#D97706', label: 'Urgences',      pct: '15%' },
    { color: '#7C3AED', label: 'Chirurgie',     pct: '9%'  },
    { color: '#CBD5E1', label: 'Autres',         pct: '13%' },
  ];

  ngOnInit(): void {
    this.patientSvc
      .getPatientsPage({ page: 0, size: 5, sort: 'createdAt,desc' })
      .subscribe({
        next: (res) => {
          this.recentPatients = res.content;
          this.cdr.markForCheck();
        },
      });

    this.statSvc.getDashboardStats().subscribe({
      next: () => this.cdr.markForCheck(),
    });

    this.chartBars = this.buildChartBars();
  }

  trackByIpp(_: number, p: Patient): string | number {
    return p.id ?? p.ipp;
  }

  private buildChartBars(): ChartBar[] {
    const d1 = [12,18,15,22,28,25,30,26,32,35,38,42,40,44,47,43,50,48,52,55,58,54,60,62,58,65,70,68,72,75];
    const d2 = [20,22,18,25,20,28,24,30,26,22,28,32,30,26,28,32,30,28,32,30,26,28,24,28,30,26,24,28,30,26];
    const d3 = [30,28,32,30,35,32,28,30,32,36,30,28,32,30,28,34,32,36,32,30,28,34,36,32,30,34,32,30,34,36];
    const max = Math.max(...d1, ...d2, ...d3);
    return d1.map((_, i) => ({
      d1Pct: (d1[i] / max) * 100,
      d2Pct: (d2[i] / max) * 100,
      d3Pct: (d3[i] / max) * 100,
    }));
  }
}
