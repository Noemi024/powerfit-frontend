import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { obtenerSesion, type Rol } from '../utils/sesion';

interface RutaProtegidaProps {
  rol: Rol;
  children: ReactNode;
}

export default function RutaProtegida({ rol, children }: RutaProtegidaProps) {
  const sesion = obtenerSesion();

  // Sin sesión: al login
  if (!sesion) {
    return <Navigate to="/login" replace />;
  }

  // Con sesión de otro rol: a su área
  if (sesion.rol !== rol) {
    return <Navigate to={sesion.rol === 'administrativo' ? '/dashboard' : '/socio'} replace />;
  }

  return <>{children}</>;
}