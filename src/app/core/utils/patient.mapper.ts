import { Patient, SearchPatient, StatusVariant } from '../models/patient.model';
import {
  Consultation,
  ImagingItem,
  PatientAnalyse,
} from '../models/consultation.model';

const AVATAR_COLORS = [
  '#0D9488', '#1D4ED8', '#7C3AED', '#D97706',
  '#059669', '#DC2626', '#0891B2', '#BE185D',
];

function avatarColor(id?: number): string {
  if (id == null) return AVATAR_COLORS[0];
  return AVATAR_COLORS[Math.abs(id) % AVATAR_COLORS.length];
}

function formatDate(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string' && value.includes('/')) return value;
  const d = new Date(String(value));
  if (isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('fr-FR');
}

function mapStatusVariant(statut?: string): StatusVariant {
  const s = (statut ?? '').toUpperCase();
  if (s.includes('CRIT')) return 'red';
  if (s.includes('OBSERV') || s.includes('OBS')) return 'amber';
  if (s.includes('HOSPIT') || s.includes('HOSP')) return 'teal';
  if (s.includes('ARCH')) return 'blue';
  return 'green';
}

function mapStatusLabel(statut?: string): string {
  const s = (statut ?? '').toUpperCase();
  if (s.includes('CRIT')) return 'Critique';
  if (s.includes('OBSERV') || s.includes('OBS')) return 'En observation';
  if (s.includes('HOSPIT') || s.includes('HOSP')) return 'Hospitalisé';
  if (s.includes('ARCH')) return 'Archivé';
  if (s.includes('ACTIF')) return 'Actif';
  return statut || 'Stable';
}

function serviceName(api: Record<string, unknown>): string {
  const svc = api['service'];
  if (svc && typeof svc === 'object' && 'nom' in (svc as object)) {
    return String((svc as { nom?: string }).nom ?? '');
  }
  return typeof svc === 'string' ? svc : '';
}

export function mapApiPatient(api: Record<string, unknown>): Patient {
  const prenom = String(api['prenom'] ?? '');
  const nom = String(api['nom'] ?? '');
  const name =
    `${prenom} ${nom}`.trim() ||
    String(api['nomComplet'] ?? api['name'] ?? '');

  return {
    id: Number(api['id']),
    initials: (
      (prenom[0] ?? '') + (nom[0] ?? '') ||
      name.slice(0, 2)
    ).toUpperCase(),
    color: avatarColor(Number(api['id'])),
    name,
    ipp: String(api['ipp'] ?? ''),
    dateOfBirth: formatDate(api['dateNaissance'] ?? api['dateOfBirth']),
    gender: (() => {
      const sexe = String(api['sexe'] ?? api['gender'] ?? '').toUpperCase();
      return sexe === 'F' || sexe === 'FEMININ' || sexe === 'FEMME' ? 'F' : 'M';
    })(),
    bloodGroup: String(api['groupeSanguin'] ?? api['bloodGroup'] ?? ''),
    service: serviceName(api),
    status: mapStatusVariant(String(api['statut'] ?? api['status'] ?? '')),
    statusLabel: mapStatusLabel(String(api['statut'] ?? api['statusLabel'] ?? '')),
  };
}

export function mapApiSearchPatient(api: Record<string, unknown>): SearchPatient {
  const base = mapApiPatient(api);
  const age =
    api['age'] != null
      ? `${api['age']} ans`
      : api['ageLabel']
        ? String(api['ageLabel'])
        : '';

  return {
    ...base,
    age,
    diagnosis: String(
      api['pathologie'] ??
        api['diagnostic'] ??
        api['diagnosis'] ??
        api['diagnosticPrincipal'] ??
        ''
    ),
    lastConsult: formatDate(
      api['derniereConsultation'] ??
        api['lastConsult'] ??
        api['dateDerniereConsultation']
    ),
  };
}

export function mapApiConsultation(api: Record<string, unknown>): Consultation {
  const statut = String(api['statut'] ?? api['status'] ?? 'Stable');
  return {
    id: api['id'] == null ? undefined : Number(api['id']),
    date: formatDate(api['dateConsultation'] ?? api['date'] ?? api['dateTime']),
    doctor: String(api['medecin'] ?? api['doctor'] ?? api['medecinNom'] ?? ''),
    diagnosisCode: String(
      api['diagnosticCim10'] ?? api['codeCim10'] ?? api['diagnosisCode'] ?? ''
    ),
    diagnosis: String(
      api['diagnosticLibelle'] ??
        api['diagnostic'] ??
        api['diagnosis'] ??
        api['diagnosisCode'] ??
        ''
    ),
    treatment: String(api['traitement'] ?? api['treatment'] ?? ''),
    notes: api['notes'] != null ? String(api['notes']) : undefined,
    status: statut,
    statusColor: mapStatusVariant(statut),
    nextAppointment:
      api['prochainRdv'] != null || api['prochainRendezVous'] != null
        ? formatDate(api['prochainRdv'] ?? api['prochainRendezVous'])
        : undefined,
    bloodPressure:
      api['tensionArterielle'] != null
        ? String(api['tensionArterielle'])
        : undefined,
    temperature:
      api['temperature'] != null ? String(api['temperature']) : undefined,
    heartRate:
      api['frequenceCardiaque'] != null
        ? String(api['frequenceCardiaque'])
        : undefined,
  };
}

export function mapApiImaging(api: Record<string, unknown>): ImagingItem {
  const rawType = String(api['type'] ?? api['typeImagerie'] ?? 'radio').toLowerCase();
  let type: ImagingItem['type'] = 'radio';
  if (rawType.includes('irm') || rawType.includes('mri')) type = 'irm';
  else if (rawType.includes('scan') || rawType.includes('ct')) type = 'scanner';

  const typeLabels: Record<ImagingItem['type'], string> = {
    radio: 'Radio',
    irm: 'IRM',
    scanner: 'Scanner',
  };

  return {
    type,
    typeLabel: String(api['typeLabel'] ?? typeLabels[type]),
    title: String(api['titre'] ?? api['title'] ?? api['libelle'] ?? 'Imagerie'),
    date: formatDate(api['date'] ?? api['dateExamen'] ?? api['createdAt']),
    doctor: String(api['medecin'] ?? api['doctor'] ?? ''),
  };
}

export function mapApiAnalyse(api: Record<string, unknown>): PatientAnalyse {
  return {
    id: api['id'] == null ? undefined : Number(api['id']),
    typeAnalyse: String(api['typeAnalyse'] ?? api['type'] ?? api['name'] ?? ''),
    resultats:
      api['resultats'] == null
        ? undefined
        : typeof api['resultats'] === 'string'
          ? api['resultats']
          : JSON.stringify(api['resultats']),
    dateRealisation:
      api['dateRealisation'] == null
        ? undefined
        : String(api['dateRealisation']),
    laboratoire:
      api['laboratoire'] == null ? undefined : String(api['laboratoire']),
  };
}

export function mapApiPatientList(data: unknown): Patient[] {
  const list = Array.isArray(data)
    ? data
    : Array.isArray((data as { content?: unknown[] })?.content)
      ? (data as { content: unknown[] }).content
      : [];
  return list.map((item) => mapApiPatient(item as Record<string, unknown>));
}

export function mapApiSearchList(data: unknown): SearchPatient[] {
  const list = Array.isArray(data)
    ? data
    : Array.isArray((data as { content?: unknown[] })?.content)
      ? (data as { content: unknown[] }).content
      : [];
  return list.map((item) =>
    mapApiSearchPatient(item as Record<string, unknown>)
  );
}
