import type { Notificacion, TipoNotificacion } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let notificacionesMock: Notificacion[] = [
  {
    id: 'n1',
    tipo: 'ESTADO_CAMBIO',
    titulo: 'Trámite en proceso',
    mensaje: 'Tu trámite de habilitación comercial ha sido tomado por el área de Comercio y está siendo procesado.',
    expediente_id: '1',
    expediente_numero: 'EXP-2024-000001',
    leida: false,
    fecha: '2024-01-20T14:15:00Z',
  },
  {
    id: 'n2',
    tipo: 'OBSERVACION',
    titulo: 'Se requiere información adicional',
    mensaje: 'Se requiere indicar ubicación exacta con coordenadas o referencias más precisas para tu reclamo.',
    expediente_id: '2',
    expediente_numero: 'EXP-2024-000002',
    leida: false,
    fecha: '2024-01-19T10:00:00Z',
  },
  {
    id: 'n3',
    tipo: 'DERIVADO',
    titulo: 'Trámite derivado',
    mensaje: 'Tu trámite ha sido derivado al área de Comercio para evaluación técnica.',
    expediente_id: '1',
    expediente_numero: 'EXP-2024-000001',
    leida: true,
    fecha: '2024-01-17T11:20:00Z',
  },
  {
    id: 'n4',
    tipo: 'ESTADO_CAMBIO',
    titulo: 'Trámite en revisión',
    mensaje: 'Tu trámite ha sido recibido por Mesa de Entradas y está siendo revisado.',
    expediente_id: '1',
    expediente_numero: 'EXP-2024-000001',
    leida: true,
    fecha: '2024-01-16T09:00:00Z',
  },
];

export const notificacionesService = {
  async listar(_cuil: string): Promise<Notificacion[]> {
    await delay(400);
    return notificacionesMock.sort((a, b) => 
      new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );
  },

  async contarNoLeidas(_cuil: string): Promise<number> {
    await delay(200);
    return notificacionesMock.filter(n => !n.leida).length;
  },

  async marcarLeida(id: string): Promise<void> {
    await delay(200);
    const notif = notificacionesMock.find(n => n.id === id);
    if (notif) {
      notif.leida = true;
    }
  },

  async marcarTodasLeidas(_cuil: string): Promise<void> {
    await delay(300);
    notificacionesMock.forEach(n => {
      n.leida = true;
    });
  },

  async crear(datos: {
    tipo: TipoNotificacion;
    titulo: string;
    mensaje: string;
    expediente_id: string;
    expediente_numero: string;
    cuil_destinatario: string;
  }): Promise<Notificacion> {
    await delay(200);
    
    const nueva: Notificacion = {
      id: `n-${Date.now()}`,
      tipo: datos.tipo,
      titulo: datos.titulo,
      mensaje: datos.mensaje,
      expediente_id: datos.expediente_id,
      expediente_numero: datos.expediente_numero,
      leida: false,
      fecha: new Date().toISOString(),
    };
    
    notificacionesMock.unshift(nueva);
    return nueva;
  },
};
