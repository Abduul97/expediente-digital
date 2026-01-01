import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginForm, ProtectedRoute } from '../auth';
import { MainLayout } from '../components/layout/MainLayout';
import { Dashboard } from '../components/pages/Dashboard';
import { SinAcceso } from '../components/pages/SinAcceso';
import { ExpedientesList, ExpedienteDetalle, NuevoExpediente } from '../expedientes';
import { BandejaEntrada, GestionExpediente } from '../mesa-entradas';
import { BandejaArea, GestionArea } from '../operador-area';
import { NotificacionesPage } from '../notificaciones';
import { AuditoriaPage } from '../auditoria';
import { BusquedaPage } from '../busqueda';
import { ReportesDashboard } from '../reportes';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginForm />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'expedientes',
        element: <ExpedientesList />,
      },
      {
        path: 'expedientes/nuevo',
        element: (
          <ProtectedRoute allowedRoles={['CIUDADANO']}>
            <NuevoExpediente />
          </ProtectedRoute>
        ),
      },
      {
        path: 'expedientes/:id',
        element: <ExpedienteDetalle />,
      },
      {
        path: 'notificaciones',
        element: (
          <ProtectedRoute allowedRoles={['CIUDADANO']}>
            <NotificacionesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'mesa-entradas',
        element: (
          <ProtectedRoute allowedRoles={['MESA_ENTRADAS', 'ADMINISTRADOR']}>
            <BandejaEntrada />
          </ProtectedRoute>
        ),
      },
      {
        path: 'mesa-entradas/:id',
        element: (
          <ProtectedRoute allowedRoles={['MESA_ENTRADAS', 'ADMINISTRADOR']}>
            <GestionExpediente />
          </ProtectedRoute>
        ),
      },
      {
        path: 'operador',
        element: (
          <ProtectedRoute allowedRoles={['OPERADOR_AREA', 'ADMINISTRADOR']}>
            <BandejaArea />
          </ProtectedRoute>
        ),
      },
      {
        path: 'operador/:id',
        element: (
          <ProtectedRoute allowedRoles={['OPERADOR_AREA', 'ADMINISTRADOR']}>
            <GestionArea />
          </ProtectedRoute>
        ),
      },
      {
        path: 'auditoria',
        element: (
          <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
            <AuditoriaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'busqueda',
        element: (
          <ProtectedRoute allowedRoles={['MESA_ENTRADAS', 'OPERADOR_AREA', 'ADMINISTRADOR']}>
            <BusquedaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'reportes',
        element: (
          <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
            <ReportesDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'sin-acceso',
        element: <SinAcceso />,
      },
    ],
  },
]);
