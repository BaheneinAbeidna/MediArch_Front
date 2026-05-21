import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';
import { Patient, SearchPatient } from '../models/patient.model';
import { ImagingItem } from '../models/consultation.model';
import { PatientSearchParams } from '../models/search-params.model';
import {
  mapApiImaging,
  mapApiPatient,
  mapApiPatientList,
  mapApiSearchList,
} from '../utils/patient.mapper';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);

  getPatients(): Observable<Patient[]> {
    return this.http
      .get<unknown>(apiUrl(API_ENDPOINTS.patients.list))
      .pipe(map((data) => mapApiPatientList(data)));
  }

  getPatientById(id: number | string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      apiUrl(API_ENDPOINTS.patients.detail(id))
    );
  }

  /** @deprecated Use getPatientById — kept for dossier component compatibility */
  getPatientDetails(id: number | string): Observable<Record<string, unknown>> {
    return this.getPatientById(id);
  }

  createPatient(payload: Record<string, unknown>): Observable<unknown> {
    return this.http.post(apiUrl(API_ENDPOINTS.patients.create), payload);
  }

  updatePatient(
    id: number | string,
    payload: Record<string, unknown>
  ): Observable<unknown> {
    return this.http.put(apiUrl(API_ENDPOINTS.patients.update(id)), payload);
  }

  search(params: PatientSearchParams): Observable<SearchPatient[]> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http
      .get<unknown>(apiUrl(API_ENDPOINTS.patients.search), { params: httpParams })
      .pipe(map((data) => mapApiSearchList(data)));
  }

  getImageries(patientId: number | string): Observable<ImagingItem[]> {
    return this.http
      .get<unknown>(apiUrl(API_ENDPOINTS.imageries.listByPatient(patientId)))
      .pipe(
        map((data) => {
          const list = Array.isArray(data)
            ? data
            : Array.isArray((data as { content?: unknown[] })?.content)
              ? (data as { content: unknown[] }).content
              : [];
          return list.map((item) =>
            mapApiImaging(item as Record<string, unknown>)
          );
        })
      );
  }

  uploadImagery(
    patientId: number | string,
    file: File,
    extra?: Record<string, string>
  ): Observable<unknown> {
    const formData = new FormData();
    formData.append('file', file);
    if (extra) {
      Object.entries(extra).forEach(([k, v]) => formData.append(k, v));
    }
    return this.http.post(
      apiUrl(API_ENDPOINTS.imageries.uploadByPatient(patientId)),
      formData
    );
  }

  getImageryFileUrl(id: number | string): string {
    return apiUrl(API_ENDPOINTS.imageries.file(id));
  }
}
