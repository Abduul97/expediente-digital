export interface Area {
  id: string;
  nombre: string;
  descripcion: string;
}

export const AREAS_MUNICIPALES: Area[] = [
  { id: 'comercio', nombre: 'Comercio', descripcion: 'Habilitaciones comerciales y permisos' },
  { id: 'obras', nombre: 'Obras Particulares', descripcion: 'Permisos de construcción y planos' },
  { id: 'catastro', nombre: 'Catastro', descripcion: 'Información catastral y mensuras' },
  { id: 'transito', nombre: 'Tránsito', descripcion: 'Licencias y permisos vehiculares' },
  { id: 'ambiente', nombre: 'Medio Ambiente', descripcion: 'Evaluaciones ambientales' },
  { id: 'legal', nombre: 'Legales', descripcion: 'Asesoría legal y dictámenes' },
  { id: 'servicios', nombre: 'Servicios Públicos', descripcion: 'Reclamos de servicios municipales' },
];
