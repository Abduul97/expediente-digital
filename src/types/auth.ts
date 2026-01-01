export type Rol = 'CIUDADANO' | 'MESA_ENTRADAS' | 'OPERADOR_AREA' | 'SUPERVISOR' | 'ADMINISTRADOR';

export interface Usuario {
  id: string;
  cuil: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: Rol;
  nivel_cidi?: string;
}

export interface AuthState {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  cuil: string;
  password: string;
}
