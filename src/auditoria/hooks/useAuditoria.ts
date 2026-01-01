import { useState, useEffect, useCallback } from 'react';
import type { RegistroAuditoria, FiltrosAuditoria } from '../types';
import { auditoriaService } from '../services/auditoriaService';

export function useAuditoria(filtrosIniciales?: FiltrosAuditoria) {
  const [registros, setRegistros] = useState<RegistroAuditoria[]>([]);
  const [filtros, setFiltros] = useState<FiltrosAuditoria>(filtrosIniciales || {});
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);
  const [paginas, setPaginas] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const cargar = useCallback(async () => {
    setIsLoading(true);
    try {
      const resultado = await auditoriaService.listar(filtros, pagina);
      setRegistros(resultado.registros);
      setTotal(resultado.total);
      setPaginas(resultado.paginas);
    } finally {
      setIsLoading(false);
    }
  }, [filtros, pagina]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const aplicarFiltros = useCallback((nuevosFiltros: FiltrosAuditoria) => {
    setFiltros(nuevosFiltros);
    setPagina(1);
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltros({});
    setPagina(1);
  }, []);

  const exportar = useCallback(async () => {
    const csv = await auditoriaService.exportarCSV(filtros);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `auditoria_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [filtros]);

  return {
    registros,
    filtros,
    pagina,
    total,
    paginas,
    isLoading,
    setPagina,
    aplicarFiltros,
    limpiarFiltros,
    exportar,
    recargar: cargar,
  };
}
