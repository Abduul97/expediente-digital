import type { Expediente, EstadoExpediente, TipoTramite } from '../expedientes/types';
import { expedientesService } from '../expedientes';

export interface FiltrosBusqueda {
  texto?: string;
  numero?: string;
  estado?: EstadoExpediente | '';
  tipo_tramite?: TipoTramite | '';
  area?: string;
  ciudadano_cuil?: string;
  ciudadano_nombre?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
}

export interface ResultadoBusqueda {
  expedientes: Expediente[];
  total: number;
  filtrosAplicados: number;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const busquedaService = {
  async buscar(filtros: FiltrosBusqueda): Promise<ResultadoBusqueda> {
    await delay(400);
    
    const todos = await expedientesService.listar();
    let resultados = [...todos];
    let filtrosAplicados = 0;

    if (filtros.texto?.trim()) {
      const texto = filtros.texto.toLowerCase();
      resultados = resultados.filter(exp => 
        exp.numero.toLowerCase().includes(texto) ||
        exp.asunto.toLowerCase().includes(texto) ||
        exp.descripcion.toLowerCase().includes(texto) ||
        exp.ciudadano.nombre.toLowerCase().includes(texto) ||
        exp.ciudadano.apellido.toLowerCase().includes(texto) ||
        exp.ciudadano.cuil.includes(texto)
      );
      filtrosAplicados++;
    }

    if (filtros.numero?.trim()) {
      const numero = filtros.numero.toLowerCase();
      resultados = resultados.filter(exp => 
        exp.numero.toLowerCase().includes(numero)
      );
      filtrosAplicados++;
    }

    if (filtros.estado) {
      resultados = resultados.filter(exp => exp.estado === filtros.estado);
      filtrosAplicados++;
    }

    if (filtros.tipo_tramite) {
      resultados = resultados.filter(exp => exp.tipo_tramite === filtros.tipo_tramite);
      filtrosAplicados++;
    }

    if (filtros.area?.trim()) {
      resultados = resultados.filter(exp => exp.area_actual === filtros.area);
      filtrosAplicados++;
    }

    if (filtros.ciudadano_cuil?.trim()) {
      resultados = resultados.filter(exp => 
        exp.ciudadano.cuil.includes(filtros.ciudadano_cuil!)
      );
      filtrosAplicados++;
    }

    if (filtros.ciudadano_nombre?.trim()) {
      const nombre = filtros.ciudadano_nombre.toLowerCase();
      resultados = resultados.filter(exp => 
        exp.ciudadano.nombre.toLowerCase().includes(nombre) ||
        exp.ciudadano.apellido.toLowerCase().includes(nombre)
      );
      filtrosAplicados++;
    }

    if (filtros.fecha_desde) {
      const desde = new Date(filtros.fecha_desde);
      resultados = resultados.filter(exp => 
        new Date(exp.fecha_inicio) >= desde
      );
      filtrosAplicados++;
    }

    if (filtros.fecha_hasta) {
      const hasta = new Date(filtros.fecha_hasta);
      hasta.setHours(23, 59, 59);
      resultados = resultados.filter(exp => 
        new Date(exp.fecha_inicio) <= hasta
      );
      filtrosAplicados++;
    }

    resultados.sort((a, b) => 
      new Date(b.fecha_actualizacion).getTime() - new Date(a.fecha_actualizacion).getTime()
    );

    return {
      expedientes: resultados,
      total: resultados.length,
      filtrosAplicados,
    };
  },
};
