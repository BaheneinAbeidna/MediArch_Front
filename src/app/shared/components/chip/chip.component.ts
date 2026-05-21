import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusVariant } from '../../../core/models/patient.model';

@Component({
  selector: 'app-chip',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="chip" [ngClass]="variant">{{ label }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipComponent {
  @Input({ required: true }) label!: string;
  @Input() variant: StatusVariant = 'green';
}
