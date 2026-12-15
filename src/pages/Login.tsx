import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Dumbbell, User, Lock, ShieldCheck, RefreshCw, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { apiFetch, ApiError } from '../api/http';
import { guardarSesion, type Rol } from '../utils/sesion';

const colores = {
  beige: '#f5efe6',
  blanco: '#ffffff',
  negro: '#141414',
  rosa: '#ec4899',
  rosaOscuro: '#b8236f',
  plomo: '#4a4a4f',
  borde: '#ddd6cb',
  error: '#f43f5e',
  errorTexto: '#9f1239',
};

interface RespuestaLogin {
  token: string;
  usuario: string;
  rol: Rol;
}

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  const generarCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
    setCaptchaInput('');
  };

  useEffect(() => {
    generarCaptcha();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cargando) return;
    setErrorMsg('');

    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setErrorMsg('El código de verificación no coincide. Intenta nuevamente.');
      generarCaptcha();
      return;
    }

    setCargando(true);
    try {
      const respuesta = await apiFetch<RespuestaLogin>('/auth/login', {
        metodo: 'POST',
        cuerpo: { usuario: username.trim(), clave: password },
      });

      guardarSesion({ usuario: respuesta.usuario, rol: respuesta.rol, token: respuesta.token });
      navigate(respuesta.rol === 'administrativo' ? '/dashboard' : '/socio');
    } catch (error) {
      generarCaptcha();
      setErrorMsg(
        error instanceof ApiError
          ? error.message
          : 'No se pudo conectar con el servidor. Revisa que el backend esté activo.',
      );
    } finally {
      setCargando(false);
    }
  };

  const campoStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: colores.beige,
    borderRadius: '8px',
    padding: '0.6rem 0.75rem',
    border: `1px solid ${colores.borde}`,
  };

  const inputStyle: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    color: colores.negro,
    marginLeft: '0.6rem',
    width: '100%',
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '0.35rem',
    fontSize: '0.875rem',
    color: colores.negro,
    fontWeight: 600,
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: colores.beige, color: colores.negro, padding: '1rem' }}>
      <div style={{ backgroundColor: colores.blanco, padding: '2.25rem 2rem', borderRadius: '14px', width: '100%', maxWidth: '410px', boxShadow: '0 10px 30px rgba(20,20,20,0.12)' }}>

        {/* Encabezado */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(236, 72, 153, 0.12)', padding: '0.75rem', borderRadius: '14px', marginBottom: '0.6rem' }}>
            <Dumbbell size={36} color={colores.rosa} />
          </div>
          <h2 style={{ margin: '0.25rem 0', fontSize: '1.75rem', letterSpacing: '0.5px', color: colores.negro }}>
            <span>Power</span>
            <span style={{ color: colores.rosa }}>Fit</span>
            <span> Gym</span>
          </h2>
          <p style={{ margin: '0.25rem 0 0', color: colores.plomo, fontSize: '0.875rem' }}>
            Ingreso al Sistema de Gestión
          </p>
        </div>

        {/* Mensaje de error del servidor */}
        {errorMsg && (
          <div style={{ backgroundColor: 'rgba(244, 63, 94, 0.1)', border: `1px solid ${colores.error}`, color: colores.errorTexto, padding: '0.75rem', borderRadius: '8px', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {/* Usuario */}
          <div>
            <label style={labelStyle}>Usuario</label>
            <div style={campoStyle}>
              <User size={18} color={colores.plomo} />
              <input
                type="text"
                placeholder="Tu usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={cargando}
                required
                style={inputStyle}
              />
            </div>
          </div>

          {/* Contraseña con botón para mostrar u ocultar */}
          <div>
            <label style={labelStyle}>Contraseña</label>
            <div style={{ ...campoStyle, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                <Lock size={18} color={colores.plomo} />
                <input
                  type={mostrarClave ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={cargando}
                  required
                  style={inputStyle}
                />
              </div>
              <button
                type="button"
                onClick={() => setMostrarClave(!mostrarClave)}
                title={mostrarClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colores.plomo, display: 'flex', padding: '0.25rem' }}
              >
                {mostrarClave ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* CAPTCHA */}
          <div style={{ backgroundColor: colores.beige, padding: '0.85rem', borderRadius: '10px', border: `1px solid ${colores.borde}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: colores.plomo, marginBottom: '0.6rem' }}>
              <ShieldCheck size={16} color={colores.rosa} />
              <span>Verificación de seguridad</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={generarCaptcha}
                disabled={cargando}
                title="Generar nuevo código"
                style={{ background: 'transparent', border: 'none', color: colores.rosaOscuro, cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center' }}
              >
                <RefreshCw size={18} />
              </button>

              <div style={{ backgroundColor: colores.blanco, padding: '0.45rem 0.75rem', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: '3px', fontSize: '0.95rem', color: colores.negro, border: `1px solid ${colores.borde}`, userSelect: 'none' }}>
                {captchaCode}
              </div>

              <input
                type="text"
                placeholder="Escribe el código"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                disabled={cargando}
                required
                style={{ flex: 1, minWidth: 0, backgroundColor: colores.blanco, border: `1px solid ${colores.borde}`, borderRadius: '6px', padding: '0.45rem 0.65rem', color: colores.negro, fontSize: '0.85rem', outline: 'none' }}
              />
            </div>
          </div>

          {/* Botón principal */}
          <button
            type="submit"
            disabled={cargando}
            style={{
              backgroundColor: cargando ? colores.borde : colores.rosa,
              color: cargando ? colores.plomo : colores.blanco,
              padding: '0.8rem',
              borderRadius: '8px',
              border: 'none',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              cursor: cargando ? 'not-allowed' : 'pointer',
              marginTop: '0.25rem',
              boxShadow: cargando ? 'none' : '0 4px 14px rgba(236, 72, 153, 0.3)',
            }}
          >
            {cargando ? 'Verificando...' : 'Iniciar sesión'}
          </button>
        </form>

        {/* Enlaces inferiores */}
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
          <Link to="/register" style={{ color: colores.rosaOscuro, textDecoration: 'none', fontWeight: 600 }}>
            Crear cuenta nueva
          </Link>
          <Link to="/recover" style={{ color: colores.plomo, textDecoration: 'none' }}>
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

      </div>
    </div>
  );
}