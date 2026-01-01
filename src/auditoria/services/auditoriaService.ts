import type { RegistroAuditoria, TipoAccion, TipoEntidad, FiltrosAuditoria } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let registrosAuditoria: RegistroAuditoria[] = [
  {
    id: 'a1',
    fecha: '2024-01-21T14:00:00Z',
    usuario_id: '7',
    usuario_nombre: 'Laura González',
    usuario_rol: 'CIUDADANO',
    accion: 'CREAR_EXPEDIENTE',
    entidad: 'EXPEDIENTE',
    entidad_id: '5',
    entidad_numero: 'EXP-2024-000005',
    detalle: 'Nuevo expediente: Poda de árbol en vereda',
    ip: '192.168.1.45',
  },
  {
    id: 'a2',
    fecha: '2024-01-21T11:30:00Z',
    usuario_id: '6',
    usuario_nombre: 'Roberto Sánchez',
    usuario_rol: 'CIUDADANO',
    accion: 'CREAR_EXPEDIENTE',
    entidad: 'EXPEDIENTE',
    entidad_id: '4',
    entidad_numero: 'EXP-2024-000004',
    detalle: 'Nuevo expediente: Habilitación kiosco',
    ip: '192.168.1.32',
  },
  {
    id: 'a3',
    fecha: '2024-01-21T09:15:00Z',
    usuario_id: '5',
    usuario_nombre: 'Ana Martínez',
    usuario_rol: 'CIUDADANO',
    accion: 'CREAR_EXPEDIENTE',
    entidad: 'EXPEDIENTE',
    entidad_id: '3',
    entidad_numero: 'EXP-2024-000003',
    detalle: 'Nuevo expediente: Ampliación vivienda unifamiliar',
    ip: '192.168.1.28',
  },
  {
    id: 'a4',
    fecha: '2024-01-20T14:15:00Z',
    usuario_id: '3',
    usuario_nombre: 'Carlos López',
    usuario_rol: 'OPERADOR_AREA',
    accion: 'TOMAR_EXPEDIENTE',
    entidad: 'EXPEDIENTE',
    entidad_id: '1',
    entidad_numero: 'EXP-2024-000001',
    detalle: 'Expediente tomado para procesamiento en área Comercio',
    ip: '10.0.0.15',
  },
  {
    id: 'a5',
    fecha: '2024-01-20T10:30:00Z',
    usuario_id: '2',
    usuario_nombre: 'María García',
    usuario_rol: 'MESA_ENTRADAS',
    accion: 'DERIVAR',
    entidad: 'EXPEDIENTE',
    entidad_id: '6',
    entidad_numero: 'EXP-2024-000006',
    detalle: 'Derivado de Mesa de Entradas a Comercio',
    ip: '10.0.0.10',
  },
  {
    id: 'a6',
    fecha: '2024-01-19T16:00:00Z',
    usuario_id: '2',
    usuario_nombre: 'María García',
    usuario_rol: 'MESA_ENTRADAS',
    accion: 'DERIVAR',
    entidad: 'EXPEDIENTE',
    entidad_id: '7',
    entidad_numero: 'EXP-2024-000007',
    detalle: 'Derivado de Mesa de Entradas a Comercio',
    ip: '10.0.0.10',
  },
  {
    id: 'a7',
    fecha: '2024-01-19T10:00:00Z',
    usuario_id: '2',
    usuario_nombre: 'María García',
    usuario_rol: 'MESA_ENTRADAS',
    accion: 'OBSERVAR',
    entidad: 'EXPEDIENTE',
    entidad_id: '2',
    entidad_numero: 'EXP-2024-000002',
    detalle: 'Observación: Se requiere ubicación exacta',
    ip: '10.0.0.10',
  },
  {
    id: 'a8',
    fecha: '2024-01-18T16:45:00Z',
    usuario_id: '1',
    usuario_nombre: 'Juan Pérez',
    usuario_rol: 'CIUDADANO',
    accion: 'CREAR_EXPEDIENTE',
    entidad: 'EXPEDIENTE',
    entidad_id: '2',
    entidad_numero: 'EXP-2024-000002',
    detalle: 'Nuevo expediente: Bache en calle',
    ip: '192.168.1.100',
  },
  {
    id: 'a9',
    fecha: '2024-01-17T11:20:00Z',
    usuario_id: '2',
    usuario_nombre: 'María García',
    usuario_rol: 'MESA_ENTRADAS',
    accion: 'DERIVAR',
    entidad: 'EXPEDIENTE',
    entidad_id: '1',
    entidad_numero: 'EXP-2024-000001',
    detalle: 'Derivado de Mesa de Entradas a Comercio',
    ip: '10.0.0.10',
  },
  {
    id: 'a10',
    fecha: '2024-01-16T09:00:00Z',
    usuario_id: '2',
    usuario_nombre: 'María García',
    usuario_rol: 'MESA_ENTRADAS',
    accion: 'TOMAR_EXPEDIENTE',
    entidad: 'EXPEDIENTE',
    entidad_id: '1',
    entidad_numero: 'EXP-2024-000001',
    detalle: 'Expediente tomado para revisión en Mesa de Entradas',
    ip: '10.0.0.10',
  },
  {
    id: 'a11',
    fecha: '2024-01-15T10:30:00Z',
    usuario_id: '1',
    usuario_nombre: 'Juan Pérez',
    usuario_rol: 'CIUDADANO',
    accion: 'CREAR_EXPEDIENTE',
    entidad: 'EXPEDIENTE',
    entidad_id: '1',
    entidad_numero: 'EXP-2024-000001',
    detalle: 'Nuevo expediente: Habilitación local gastronómico',
    ip: '192.168.1.100',
  },
  {
    id: 'a12',
    fecha: '2024-01-15T10:25:00Z',
    usuario_id: '1',
    usuario_nombre: 'Juan Pérez',
    usuario_rol: 'CIUDADANO',
    accion: 'LOGIN',
    entidad: 'SISTEMA',
    entidad_id: null,
    entidad_numero: null,
    detalle: 'Inicio de sesión exitoso',
    ip: '192.168.1.100',
  },
];

export const auditoriaService = {
  async listar(filtros?: FiltrosAuditoria, pagina = 1, porPagina = 20): Promise<{
    registros: RegistroAuditoria[];
    total: number;
    paginas: number;
  }> {
    await delay(500);
    
    let resultado = [...registrosAuditoria];
    
    if (filtros?.fecha_desde) {
      resultado = resultado.filter(r => r.fecha >= filtros.fecha_desde!);
    }
    
    if (filtros?.fecha_hasta) {
      resultado = resultado.filter(r => r.fecha <= filtros.fecha_hasta!);
    }
    
    if (filtros?.usuario_id) {
      resultado = resultado.filter(r => r.usuario_id === filtros.usuario_id);
    }
    
    if (filtros?.accion) {
      resultado = resultado.filter(r => r.accion === filtros.accion);
    }
    
    if (filtros?.entidad) {
      resultado = resultado.filter(r => r.entidad === filtros.entidad);
    }
    
    if (filtros?.expediente_numero) {
      resultado = resultado.filter(r => 
        r.entidad_numero?.toLowerCase().includes(filtros.expediente_numero!.toLowerCase())
      );
    }
    
    resultado.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
    
    const total = resultado.length;
    const paginas = Math.ceil(total / porPagina);
    const inicio = (pagina - 1) * porPagina;
    const registros = resultado.slice(inicio, inicio + porPagina);
    
    return { registros, total, paginas };
  },

  async obtenerPorExpediente(expedienteId: string): Promise<RegistroAuditoria[]> {
    await delay(300);
    return registrosAuditoria
      .filter(r => r.entidad_id === expedienteId)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  },

  async registrar(datos: {
    usuario_id: string;
    usuario_nombre: string;
    usuario_rol: string;
    accion: TipoAccion;
    entidad: TipoEntidad;
    entidad_id?: string;
    entidad_numero?: string;
    detalle: string;
  }): Promise<RegistroAuditoria> {
    const registro: RegistroAuditoria = {
      id: `a-${Date.now()}`,
      fecha: new Date().toISOString(),
      usuario_id: datos.usuario_id,
      usuario_nombre: datos.usuario_nombre,
      usuario_rol: datos.usuario_rol,
      accion: datos.accion,
      entidad: datos.entidad,
      entidad_id: datos.entidad_id || null,
      entidad_numero: datos.entidad_numero || null,
      detalle: datos.detalle,
      ip: '192.168.1.1', // En producción vendría del request
    };
    
    registrosAuditoria.unshift(registro);
    return registro;
  },

  async exportarCSV(filtros?: FiltrosAuditoria): Promise<string> {
    await delay(300);
    const { registros } = await this.listar(filtros, 1, 10000);
    
    const headers = ['Fecha', 'Usuario', 'Rol', 'Acción', 'Entidad', 'Nro. Expediente', 'Detalle', 'IP'];
    const rows = registros.map(r => [
      new Date(r.fecha).toLocaleString('es-AR'),
      r.usuario_nombre,
      r.usuario_rol,
      r.accion,
      r.entidad,
      r.entidad_numero || '-',
      r.detalle,
      r.ip,
    ]);
    
    return [headers, ...rows].map(row => row.join(';')).join('\n');
  },
};
