import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';

@Injectable({ providedIn: 'root' })
export class StatistiqueService {
  private http = inject(HttpClient);

  getDashboardStats(): Observable<unknown> {
    return this.http.get(apiUrl(API_ENDPOINTS.statistiques.dashboard));
  }

  getPathologyStats(): Observable<unknown> {
    return this.http.get(apiUrl(API_ENDPOINTS.statistiques.pathologies));
  }

  getMonthlyAdmissions(): Observable<unknown> {
    return this.http.get(apiUrl(API_ENDPOINTS.statistiques.admissionsMensuelles));
  }

  getServiceDistribution(): Observable<unknown> {
    return this.http.get(apiUrl(API_ENDPOINTS.statistiques.repartitionService));
  }
}
