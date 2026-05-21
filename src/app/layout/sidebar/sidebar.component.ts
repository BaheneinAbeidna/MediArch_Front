import { DecimalPipe, NgIf } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PatientService } from '../../core/services/patient.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [DecimalPipe, NgIf, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent implements OnInit {
  readonly auth = inject(AuthService);
  private patientSvc = inject(PatientService);
  private cdr = inject(ChangeDetectorRef);

  patientCount = signal<number | null>(null);

  ngOnInit(): void {
    this.patientSvc.getPatientCount().subscribe({
      next: (count) => {
        this.patientCount.set(count);
        this.cdr.markForCheck();
      },
    });
  }

  logout(): void {
    this.auth.logout();
  }
}
