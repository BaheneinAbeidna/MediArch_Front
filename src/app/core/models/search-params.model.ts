export interface PatientSearchParams {
  pathologie?: string;
  sexe?: string;
  serviceId?: string | number;
  statut?: string;
  dateDebut?: string;
  dateFin?: string;
  ageMin?: string | number;
  ageMax?: string | number;
}

export interface CsvExportParams {
  pathologie?: string;
  sexe?: string;
  serviceId?: string | number;
  statut?: string;
}
