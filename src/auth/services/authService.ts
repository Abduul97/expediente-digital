import type { Usuario, LoginCredentials } from '../../types/auth';

const MOCK_USERS: Record<string, Usuario & { password: string }> = {
  '20304050607': {
    id: '1',
    cuil: '20304050607',
    nombre: 'Juan',
    apellido: 'Pérez',
    email: 'juan.perez@email.com',
    rol: 'CIUDADANO',
    nivel_cidi: '2',
    password: '123456',
  },
  '20112233445': {
    id: '2',
    cuil: '20112233445',
    nombre: 'María',
    apellido: 'García',
    email: 'maria.garcia@municipio.gob.ar',
    rol: 'MESA_ENTRADAS',
    password: '123456',
  },
  '20556677889': {
    id: '3',
    cuil: '20556677889',
    nombre: 'Carlos',
    apellido: 'López',
    email: 'carlos.lopez@municipio.gob.ar',
    rol: 'OPERADOR_AREA',
    password: '123456',
  },
  '20998877665': {
    id: '4',
    cuil: '20998877665',
    nombre: 'Admin',
    apellido: 'Sistema',
    email: 'admin@municipio.gob.ar',
    rol: 'ADMINISTRADOR',
    password: 'admin123',
  },
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
  async login(credentials: LoginCredentials): Promise<Usuario> {
    await delay(800); // Simula latencia de red
    
    const user = MOCK_USERS[credentials.cuil];
    
    if (!user || user.password !== credentials.password) {
      throw new Error('CUIL o contraseña incorrectos');
    }

    const { password: _, ...usuarioSinPassword } = user;
    
    localStorage.setItem('auth_token', `mock_token_${user.id}`);
    localStorage.setItem('usuario', JSON.stringify(usuarioSinPassword));
    
    return usuarioSinPassword;
  },

  async logout(): Promise<void> {
    await delay(300);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('usuario');
  },

  async getCurrentUser(): Promise<Usuario | null> {
    const token = localStorage.getItem('auth_token');
    const usuarioStr = localStorage.getItem('usuario');
    
    if (!token || !usuarioStr) {
      return null;
    }

    try {
      return JSON.parse(usuarioStr);
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  },
};
