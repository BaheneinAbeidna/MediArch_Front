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
