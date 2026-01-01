import type { Expediente, CrearExpedienteDTO, EstadoExpediente } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let expedientesMock: Expediente[] = [
  {
    id: '1',
    numero: 'EXP-2024-000001',
    tipo_tramite: 'HABILITACION_COMERCIAL',
    asunto: 'Habilitación local gastronómico',
    descripcion: 'Solicitud de habilitación para restaurante en Av. Principal 123',
    estado: 'EN_PROCESO',
    fecha_inicio: '2024-01-15T10:30:00Z',
    fecha_actualizacion: '2024-01-20T14:15:00Z',
    ciudadano: {
      id: '1',
      nombre: 'Juan',
      apellido: 'Pérez',
      cuil: '20304050607',
    },
    area_actual: 'Comercio',
    documentos: [
      { id: 'd1', nombre: 'DNI Titular', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-15T10:30:00Z' },
      { id: 'd2', nombre: 'Contrato de Alquiler', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-15T10:32:00Z' },
    ],
    movimientos: [
      {
        id: 'm1',
        tipo: 'INICIO' as const,
        estado_anterior: null,
        estado_nuevo: 'INICIADO',
        area_origen: null,
        area_destino: null,
        usuario: 'Juan Pérez',
        rol_usuario: 'Ciudadano',
        observacion: 'Trámite iniciado por el ciudadano',
        fecha: '2024-01-15T10:30:00Z',
        documentos_adjuntos: 2,
      },
      {
        id: 'm2',
        tipo: 'TOMAR' as const,
        estado_anterior: 'INICIADO',
        estado_nuevo: 'EN_REVISION',
        area_origen: null,
        area_destino: 'Mesa de Entradas',
        usuario: 'María García',
        rol_usuario: 'Mesa de Entradas',
        observacion: 'Documentación recibida, en revisión',
        fecha: '2024-01-16T09:00:00Z',
      },
      {
        id: 'm3',
        tipo: 'DERIVAR' as const,
        estado_anterior: 'EN_REVISION',
        estado_nuevo: 'DERIVADO',
        area_origen: 'Mesa de Entradas',
        area_destino: 'Comercio',
        usuario: 'María García',
        rol_usuario: 'Mesa de Entradas',
        observacion: 'Derivado al área de Comercio para evaluación técnica',
        fecha: '2024-01-17T11:20:00Z',
      },
      {
        id: 'm4',
        tipo: 'TOMAR' as const,
        estado_anterior: 'DERIVADO',
        estado_nuevo: 'EN_PROCESO',
        area_origen: 'Comercio',
        area_destino: 'Comercio',
        usuario: 'Carlos López',
        rol_usuario: 'Operador Comercio',
        observacion: 'Expediente tomado, iniciando análisis',
        fecha: '2024-01-20T14:15:00Z',
      },
    ],
  },
  {
    id: '2',
    numero: 'EXP-2024-000002',
    tipo_tramite: 'RECLAMO',
    asunto: 'Bache en calle',
    descripcion: 'Reclamo por bache de gran tamaño en calle San Martín al 500',
    estado: 'OBSERVADO',
    fecha_inicio: '2024-01-18T16:45:00Z',
    fecha_actualizacion: '2024-01-19T10:00:00Z',
    ciudadano: {
      id: '1',
      nombre: 'Juan',
      apellido: 'Pérez',
      cuil: '20304050607',
    },
    area_actual: 'Mesa de Entradas',
    documentos: [
      { id: 'd3', nombre: 'Foto del bache', tipo: 'image/jpeg', url: '#', fecha_carga: '2024-01-18T16:45:00Z' },
    ],
    movimientos: [
      {
        id: 'm5',
        estado_anterior: null,
        estado_nuevo: 'INICIADO',
        area_origen: null,
        area_destino: null,
        usuario: 'Juan Pérez',
        observacion: 'Reclamo iniciado',
        fecha: '2024-01-18T16:45:00Z',
      },
      {
        id: 'm6',
        estado_anterior: 'INICIADO',
        estado_nuevo: 'OBSERVADO',
        area_origen: null,
        area_destino: 'Mesa de Entradas',
        usuario: 'María García',
        observacion: 'Se requiere indicar ubicación exacta con coordenadas o referencias más precisas',
        fecha: '2024-01-19T10:00:00Z',
      },
    ],
  },
  {
    id: '3',
    numero: 'EXP-2024-000003',
    tipo_tramite: 'PERMISO_CONSTRUCCION',
    asunto: 'Ampliación vivienda unifamiliar',
    descripcion: 'Solicitud de permiso para ampliar vivienda en planta alta, 50m2 adicionales',
    estado: 'INICIADO',
    fecha_inicio: '2024-01-21T09:15:00Z',
    fecha_actualizacion: '2024-01-21T09:15:00Z',
    ciudadano: {
      id: '5',
      nombre: 'Ana',
      apellido: 'Martínez',
      cuil: '27123456789',
    },
    area_actual: null,
    documentos: [
      { id: 'd4', nombre: 'Plano de obra', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-21T09:15:00Z' },
      { id: 'd5', nombre: 'Título de propiedad', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-21T09:16:00Z' },
    ],
    movimientos: [
      {
        id: 'm7',
        estado_anterior: null,
        estado_nuevo: 'INICIADO',
        area_origen: null,
        area_destino: null,
        usuario: 'Ana Martínez',
        observacion: 'Trámite iniciado por el ciudadano',
        fecha: '2024-01-21T09:15:00Z',
      },
    ],
  },
  {
    id: '4',
    numero: 'EXP-2024-000004',
    tipo_tramite: 'HABILITACION_COMERCIAL',
    asunto: 'Habilitación kiosco',
    descripcion: 'Habilitación para kiosco y venta de artículos de librería en Belgrano 456',
    estado: 'INICIADO',
    fecha_inicio: '2024-01-21T11:30:00Z',
    fecha_actualizacion: '2024-01-21T11:30:00Z',
    ciudadano: {
      id: '6',
      nombre: 'Roberto',
      apellido: 'Sánchez',
      cuil: '20987654321',
    },
    area_actual: null,
    documentos: [
      { id: 'd6', nombre: 'DNI Titular', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-21T11:30:00Z' },
    ],
    movimientos: [
      {
        id: 'm8',
        estado_anterior: null,
        estado_nuevo: 'INICIADO',
        area_origen: null,
        area_destino: null,
        usuario: 'Roberto Sánchez',
        observacion: 'Trámite iniciado por el ciudadano',
        fecha: '2024-01-21T11:30:00Z',
      },
    ],
  },
  {
    id: '5',
    numero: 'EXP-2024-000005',
    tipo_tramite: 'SOLICITUD_GENERAL',
    asunto: 'Poda de árbol en vereda',
    descripcion: 'Solicito poda de árbol que obstruye cables y representa peligro en Mitre 789',
    estado: 'INICIADO',
    fecha_inicio: '2024-01-21T14:00:00Z',
    fecha_actualizacion: '2024-01-21T14:00:00Z',
    ciudadano: {
      id: '7',
      nombre: 'Laura',
      apellido: 'González',
      cuil: '27555666777',
    },
    area_actual: null,
    documentos: [
      { id: 'd7', nombre: 'Foto del árbol', tipo: 'image/jpeg', url: '#', fecha_carga: '2024-01-21T14:00:00Z' },
    ],
    movimientos: [
      {
        id: 'm9',
        estado_anterior: null,
        estado_nuevo: 'INICIADO',
        area_origen: null,
        area_destino: null,
        usuario: 'Laura González',
        observacion: 'Solicitud iniciada por el ciudadano',
        fecha: '2024-01-21T14:00:00Z',
      },
    ],
  },
  {
    id: '6',
    numero: 'EXP-2024-000006',
    tipo_tramite: 'HABILITACION_COMERCIAL',
    asunto: 'Habilitación panadería',
    descripcion: 'Solicitud de habilitación para panadería y confitería en calle Rivadavia 234',
    estado: 'DERIVADO',
    fecha_inicio: '2024-01-19T08:00:00Z',
    fecha_actualizacion: '2024-01-20T10:30:00Z',
    ciudadano: {
      id: '8',
      nombre: 'Patricia',
      apellido: 'Rodríguez',
      cuil: '27888999000',
    },
    area_actual: 'Comercio',
    documentos: [
      { id: 'd8', nombre: 'DNI Titular', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-19T08:00:00Z' },
      { id: 'd9', nombre: 'Habilitación Bromatológica', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-19T08:05:00Z' },
      { id: 'd10', nombre: 'Plano del local', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-19T08:10:00Z' },
    ],
    movimientos: [
      {
        id: 'm10',
        estado_anterior: null,
        estado_nuevo: 'INICIADO',
        area_origen: null,
        area_destino: null,
        usuario: 'Patricia Rodríguez',
        observacion: 'Trámite iniciado por el ciudadano',
        fecha: '2024-01-19T08:00:00Z',
      },
      {
        id: 'm11',
        estado_anterior: 'INICIADO',
        estado_nuevo: 'EN_REVISION',
        area_origen: null,
        area_destino: 'Mesa de Entradas',
        usuario: 'María García',
        observacion: 'Documentación completa, en revisión',
        fecha: '2024-01-19T14:00:00Z',
      },
      {
        id: 'm12',
        estado_anterior: 'EN_REVISION',
        estado_nuevo: 'DERIVADO',
        area_origen: 'Mesa de Entradas',
        area_destino: 'Comercio',
        usuario: 'María García',
        observacion: 'Derivado a Comercio para verificación de requisitos de habilitación gastronómica',
        fecha: '2024-01-20T10:30:00Z',
      },
    ],
  },
  {
    id: '7',
    numero: 'EXP-2024-000007',
    tipo_tramite: 'HABILITACION_COMERCIAL',
    asunto: 'Habilitación ferretería',
    descripcion: 'Habilitación comercial para ferretería y artículos del hogar en Av. España 567',
    estado: 'DERIVADO',
    fecha_inicio: '2024-01-18T11:20:00Z',
    fecha_actualizacion: '2024-01-19T16:00:00Z',
    ciudadano: {
      id: '9',
      nombre: 'Miguel',
      apellido: 'Fernández',
      cuil: '20777888999',
    },
    area_actual: 'Comercio',
    documentos: [
      { id: 'd11', nombre: 'DNI Titular', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-18T11:20:00Z' },
      { id: 'd12', nombre: 'Contrato de locación', tipo: 'application/pdf', url: '#', fecha_carga: '2024-01-18T11:25:00Z' },
    ],
    movimientos: [
      {
        id: 'm13',
        estado_anterior: null,
        estado_nuevo: 'INICIADO',
        area_origen: null,
        area_destino: null,
        usuario: 'Miguel Fernández',
        observacion: 'Trámite iniciado por el ciudadano',
        fecha: '2024-01-18T11:20:00Z',
      },
      {
        id: 'm14',
        estado_anterior: 'INICIADO',
        estado_nuevo: 'EN_REVISION',
        area_origen: null,
        area_destino: 'Mesa de Entradas',
        usuario: 'María García',
        observacion: 'Documentación recibida',
        fecha: '2024-01-18T15:00:00Z',
      },
      {
        id: 'm15',
        estado_anterior: 'EN_REVISION',
        estado_nuevo: 'DERIVADO',
        area_origen: 'Mesa de Entradas',
        area_destino: 'Comercio',
        usuario: 'María García',
        observacion: 'Derivado a Comercio para evaluación',
        fecha: '2024-01-19T16:00:00Z',
      },
    ],
  },
];

let expedienteCounter = 7;

function generarNumeroExpediente(): string {
  expedienteCounter++;
  const year = new Date().getFullYear();
  return `EXP-${year}-${String(expedienteCounter).padStart(6, '0')}`;
}

export const expedientesService = {
  async listar(filtros?: { cuil?: string; estado?: EstadoExpediente }): Promise<Expediente[]> {
    await delay(500);
    
    let resultado = [...expedientesMock];
    
    if (filtros?.cuil) {
      resultado = resultado.filter(e => e.ciudadano.cuil === filtros.cuil);
    }
    
    if (filtros?.estado) {
      resultado = resultado.filter(e => e.estado === filtros.estado);
    }
    
    return resultado.sort((a, b) => 
      new Date(b.fecha_actualizacion).getTime() - new Date(a.fecha_actualizacion).getTime()
    );
  },

  async obtener(id: string): Promise<Expediente | null> {
    await delay(300);
    return expedientesMock.find(e => e.id === id) || null;
  },

  async crear(datos: CrearExpedienteDTO, ciudadano: { id: string; nombre: string; apellido: string; cuil: string }): Promise<Expediente> {
    await delay(800);
    
    const ahora = new Date().toISOString();
    const documentosFormateados = (datos.documentos || []).map(doc => ({
      id: doc.id,
      nombre: doc.nombre_original || doc.nombre,
      nombre_original: doc.nombre_original,
      tipo: doc.tipo_mime || doc.tipo,
      tipo_mime: doc.tipo_mime,
      tamaño: doc.tamaño,
      url: doc.url,
      fecha_carga: doc.fecha_carga || ahora,
      subido_por: doc.subido_por,
    }));

    const nuevoExpediente: Expediente = {
      id: String(Date.now()),
      numero: generarNumeroExpediente(),
      tipo_tramite: datos.tipo_tramite,
      asunto: datos.asunto,
      descripcion: datos.descripcion,
      estado: 'INICIADO',
      fecha_inicio: ahora,
      fecha_actualizacion: ahora,
      ciudadano,
      area_actual: null,
      documentos: documentosFormateados,
      movimientos: [
        {
          id: `m-${Date.now()}`,
          estado_anterior: null,
          estado_nuevo: 'INICIADO',
          area_origen: null,
          area_destino: null,
          usuario: `${ciudadano.nombre} ${ciudadano.apellido}`,
          observacion: `Trámite iniciado por el ciudadano${documentosFormateados.length > 0 ? ` con ${documentosFormateados.length} documento(s) adjunto(s)` : ''}`,
          fecha: ahora,
        },
      ],
    };
    
    expedientesMock.push(nuevoExpediente);
    return nuevoExpediente;
  },

  async cambiarEstado(
    id: string,
    nuevoEstado: EstadoExpediente,
    datos: { observacion: string; area_destino?: string; usuario: string }
  ): Promise<Expediente> {
    await delay(500);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    const ahora = new Date().toISOString();
    const movimiento = {
      id: `m-${Date.now()}`,
      estado_anterior: expediente.estado,
      estado_nuevo: nuevoEstado,
      area_origen: expediente.area_actual,
      area_destino: datos.area_destino || expediente.area_actual,
      usuario: datos.usuario,
      observacion: datos.observacion,
      fecha: ahora,
    };
    
    expediente.estado = nuevoEstado;
    expediente.fecha_actualizacion = ahora;
    expediente.area_actual = datos.area_destino || expediente.area_actual;
    expediente.movimientos.push(movimiento);
    
    return expediente;
  },

  async listarPorEstados(estados: EstadoExpediente[]): Promise<Expediente[]> {
    await delay(500);
    return expedientesMock
      .filter(e => estados.includes(e.estado))
      .sort((a, b) => 
        new Date(b.fecha_actualizacion).getTime() - new Date(a.fecha_actualizacion).getTime()
      );
  },

  async tomarExpediente(id: string, usuario: string): Promise<Expediente> {
    await delay(400);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    if (expediente.estado !== 'INICIADO') {
      throw new Error('Solo se pueden tomar expedientes en estado INICIADO');
    }
    
    const ahora = new Date().toISOString();
    expediente.estado = 'EN_REVISION';
    expediente.area_actual = 'Mesa de Entradas';
    expediente.fecha_actualizacion = ahora;
    expediente.movimientos.push({
      id: `m-${Date.now()}`,
      estado_anterior: 'INICIADO',
      estado_nuevo: 'EN_REVISION',
      area_origen: null,
      area_destino: 'Mesa de Entradas',
      usuario,
      observacion: 'Expediente tomado para revisión',
      fecha: ahora,
    });
    
    return expediente;
  },

  async derivar(
    id: string, 
    areaDestino: string, 
    observacion: string, 
    usuario: string
  ): Promise<Expediente> {
    await delay(500);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    const ahora = new Date().toISOString();
    expediente.estado = 'DERIVADO';
    expediente.fecha_actualizacion = ahora;
    expediente.movimientos.push({
      id: `m-${Date.now()}`,
      estado_anterior: expediente.estado,
      estado_nuevo: 'DERIVADO',
      area_origen: expediente.area_actual,
      area_destino: areaDestino,
      usuario,
      observacion,
      fecha: ahora,
    });
    expediente.area_actual = areaDestino;
    
    return expediente;
  },

  async observar(id: string, observacion: string, usuario: string): Promise<Expediente> {
    await delay(500);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    const ahora = new Date().toISOString();
    expediente.estado = 'OBSERVADO';
    expediente.fecha_actualizacion = ahora;
    expediente.movimientos.push({
      id: `m-${Date.now()}`,
      estado_anterior: expediente.estado,
      estado_nuevo: 'OBSERVADO',
      area_origen: expediente.area_actual,
      area_destino: expediente.area_actual,
      usuario,
      observacion,
      fecha: ahora,
    });
    
    return expediente;
  },

  async listarPorArea(area: string): Promise<Expediente[]> {
    await delay(500);
    return expedientesMock
      .filter(e => e.area_actual === area && ['DERIVADO', 'EN_PROCESO'].includes(e.estado))
      .sort((a, b) => 
        new Date(b.fecha_actualizacion).getTime() - new Date(a.fecha_actualizacion).getTime()
      );
  },

  async tomarEnArea(id: string, usuario: string): Promise<Expediente> {
    await delay(400);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    const ahora = new Date().toISOString();
    const estadoAnterior = expediente.estado;
    expediente.estado = 'EN_PROCESO';
    expediente.fecha_actualizacion = ahora;
    expediente.movimientos.push({
      id: `m-${Date.now()}`,
      estado_anterior: estadoAnterior,
      estado_nuevo: 'EN_PROCESO',
      area_origen: expediente.area_actual,
      area_destino: expediente.area_actual,
      usuario,
      observacion: 'Expediente tomado para procesamiento',
      fecha: ahora,
    });
    
    return expediente;
  },

  async aprobar(id: string, resolucion: string, usuario: string): Promise<Expediente> {
    await delay(500);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    const ahora = new Date().toISOString();
    expediente.estado = 'APROBADO';
    expediente.fecha_actualizacion = ahora;
    expediente.movimientos.push({
      id: `m-${Date.now()}`,
      estado_anterior: 'EN_PROCESO',
      estado_nuevo: 'APROBADO',
      area_origen: expediente.area_actual,
      area_destino: expediente.area_actual,
      usuario,
      observacion: resolucion,
      fecha: ahora,
    });
    
    return expediente;
  },

  async rechazar(id: string, motivo: string, usuario: string): Promise<Expediente> {
    await delay(500);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    const ahora = new Date().toISOString();
    expediente.estado = 'RECHAZADO';
    expediente.fecha_actualizacion = ahora;
    expediente.movimientos.push({
      id: `m-${Date.now()}`,
      estado_anterior: 'EN_PROCESO',
      estado_nuevo: 'RECHAZADO',
      area_origen: expediente.area_actual,
      area_destino: expediente.area_actual,
      usuario,
      observacion: motivo,
      fecha: ahora,
    });
    
    return expediente;
  },

  async agregarInforme(id: string, informe: string, usuario: string): Promise<Expediente> {
    await delay(400);
    
    const expediente = expedientesMock.find(e => e.id === id);
    if (!expediente) {
      throw new Error('Expediente no encontrado');
    }
    
    const ahora = new Date().toISOString();
    expediente.fecha_actualizacion = ahora;
    expediente.movimientos.push({
      id: `m-${Date.now()}`,
      estado_anterior: expediente.estado,
      estado_nuevo: expediente.estado,
      area_origen: expediente.area_actual,
      area_destino: expediente.area_actual,
      usuario,
      observacion: `[INFORME] ${informe}`,
      fecha: ahora,
    });
    
    return expediente;
  },
};
