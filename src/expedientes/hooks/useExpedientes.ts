import { useState, useEffect, useCallback } from 'react';
import type { Expediente, EstadoExpediente } from '../types';
import { expedientesService } from '../services/expedientesService';

interface UseExpedientesOptions {
  cuil?: string;
  estado?: EstadoExpediente;
}

export function useExpedientes(options: UseExpedientesOptions = {}) {
  const [expedientes, setExpedientes] = useState<Expediente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await expedientesService.listar(options);
      setExpedientes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar expedientes');
    } finally {
      setIsLoading(false);
    }
  }, [options.cuil, options.estado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { expedientes, isLoading, error, recargar: cargar };
}

export function useExpediente(id: string | undefined) {
  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!id) {
      setExpediente(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const data = await expedientesService.obtener(id);
      setExpediente(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar expediente');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { expediente, isLoading, error, recargar: cargar };
}
