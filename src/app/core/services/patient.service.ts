import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';
import {
  Patient,
  PatientRequest,
  PatientResponse,
  SearchPatient,
} from '../models/patient.model';
import { AnalyseForm, ImagingItem, PatientAnalyse } from '../models/consultation.model';
import { PatientSearchParams } from '../models/search-params.model';
import { PageResponse, PatientPageParams } from '../models/page.model';
import {
  mapApiImaging,
  mapApiAnalyse,
  mapApiPatient,
  mapApiPatientList,
  mapApiSearchList,
} from '../utils/patient.mapper';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);

  getPatientCount(): Observable<number> {
    return this.http
      .get<unknown>(apiUrl(API_ENDPOINTS.patients.count))
      .pipe(map((data) => this.mapPatientCount(data)));
  }

  getPatientsPage(
    params: PatientPageParams = {}
  ): Observable<PageResponse<Patient>> {
    let httpParams = new HttpParams();
    if (params.page != null) {
      httpParams = httpParams.set('page', String(params.page));
    }
    if (params.size != null) {
      httpParams = httpParams.set('size', String(params.size));
    }
    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }
    return this.http
      .get<PageResponse<Record<string, unknown>>>(
        apiUrl(API_ENDPOINTS.patients.list),
        { params: httpParams }
      )
      .pipe(
        map((data) => ({
          content: mapApiPatientList(data),
          totalElements: data.totalElements ?? 0,
          totalPages: data.totalPages ?? 0,
          number: data.number ?? 0,
          size: data.size ?? params.size ?? 0,
          first: data.first ?? true,
          last: data.last ?? true,
          numberOfElements: data.numberOfElements ?? 0,
          empty: data.empty ?? true,
        }))
      );
  }

  getPatients(): Observable<Patient[]> {
    return this.getPatientsPage({ page: 0, size: 100, sort: 'nom,asc' }).pipe(
      map((page) => page.content)
    );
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

  createPatient(payload: PatientRequest): Observable<Patient> {
    return this.http
      .post<PatientResponse>(apiUrl(API_ENDPOINTS.patients.create), payload)
      .pipe(map((data) => mapApiPatient(data)));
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

  getAnalyses(patientId: number | string): Observable<PatientAnalyse[]> {
    return this.http
      .get<unknown>(apiUrl(API_ENDPOINTS.analyses.listByPatient(patientId)))
      .pipe(
        map((data) => {
          const list = Array.isArray(data)
            ? data
            : Array.isArray((data as { content?: unknown[] })?.content)
              ? (data as { content: unknown[] }).content
              : [];
          return list.map((item) =>
            mapApiAnalyse(item as Record<string, unknown>)
          );
        })
      );
  }

  createAnalyse(
    patientId: number | string,
    payload: Partial<AnalyseForm> | Record<string, unknown>
  ): Observable<PatientAnalyse> {
    return this.http
      .post<Record<string, unknown>>(
        apiUrl(API_ENDPOINTS.analyses.createByPatient(patientId)),
        this.toAnalysePayload(payload)
      )
      .pipe(map((data) => mapApiAnalyse(data)));
  }

  private mapPatientCount(data: unknown): number {
    if (typeof data === 'number') {
      return data;
    }

    if (typeof data === 'string') {
      return Number(data) || 0;
    }

    if (data && typeof data === 'object') {
      const record = data as Record<string, unknown>;
      const value =
        record['count'] ??
        record['total'] ??
        record['totalElements'] ??
        record['value'];

      return typeof value === 'number'
        ? value
        : typeof value === 'string'
          ? Number(value) || 0
          : 0;
    }

    return 0;
  }

  private toAnalysePayload(
    payload: Partial<AnalyseForm> | Record<string, unknown>
  ): Record<string, unknown> {
    const p = payload as Record<string, unknown>;
    return {
      typeAnalyse: p['typeAnalyse'],
      resultats: p['resultats'] || undefined,
      dateRealisation: p['dateRealisation'] || undefined,
      laboratoire: p['laboratoire'] || undefined,
    };
  }
}
