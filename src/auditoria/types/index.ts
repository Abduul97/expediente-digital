export type TipoAccion =
  | 'LOGIN'
  | 'LOGOUT'
  | 'CREAR_EXPEDIENTE'
  | 'CAMBIO_ESTADO'
  | 'TOMAR_EXPEDIENTE'
  | 'DERIVAR'
  | 'APROBAR'
  | 'RECHAZAR'
  | 'OBSERVAR'
  | 'AGREGAR_INFORME'
  | 'VER_EXPEDIENTE'
  | 'VER_DOCUMENTO';

export type TipoEntidad = 'EXPEDIENTE' | 'USUARIO' | 'DOCUMENTO' | 'SISTEMA';

export interface RegistroAuditoria {
  id: string;
  fecha: string;
  usuario_id: string;
  usuario_nombre: string;
  usuario_rol: string;
  accion: TipoAccion;
  entidad: TipoEntidad;
  entidad_id: string | null;
  entidad_numero: string | null;
  detalle: string;
  ip: string;
}

export interface FiltrosAuditoria {
  fecha_desde?: string;
  fecha_hasta?: string;
  usuario_id?: string;
  accion?: TipoAccion;
  entidad?: TipoEntidad;
  expediente_numero?: string;
}

export const ACCION_CONFIG: Record<TipoAccion, { label: string; color: string }> = {
  LOGIN: { label: 'Inicio de sesión', color: '#4CAF50' },
  LOGOUT: { label: 'Cierre de sesión', color: '#9E9E9E' },
  CREAR_EXPEDIENTE: { label: 'Crear expediente', color: '#2196F3' },
  CAMBIO_ESTADO: { label: 'Cambio de estado', color: '#FF9800' },
  TOMAR_EXPEDIENTE: { label: 'Tomar expediente', color: '#00BCD4' },
  DERIVAR: { label: 'Derivar', color: '#9C27B0' },
  APROBAR: { label: 'Aprobar', color: '#4CAF50' },
  RECHAZAR: { label: 'Rechazar', color: '#F44336' },
  OBSERVAR: { label: 'Observar', color: '#FF9800' },
  AGREGAR_INFORME: { label: 'Agregar informe', color: '#607D8B' },
  VER_EXPEDIENTE: { label: 'Ver expediente', color: '#78909C' },
  VER_DOCUMENTO: { label: 'Ver documento', color: '#78909C' },
};
