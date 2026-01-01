import { expedientesService } from '../../expedientes';
import type { Expediente, EstadoExpediente, TipoTramite } from '../../expedientes/types';

export interface FiltroReporte {
  periodo: 'hoy' | 'semana' | 'mes' | 'mes_especifico' | 'total';
  mes?: number;
  anio?: number;
}

export interface KPIs {
  totalActivos: number;
  ingresadosHoy: number;
  ingresadosSemana: number;
  ingresadosMes: number;
  resueltosHoy: number;
  resueltosSemana: number;
  resueltosMes: number;
  promedioDiasResolucion: number;
}

export interface EstadisticaEstado {
  estado: EstadoExpediente;
  cantidad: number;
  porcentaje: number;
}

export interface EstadisticaArea {
  area: string;
  cantidad: number;
  pendientes: number;
  enProceso: number;
}

export interface EstadisticaTipoTramite {
  tipo: TipoTramite;
  cantidad: number;
  porcentaje: number;
}

export interface EstadisticaOperador {
  nombre: string;
  tomados: number;
  resueltos: number;
  aprobados: number;
  rechazados: number;
  promedioDias: number;
}

export interface ExpedienteCritico {
  id: string;
  numero: string;
  asunto: string;
  estado: EstadoExpediente;
  area: string | null;
  diasSinMovimiento: number;
  fechaInicio: string;
}

export interface TendenciaTemporal {
  periodo: string;
  ingresados: number;
  resueltos: number;
}

export interface ReporteCompleto {
  kpis: KPIs;
  porEstado: EstadisticaEstado[];
  porArea: EstadisticaArea[];
  porTipoTramite: EstadisticaTipoTramite[];
  porOperador: EstadisticaOperador[];
  tendencia: TendenciaTemporal[];
  expedientesCriticos: ExpedienteCritico[];
  periodoDescripcion: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function esHoy(fecha: string): boolean {
  const hoy = new Date();
  const f = new Date(fecha);
  return f.toDateString() === hoy.toDateString();
}

function esEstaSemana(fecha: string): boolean {
  const hoy = new Date();
  const f = new Date(fecha);
  const inicioSemana = new Date(hoy);
  inicioSemana.setDate(hoy.getDate() - hoy.getDay());
  inicioSemana.setHours(0, 0, 0, 0);
  return f >= inicioSemana;
}

function esEsteMes(fecha: string): boolean {
  const hoy = new Date();
  const f = new Date(fecha);
  return f.getMonth() === hoy.getMonth() && f.getFullYear() === hoy.getFullYear();
}

function esMesEspecifico(fecha: string, mes: number, anio: number): boolean {
  const f = new Date(fecha);
  return f.getMonth() === mes && f.getFullYear() === anio;
}

function calcularDiasEntre(fecha1: string, fecha2: string): number {
  const f1 = new Date(fecha1);
  const f2 = new Date(fecha2);
  return Math.floor((f2.getTime() - f1.getTime()) / (1000 * 60 * 60 * 24));
}

function diasDesde(fecha: string): number {
  return calcularDiasEntre(fecha, new Date().toISOString());
}

const ESTADOS_ACTIVOS: EstadoExpediente[] = ['INICIADO', 'EN_REVISION', 'DERIVADO', 'EN_PROCESO', 'OBSERVADO'];
const ESTADOS_RESUELTOS: EstadoExpediente[] = ['APROBADO', 'RECHAZADO', 'FINALIZADO'];

export const reportesService = {
  async obtenerReporte(filtro: FiltroReporte): Promise<ReporteCompleto> {
    await delay(500);
    
    const todos = await expedientesService.listar();
    
    let expedientesFiltrados = todos;
    let periodoDescripcion = 'Total histórico';
    
    if (filtro.periodo === 'hoy') {
      expedientesFiltrados = todos.filter(e => esHoy(e.fecha_inicio));
      periodoDescripcion = 'Hoy';
    } else if (filtro.periodo === 'semana') {
      expedientesFiltrados = todos.filter(e => esEstaSemana(e.fecha_inicio));
      periodoDescripcion = 'Esta semana';
    } else if (filtro.periodo === 'mes') {
      expedientesFiltrados = todos.filter(e => esEsteMes(e.fecha_inicio));
      periodoDescripcion = 'Este mes';
    } else if (filtro.periodo === 'mes_especifico' && filtro.mes !== undefined && filtro.anio !== undefined) {
      expedientesFiltrados = todos.filter(e => esMesEspecifico(e.fecha_inicio, filtro.mes!, filtro.anio!));
      const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      periodoDescripcion = `${meses[filtro.mes]} ${filtro.anio}`;
    }

    const kpis = this.calcularKPIs(todos);
    const porEstado = this.calcularPorEstado(expedientesFiltrados);
    const porArea = this.calcularPorArea(todos.filter(e => ESTADOS_ACTIVOS.includes(e.estado)));
    const porTipoTramite = this.calcularPorTipoTramite(expedientesFiltrados);
    const porOperador = this.calcularPorOperador(todos);
    const tendencia = this.calcularTendencia(todos);
    const expedientesCriticos = this.obtenerCriticos(todos);

    return {
      kpis,
      porEstado,
      porArea,
      porTipoTramite,
      porOperador,
      tendencia,
      expedientesCriticos,
      periodoDescripcion,
    };
  },

  calcularKPIs(expedientes: Expediente[]): KPIs {
    const activos = expedientes.filter(e => ESTADOS_ACTIVOS.includes(e.estado));
    const resueltos = expedientes.filter(e => ESTADOS_RESUELTOS.includes(e.estado));
    
    const ingresadosHoy = expedientes.filter(e => esHoy(e.fecha_inicio)).length;
    const ingresadosSemana = expedientes.filter(e => esEstaSemana(e.fecha_inicio)).length;
    const ingresadosMes = expedientes.filter(e => esEsteMes(e.fecha_inicio)).length;
    
    const resueltosHoy = resueltos.filter(e => esHoy(e.fecha_actualizacion)).length;
    const resueltosSemana = resueltos.filter(e => esEstaSemana(e.fecha_actualizacion)).length;
    const resueltosMes = resueltos.filter(e => esEsteMes(e.fecha_actualizacion)).length;

    let promedioDiasResolucion = 0;
    if (resueltos.length > 0) {
      const totalDias = resueltos.reduce((sum, e) => {
        return sum + calcularDiasEntre(e.fecha_inicio, e.fecha_actualizacion);
      }, 0);
      promedioDiasResolucion = Math.round(totalDias / resueltos.length);
    }

    return {
      totalActivos: activos.length,
      ingresadosHoy,
      ingresadosSemana,
      ingresadosMes,
      resueltosHoy,
      resueltosSemana,
      resueltosMes,
      promedioDiasResolucion,
    };
  },

  calcularPorEstado(expedientes: Expediente[]): EstadisticaEstado[] {
    const conteo: Record<string, number> = {};
    expedientes.forEach(e => {
      conteo[e.estado] = (conteo[e.estado] || 0) + 1;
    });

    const total = expedientes.length || 1;
    return Object.entries(conteo)
      .map(([estado, cantidad]) => ({
        estado: estado as EstadoExpediente,
        cantidad,
        porcentaje: Math.round((cantidad / total) * 100),
      }))
      .sort((a, b) => b.cantidad - a.cantidad);
  },

  calcularPorArea(expedientes: Expediente[]): EstadisticaArea[] {
    const areas: Record<string, { cantidad: number; pendientes: number; enProceso: number }> = {};
    
    expedientes.forEach(e => {
      if (e.area_actual) {
        if (!areas[e.area_actual]) {
          areas[e.area_actual] = { cantidad: 0, pendientes: 0, enProceso: 0 };
        }
        areas[e.area_actual].cantidad++;
        if (e.estado === 'DERIVADO') areas[e.area_actual].pendientes++;
        if (e.estado === 'EN_PROCESO') areas[e.area_actual].enProceso++;
      }
    });

    return Object.entries(areas)
      .map(([area, stats]) => ({ area, ...stats }))
      .sort((a, b) => b.cantidad - a.cantidad);
  },

  calcularPorTipoTramite(expedientes: Expediente[]): EstadisticaTipoTramite[] {
    const conteo: Record<string, number> = {};
    expedientes.forEach(e => {
      conteo[e.tipo_tramite] = (conteo[e.tipo_tramite] || 0) + 1;
    });

    const total = expedientes.length || 1;
    return Object.entries(conteo)
      .map(([tipo, cantidad]) => ({
        tipo: tipo as TipoTramite,
        cantidad,
        porcentaje: Math.round((cantidad / total) * 100),
      }))
      .sort((a, b) => b.cantidad - a.cantidad);
  },

  calcularPorOperador(expedientes: Expediente[]): EstadisticaOperador[] {
    const operadores: Record<string, {
      tomados: number;
      aprobados: number;
      rechazados: number;
      diasResolucion: number[];
    }> = {};

    expedientes.forEach(exp => {
      exp.movimientos.forEach(mov => {
        if (mov.estado_nuevo === 'EN_PROCESO' || mov.estado_nuevo === 'EN_REVISION') {
          if (!operadores[mov.usuario]) {
            operadores[mov.usuario] = { tomados: 0, aprobados: 0, rechazados: 0, diasResolucion: [] };
          }
          operadores[mov.usuario].tomados++;
        }
        
        if (mov.estado_nuevo === 'APROBADO') {
          if (!operadores[mov.usuario]) {
            operadores[mov.usuario] = { tomados: 0, aprobados: 0, rechazados: 0, diasResolucion: [] };
          }
          operadores[mov.usuario].aprobados++;
          operadores[mov.usuario].diasResolucion.push(
            calcularDiasEntre(exp.fecha_inicio, mov.fecha)
          );
        }
        
        if (mov.estado_nuevo === 'RECHAZADO') {
          if (!operadores[mov.usuario]) {
            operadores[mov.usuario] = { tomados: 0, aprobados: 0, rechazados: 0, diasResolucion: [] };
          }
          operadores[mov.usuario].rechazados++;
          operadores[mov.usuario].diasResolucion.push(
            calcularDiasEntre(exp.fecha_inicio, mov.fecha)
          );
        }
      });
    });

    return Object.entries(operadores)
      .filter(([nombre]) => !nombre.includes('Ciudadano') && nombre !== 'Sistema')
      .map(([nombre, stats]) => {
        const promedioDias = stats.diasResolucion.length > 0
          ? Math.round(stats.diasResolucion.reduce((a, b) => a + b, 0) / stats.diasResolucion.length)
          : 0;
        return {
          nombre,
          tomados: stats.tomados,
          resueltos: stats.aprobados + stats.rechazados,
          aprobados: stats.aprobados,
          rechazados: stats.rechazados,
          promedioDias,
        };
      })
      .sort((a, b) => b.resueltos - a.resueltos);
  },

  calcularTendencia(expedientes: Expediente[]): TendenciaTemporal[] {
    const ultimos6Meses: TendenciaTemporal[] = [];
    const hoy = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      const mes = fecha.getMonth();
      const anio = fecha.getFullYear();
      const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      
      const ingresados = expedientes.filter(e => esMesEspecifico(e.fecha_inicio, mes, anio)).length;
      const resueltos = expedientes.filter(e => 
        ESTADOS_RESUELTOS.includes(e.estado) && 
        esMesEspecifico(e.fecha_actualizacion, mes, anio)
      ).length;

      ultimos6Meses.push({
        periodo: `${meses[mes]} ${anio}`,
        ingresados,
        resueltos,
      });
    }

    return ultimos6Meses;
  },

  obtenerCriticos(expedientes: Expediente[]): ExpedienteCritico[] {
    const activos = expedientes.filter(e => ESTADOS_ACTIVOS.includes(e.estado));
    
    return activos
      .map(e => ({
        id: e.id,
        numero: e.numero,
        asunto: e.asunto,
        estado: e.estado,
        area: e.area_actual,
        diasSinMovimiento: diasDesde(e.fecha_actualizacion),
        fechaInicio: e.fecha_inicio,
      }))
      .sort((a, b) => b.diasSinMovimiento - a.diasSinMovimiento)
      .slice(0, 10);
  },
};
