import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type KpiIconVariant = 'blue' | 'teal' | 'green' | 'amber';
export type KpiTrendType = 'up' | 'down' | 'warn';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kpi-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KpiCardComponent {
  @Input({ required: true }) value!: string;
  @Input({ required: true }) label!: string;
  @Input({ required: true }) trend!: string;
  @Input() trendType: KpiTrendType = 'up';
  @Input() iconVariant: KpiIconVariant = 'teal';
}
