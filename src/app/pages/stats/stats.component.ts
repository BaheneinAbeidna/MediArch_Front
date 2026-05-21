import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  signal,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';

type DateRange = '7j' | '30j' | '3m' | '1an' | 'custom';

import { StatistiqueService } from '../../core/services/statistique.service';

interface HorizBar {
  label: string;
  count: number;
  pct: number;
  color: string;
}

interface MonthBar {
  value: number;
  heightPct: number;
  highlight: boolean;
}

interface PathologyRow {
  name: string;
  code: string;
  cases: number;
  avgAge: string;
  ratio: string;
  trend: string;
  trendClass: 'up' | 'down' | 'neutral';
}

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsComponent implements OnInit {
  private statSvc = inject(StatistiqueService);
  private cdr = inject(ChangeDetectorRef);

  activePeriod = signal<DateRange>('30j');

  readonly periods: { key: DateRange; label: string }[] = [
    { key: '7j',     label: '7 jours'      },
    { key: '30j',    label: '30 jours'     },
    { key: '3m',     label: '3 mois'       },
    { key: '1an',    label: '1 an'         },
    { key: 'custom', label: 'Personnalisé' },
  ];

  horizBars: HorizBar[] = [];
  monthBars: MonthBar[] = [];
  pathologyRows: PathologyRow[] = [];

  ngOnInit(): void {
    this.statSvc.getPathologyStats().subscribe(data => {
      // Map data to horizBars and pathologyRows
      this.horizBars = [];
      this.pathologyRows = [];
      this.cdr.markForCheck();
    });

    this.statSvc.getMonthlyAdmissions().subscribe(data => {
      // Map data to monthBars
      this.monthBars = [];
      this.cdr.markForCheck();
    });
  }

  setPeriod(key: DateRange): void {
    this.activePeriod.set(key);
  }

  trackByLabel(_: number, b: HorizBar): string { return b.label; }
  trackByCode(_: number, r: PathologyRow): string { return r.code; }
}
