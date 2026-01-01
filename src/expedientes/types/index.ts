export type EstadoExpediente =
  | 'INICIADO'
  | 'EN_REVISION'
  | 'DERIVADO'
  | 'EN_PROCESO'
  | 'OBSERVADO'
  | 'APROBADO'
  | 'RECHAZADO'
  | 'FINALIZADO';

export type TipoTramite =
  | 'HABILITACION_COMERCIAL'
  | 'PERMISO_CONSTRUCCION'
  | 'RECLAMO'
  | 'SOLICITUD_GENERAL';

export interface Documento {
  id: string;
  nombre: string;
  nombre_original?: string;
  tipo?: string;
  tipo_mime?: string;
  tamaño?: number;
  url: string;
  fecha_carga: string;
  subido_por?: {
    id: string;
    nombre: string;
  };
}

export type TipoMovimiento = 
  | 'INICIO'
  | 'TOMAR'
  | 'DERIVAR'
  | 'APROBAR'
  | 'RECHAZAR'
  | 'OBSERVAR'
  | 'INFORME'
  | 'CAMBIO_ESTADO';

export interface MovimientoExpediente {
  id: string;
  tipo?: TipoMovimiento;
  estado_anterior: EstadoExpediente | null;
  estado_nuevo: EstadoExpediente;
  area_origen: string | null;
  area_destino: string | null;
  usuario: string;
  rol_usuario?: string;
  observacion: string;
  fecha: string;
  documentos_adjuntos?: number;
}

export interface Expediente {
  id: string;
  numero: string;
  tipo_tramite: TipoTramite;
  asunto: string;
  descripcion: string;
  estado: EstadoExpediente;
  fecha_inicio: string;
  fecha_actualizacion: string;
  ciudadano: {
    id: string;
    nombre: string;
    apellido: string;
    cuil: string;
  };
  area_actual: string | null;
  documentos: Documento[];
  movimientos: MovimientoExpediente[];
}

export interface CrearExpedienteDTO {
  tipo_tramite: TipoTramite;
  asunto: string;
  descripcion: string;
  documentos?: Documento[];
}

export const ESTADO_CONFIG: Record<EstadoExpediente, { label: string; color: string }> = {
  INICIADO: { label: 'Iniciado', color: '#2196F3' },
  EN_REVISION: { label: 'En Revisión', color: '#FF9800' },
  DERIVADO: { label: 'Derivado', color: '#9C27B0' },
  EN_PROCESO: { label: 'En Proceso', color: '#00BCD4' },
  OBSERVADO: { label: 'Observado', color: '#F44336' },
  APROBADO: { label: 'Aprobado', color: '#4CAF50' },
  RECHAZADO: { label: 'Rechazado', color: '#757575' },
  FINALIZADO: { label: 'Finalizado', color: '#607D8B' },
};

export const TIPO_TRAMITE_CONFIG: Record<TipoTramite, { label: string }> = {
  HABILITACION_COMERCIAL: { label: 'Habilitación Comercial' },
  PERMISO_CONSTRUCCION: { label: 'Permiso de Construcción' },
  RECLAMO: { label: 'Reclamo' },
  SOLICITUD_GENERAL: { label: 'Solicitud General' },
};

export const TIPO_MOVIMIENTO_CONFIG: Record<TipoMovimiento, { label: string; icono: string; color: string }> = {
  INICIO: { label: 'Trámite iniciado', icono: '📄', color: '#2196F3' },
  TOMAR: { label: 'Expediente tomado', icono: '👤', color: '#00BCD4' },
  DERIVAR: { label: 'Derivado', icono: '📤', color: '#9C27B0' },
  APROBAR: { label: 'Aprobado', icono: '✅', color: '#4CAF50' },
  RECHAZAR: { label: 'Rechazado', icono: '❌', color: '#f44336' },
  OBSERVAR: { label: 'Observación', icono: '⚠️', color: '#FF9800' },
  INFORME: { label: 'Informe agregado', icono: '📋', color: '#607D8B' },
  CAMBIO_ESTADO: { label: 'Cambio de estado', icono: '🔄', color: '#666' },
};
