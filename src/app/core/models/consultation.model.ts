import { StatusVariant } from './patient.model';

export interface Consultation {
  id?: number;
  date: string;
  doctor: string;
  diagnosisCode: string;
  diagnosis: string;
  treatment: string;
  notes?: string;
  status: string;
  statusColor: StatusVariant;
  nextAppointment?: string;
  bloodPressure?: string;
  temperature?: string;
  heartRate?: string;
}

export interface TimelineEvent {
  date: string;
  title: string;
  subtitle: string;
  color: 'green' | 'amber' | 'red' | 'teal';
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  status: 'active' | 'prn';
}

export interface VitalSign {
  label: string;
  value: string;
  color: 'green' | 'navy';
}

export interface LabResult {
  name: string;
  value: string;
  unit: string;
  normalRange: string;
  status: 'normal' | 'abnormal' | 'borderline';
  statusLabel: string;
}

export interface PatientAnalyse {
  id?: number;
  typeAnalyse: string;
  resultats?: string;
  dateRealisation?: string;
  laboratoire?: string;
}

export interface AnalyseForm {
  typeAnalyse: string;
  resultats: string;
  dateRealisation: string;
  laboratoire: string;
}

export interface ImagingItem {
  type: 'radio' | 'irm' | 'scanner';
  typeLabel: string;
  title: string;
  date: string;
  doctor: string;
}

export interface PatientDocument {
  name: string;
  size: string;
  date: string;
  uploadedBy: string;
  bgColor: string;
  iconColor: string;
}

export interface ConsultationForm {
  dateTime: string;
  medecinId: number | string;
  diagnosisCode: string;
  diagnosisLabel: string;
  treatment: string;
  notes: string;
  nextAppointment: string;
  bloodPressure: string;
  temperature: number | string | null;
  heartRate: number | string | null;
}
