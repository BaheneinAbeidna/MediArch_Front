import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopbarComponent implements OnInit {
  private router = inject(Router);
  readonly auth = inject(AuthService);

  currentPage = 'Dashboard';

  private readonly pageNames: Record<string, string> = {
    dashboard: 'Dashboard',
    patients: 'Dossiers Patients',
    search: 'Recherche Avancée',
    dossier: 'Dossier Patient',
    stats: 'Statistiques',
  };

  ngOnInit(): void {
    this.updateBreadcrumb(this.router.url);

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => this.updateBreadcrumb((e as NavigationEnd).url));
  }

  private updateBreadcrumb(url: string): void {
    const segment = url.split('/')[1]?.split('?')[0] ?? 'dashboard';
    this.currentPage = this.pageNames[segment] ?? 'Dashboard';
  }
}
