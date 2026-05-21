import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';
import { Consultation, ConsultationForm } from '../models/consultation.model';
import { mapApiConsultation } from '../utils/patient.mapper';

function consultationTime(item: unknown): number {
  const api = item as Record<string, unknown>;
  const raw = api['dateConsultation'] ?? api['date'] ?? api['dateTime'];
  const time = raw ? new Date(String(raw)).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
}

@Injectable({ providedIn: 'root' })
export class ConsultationService {
  private http = inject(HttpClient);

  getByPatient(patientId: number | string): Observable<Consultation[]> {
    return this.http
      .get<unknown>(apiUrl(API_ENDPOINTS.consultations.listByPatient(patientId)))
      .pipe(
        map((data) => {
          const list = Array.isArray(data)
            ? data
            : Array.isArray((data as { content?: unknown[] })?.content)
              ? (data as { content: unknown[] }).content
              : [];
          return [...list]
            .sort((a, b) => consultationTime(b) - consultationTime(a))
            .map((item) => mapApiConsultation(item as Record<string, unknown>));
        })
      );
  }

  create(
    patientId: number | string,
    payload: Partial<ConsultationForm> | Record<string, unknown>
  ): Observable<unknown> {
    return this.http.post(
      apiUrl(API_ENDPOINTS.consultations.createByPatient(patientId)),
      this.toApiPayload(payload)
    );
  }

  update(
    id: number | string,
    payload: Partial<ConsultationForm> | Record<string, unknown>
  ): Observable<unknown> {
    return this.http.put(
      apiUrl(API_ENDPOINTS.consultations.update(id)),
      this.toApiPayload(payload)
    );
  }

  delete(id: number | string): Observable<unknown> {
    return this.http.delete(apiUrl(API_ENDPOINTS.consultations.delete(id)));
  }

  private toApiPayload(
    payload: Partial<ConsultationForm> | Record<string, unknown>
  ): Record<string, unknown> {
    const p = payload as Record<string, unknown>;
    return {
      medecinId: this.toNumber(p['medecinId']),
      dateConsultation: this.toLocalDateTime(p['dateTime'] ?? p['dateConsultation']),
      diagnosticCim10: p['diagnosisCode'] ?? p['diagnosticCim10'] ?? p['codeCim10'],
      diagnosticLibelle:
        p['diagnosisLabel'] ??
        p['diagnosis'] ??
        p['diagnosticLibelle'] ??
        p['diagnostic'],
      traitement: p['treatment'] ?? p['traitement'],
      notes: p['notes'],
      prochainRdv: p['nextAppointment'] ?? p['prochainRdv'] ?? p['prochainRendezVous'],
      tensionArterielle: p['bloodPressure'] ?? p['tensionArterielle'],
      temperature: this.toNumber(p['temperature']),
      frequenceCardiaque: this.toNumber(p['heartRate'] ?? p['frequenceCardiaque']),
    };
  }

  private toNumber(value: unknown): number | undefined {
    if (value === null || value === undefined || value === '') {
      return undefined;
    }

    const numberValue = Number(value);
    return Number.isNaN(numberValue) ? undefined : numberValue;
  }

  private toLocalDateTime(value: unknown): unknown {
    if (typeof value !== 'string') {
      return value;
    }

    return value.length === 16 ? `${value}:00` : value;
  }
}
