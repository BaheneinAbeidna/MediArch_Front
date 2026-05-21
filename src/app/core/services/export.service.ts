import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';
import { CsvExportParams } from '../models/search-params.model';

@Injectable({ providedIn: 'root' })
export class ExportService {
  private http = inject(HttpClient);

  exportCsv(params?: CsvExportParams): Observable<Blob> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          httpParams = httpParams.set(key, String(value));
        }
      });
    }
    return this.http.get(apiUrl(API_ENDPOINTS.export.csv), {
      params: httpParams,
      responseType: 'blob',
    });
  }

  downloadCsv(blob: Blob, filename = 'patients-export.csv'): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}
