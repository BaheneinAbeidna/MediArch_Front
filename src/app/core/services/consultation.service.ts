import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';
import { Consultation, ConsultationForm } from '../models/consultation.model';
import { mapApiConsultation } from '../utils/patient.mapper';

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
          return list.map((item) =>
            mapApiConsultation(item as Record<string, unknown>)
          );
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
      dateConsultation: p['dateTime'] ?? p['dateConsultation'],
      medecin: p['doctor'] ?? p['medecin'],
      codeCim10: p['diagnosisCode'] ?? p['codeCim10'],
      diagnostic: p['diagnosisCode'] ?? p['diagnostic'],
      traitement: p['treatment'] ?? p['traitement'],
      notes: p['notes'],
      statut: p['status'] ?? p['statut'],
      prochainRendezVous: p['nextAppointment'] ?? p['prochainRendezVous'],
    };
  }
}
