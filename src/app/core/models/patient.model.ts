export type StatusVariant = 'green' | 'amber' | 'red' | 'teal' | 'blue';

export interface Patient {
  id?: number;
  initials: string;
  color: string;
  name: string;
  ipp: string;
  dateOfBirth: string;
  gender: 'M' | 'F';
  bloodGroup: string;
  service: string;
  status: StatusVariant;
  statusLabel: string;
}

export interface SearchPatient {
  id?: number;
  ipp: string;
  name: string;
  initials: string;
  color: string;
  age: string;
  diagnosis: string;
  lastConsult: string;
  status: StatusVariant;
  statusLabel: string;
}

export type PatientSex = 'MASCULIN' | 'FEMININ';

export interface PatientRequest {
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: PatientSex;
  groupeSanguin: string;
  telephone: string;
  adresse: string;
  allergies?: string;
  antecedentsMedicaux?: string;
  medecinReferentId: number;
}

export interface PatientResponse {
  id?: number;
  ipp?: string;
  nom?: string;
  prenom?: string;
  dateNaissance?: string;
  sexe?: PatientSex | string;
  groupeSanguin?: string;
  telephone?: string;
  adresse?: string;
  allergies?: string;
  antecedentsMedicaux?: string;
  medecinReferentId?: number;
  [key: string]: unknown;
}
