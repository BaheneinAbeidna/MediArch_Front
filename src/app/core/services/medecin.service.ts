import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { apiUrl } from '../config/api-url';
import { Medecin } from '../models/medecin.model';

@Injectable({ providedIn: 'root' })
export class MedecinService {
  private http = inject(HttpClient);

  getAll(): Observable<Medecin[]> {
    return this.http.get<unknown>(apiUrl(API_ENDPOINTS.medecins.list)).pipe(
      map((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray((data as { content?: unknown[] })?.content)
            ? (data as { content: unknown[] }).content
            : [];

        return list.map((item) => this.mapMedecin(item as Record<string, unknown>));
      })
    );
  }

  private mapMedecin(api: Record<string, unknown>): Medecin {
    return {
      id: Number(api['id']),
      nom: String(api['nom'] ?? ''),
      prenom: String(api['prenom'] ?? ''),
      specialite: String(api['specialite'] ?? ''),
      email: String(api['email'] ?? ''),
      telephone: String(api['telephone'] ?? ''),
      serviceNom: String(api['serviceNom'] ?? ''),
    };
  }
}
