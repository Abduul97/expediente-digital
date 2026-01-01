import type { Documento } from '../types';
import { TIPOS_PERMITIDOS, MAX_TAMAÑO_BYTES } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const documentosStorage: Map<string, { file: File; dataUrl: string }> = new Map();

export const documentosService = {
  async subir(
    archivo: File,
    expedienteId: string,
    usuario: { id: string; nombre: string }
  ): Promise<Documento> {
    if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
      throw new Error('Tipo de archivo no permitido');
    }

    if (archivo.size > MAX_TAMAÑO_BYTES) {
      throw new Error('El archivo excede el tamaño máximo de 10MB');
    }

    await delay(800);

    const dataUrl = await this.fileToDataUrl(archivo);
    const id = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    documentosStorage.set(id, { file: archivo, dataUrl });

    const documento: Documento = {
      id,
      nombre: `${expedienteId}_${archivo.name}`,
      nombre_original: archivo.name,
      tipo_mime: archivo.type,
      tamaño: archivo.size,
      url: dataUrl,
      fecha_carga: new Date().toISOString(),
      subido_por: usuario,
    };

    return documento;
  },

  async eliminar(documentoId: string): Promise<void> {
    await delay(300);
    documentosStorage.delete(documentoId);
  },

  async obtenerUrl(documentoId: string): Promise<string | null> {
    const stored = documentosStorage.get(documentoId);
    return stored?.dataUrl || null;
  },

  fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  validarArchivo(archivo: File): { valido: boolean; error?: string } {
    if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
      return { 
        valido: false, 
        error: `Tipo no permitido. Use: PDF, JPG, PNG, DOC, DOCX` 
      };
    }

    if (archivo.size > MAX_TAMAÑO_BYTES) {
      return { 
        valido: false, 
        error: `El archivo excede 10MB` 
      };
    }

    return { valido: true };
  },
};
