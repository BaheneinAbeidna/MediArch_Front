export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    signup: '/api/auth/signup',
    me: '/api/auth/me',
  },

  patients: {
    list: '/api/patients',
    count: '/api/patients/count',
    detail: (id: number | string) => `/api/patients/${id}`,
    create: '/api/patients',
    update: (id: number | string) => `/api/patients/${id}`,
    search: '/api/patients/search',
  },

  medecins: {
    list: '/api/medecins',
  },

  consultations: {
    listByPatient: (patientId: number | string) =>
      `/api/patients/${patientId}/consultations`,
    createByPatient: (patientId: number | string) =>
      `/api/patients/${patientId}/consultations`,
    update: (id: number | string) => `/api/consultations/${id}`,
    delete: (id: number | string) => `/api/consultations/${id}`,
  },

  imageries: {
    listByPatient: (patientId: number | string) =>
      `/api/patients/${patientId}/imageries`,
    uploadByPatient: (patientId: number | string) =>
      `/api/patients/${patientId}/imageries`,
    file: (id: number | string) => `/api/imageries/${id}/file`,
  },

  analyses: {
    listByPatient: (patientId: number | string) =>
      `/api/patients/${patientId}/analyses`,
    createByPatient: (patientId: number | string) =>
      `/api/patients/${patientId}/analyses`,
  },

  export: {
    csv: '/api/export/csv',
  },

  statistiques: {
    dashboard: '/api/statistiques/dashboard',
    pathologies: '/api/statistiques/pathologies',
    admissionsMensuelles: '/api/statistiques/admissions-mensuelles',
    repartitionService: '/api/statistiques/repartition-service',
  },
} as const;
