export interface Documento {
  id: string;
  nombre: string;
  nombre_original: string;
  tipo_mime: string;
  tamaño: number;
  url: string;
  fecha_carga: string;
  subido_por: {
    id: string;
    nombre: string;
  };
}

export interface SubirDocumentoDTO {
  archivo: File;
  expediente_id: string;
}

export const TIPOS_PERMITIDOS = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const EXTENSIONES_PERMITIDAS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'];

export const MAX_TAMAÑO_MB = 10;
export const MAX_TAMAÑO_BYTES = MAX_TAMAÑO_MB * 1024 * 1024;

export function obtenerIconoTipo(tipoMime: string): string {
  if (tipoMime.startsWith('image/')) return '🖼️';
  if (tipoMime === 'application/pdf') return '📕';
  if (tipoMime.includes('word')) return '📘';
  return '📄';
}

export function formatearTamaño(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
