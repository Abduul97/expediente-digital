export type TipoNotificacion = 
  | 'ESTADO_CAMBIO'
  | 'OBSERVACION'
  | 'APROBADO'
  | 'RECHAZADO'
  | 'DERIVADO'
  | 'INFORME';

export interface Notificacion {
  id: string;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  expediente_id: string;
  expediente_numero: string;
  leida: boolean;
  fecha: string;
}

export const NOTIFICACION_CONFIG: Record<TipoNotificacion, { icono: string; color: string }> = {
  ESTADO_CAMBIO: { icono: '🔄', color: '#2196F3' },
  OBSERVACION: { icono: '⚠️', color: '#FF9800' },
  APROBADO: { icono: '✅', color: '#4CAF50' },
  RECHAZADO: { icono: '❌', color: '#F44336' },
  DERIVADO: { icono: '➡️', color: '#9C27B0' },
  INFORME: { icono: '📝', color: '#607D8B' },
};
