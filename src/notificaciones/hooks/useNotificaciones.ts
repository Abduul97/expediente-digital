import { useState, useEffect, useCallback } from 'react';
import type { Notificacion } from '../types';
import { notificacionesService } from '../services/notificacionesService';

export function useNotificaciones(cuil: string | undefined) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const cargar = useCallback(async () => {
    if (!cuil) return;
    
    try {
      const [lista, count] = await Promise.all([
        notificacionesService.listar(cuil),
        notificacionesService.contarNoLeidas(cuil),
      ]);
      setNotificaciones(lista);
      setNoLeidas(count);
    } finally {
      setIsLoading(false);
    }
  }, [cuil]);

  useEffect(() => {
    cargar();
    const interval = setInterval(cargar, 30000);
    return () => clearInterval(interval);
  }, [cargar]);

  const marcarLeida = useCallback(async (id: string) => {
    await notificacionesService.marcarLeida(id);
    setNotificaciones(prev => 
      prev.map(n => n.id === id ? { ...n, leida: true } : n)
    );
    setNoLeidas(prev => Math.max(0, prev - 1));
  }, []);

  const marcarTodasLeidas = useCallback(async () => {
    if (!cuil) return;
    await notificacionesService.marcarTodasLeidas(cuil);
    setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));
    setNoLeidas(0);
  }, [cuil]);

  return { 
    notificaciones, 
    noLeidas, 
    isLoading, 
    marcarLeida, 
    marcarTodasLeidas,
    recargar: cargar,
  };
}
