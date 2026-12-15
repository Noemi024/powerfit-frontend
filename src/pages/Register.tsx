import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Dumbbell, Lock, User, Mail, IdCard, Phone, AtSign, AlertTriangle, CheckCircle } from 'lucide-react';
import { registrarSocio } from '../api/socios';
import { ApiError } from '../api/http';
import { validarNombre, validarCorreo, validarPassword, calcularFuerza, validarCI, validarTelefono } from '../utils/validaciones';

const colores = {
  beige: '#f5efe6',
  blanco: '#ffffff',
  negro: '#141414',
  rosa: '#ec4899',
  rosaOscuro: '#b8236f',
  plomo: '#4a4a4f',
  borde: '#ddd6cb',
  error: '#be123c',
  verde: '#15803d',
};

type Campo = 'nombre' | 'ci' | 'telefono' | 'usuario' | 'correo' | 'clave';

const validarCampo = (campo: Campo, valor: string): string | null => {
  if (campo === 'nombre') return validarNombre(valor);
  if (campo === 'ci') return validarCI(valor);
  if (campo === 'telefono') return validarTelefono(valor);
  if (campo === 'correo') return validarCorreo(valor);
  if (campo === 'clave') return validarPassword(valor);
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(valor.trim())) {
    return 'El usuario debe tener de 3 a 30 letras, números o guion bajo, sin espacios.';
  }
  return null;
};

export default function Register() {
  const navigate = useNavigate();
  const [valores, setValores] = useState<Record<Campo, string>>({
    nombre: '',
    ci: '',
    telefono: '',
    usuario: '',
    correo: '',
    clave: '',
  });
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [error, setError] = useState('');
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

  const fuerza = calcularFuerza(valores.clave);

  const cambiar = (campo: Campo, valor: string) => {
    setValores({ ...valores, [campo]: valor });
    if (errores[campo]) setErrores({ ...errores, [campo]: validarCampo(campo, valor) ?? undefined });
  };

  const alSalir = (campo: Campo) => {
    setErrores({ ...errores, [campo]: validarCampo(campo, valores[campo]) ?? undefined });
  };

  const handleRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const nuevosErrores: Partial<Record<Campo, string>> = {};
    (Object.keys(valores) as Campo[]).forEach((campo) => {
      const mensaje = validarCampo(campo, valores[campo]);
      if (mensaje) nuevosErrores[campo] = mensaje;
    });
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setCargando(true);
    try {
      await registrarSocio({
        nombre: valores.nombre.trim(),
        ci: valores.ci.trim(),
        telefono: valores.telefono.trim() || undefined,
        usuario: valores.usuario.trim().toLowerCase(),
        correo: valores.correo.trim().toLowerCase(),
        clave: valores.clave,
      });
      setExito(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo completar el registro.');
    } finally {
      setCargando(false);
    }
  };

  const campoStyle = (campo: Campo): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    backgroundColor: colores.beige,
    borderRadius: '8px',
    padding: '0.5rem 0.75rem',
    border: `1px solid ${errores[campo] ? colores.error : colores.borde}`,
  });

  const inputStyle: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    color: colores.negro,
    marginLeft: '0.5rem',
    width: '100%',
    outline: 'none',
  };

  const etiquetaStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '0.25rem',
    fontSize: '0.875rem',
    color: colores.negro,
    fontWeight: 600,
  };

  const mensajeError = (campo: Campo) =>
    errores[campo] ? (
      <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.75rem', color: colores.error, fontWeight: 600 }}>
        {errores[campo]}
      </span>
    ) : null;

  const campoTexto = (campo: Campo, etiqueta: string, icono: React.ReactNode, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label style={etiquetaStyle}>{etiqueta}</label>
      <div style={campoStyle(campo)}>
        {icono}
        <input
          {...props}
          value={valores[campo]}
          onChange={(e) => cambiar(campo, e.target.value)}
          onBlur={() => alSalir(campo)}
          disabled={cargando}
          style={inputStyle}
        />
      </div>
      {mensajeError(campo)}
    </div>
  );

  if (exito) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: colores.beige, padding: '1rem' }}>
        <div style={{ backgroundColor: colores.blanco, padding: '2rem', borderRadius: '14px', width: '100%', maxWidth: '400px', textAlign: 'center', boxShadow: '0 10px 25px rgba(20,20,20,0.12)' }}>
          <CheckCircle size={48} color={colores.verde} />
          <h2 style={{ margin: '1rem 0 0.5rem', color: colores.negro }}>¡Registro completo!</h2>
          <p style={{ color: colores.plomo, fontSize: '0.9rem' }}>
            Tu cuenta de socio fue creada. Ya puedes iniciar sesión con tu usuario y tu contraseña.
          </p>
          <button type="button" onClick={() => navigate('/login')} style={{ marginTop: '1rem', backgroundColor: colores.rosa, color: colores.blanco, padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
            Ir a iniciar sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: colores.beige, color: colores.negro, padding: '1rem' }}>
      <div style={{ backgroundColor: colores.blanco, padding: '2rem', borderRadius: '14px', width: '100%', maxWidth: '440px', boxShadow: '0 10px 25px rgba(20,20,20,0.12)' }}>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <Dumbbell size={40} color={colores.rosa} style={{ margin: '0 auto' }} />
          <h2 style={{ margin: '0.5rem 0 0', fontSize: '1.5rem', color: colores.negro }}>Registro de Socio</h2>
          <p style={{ color: colores.plomo, fontSize: '0.875rem' }}>PowerFit Gym</p>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${colores.error}`, backgroundColor: 'rgba(190, 18, 60, 0.08)', color: colores.error, fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} /> {error}
          </div>
        )}

        <form onSubmit={handleRegistro} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {campoTexto('nombre', 'Nombre y apellido', <User size={18} color={colores.plomo} />, { type: 'text', placeholder: 'Ej: Ana Quispe' })}
          {campoTexto('ci', 'C.I.', <IdCard size={18} color={colores.plomo} />, { type: 'text', placeholder: 'Ej: 8452190 LP' })}
          {campoTexto('telefono', 'Celular (opcional)', <Phone size={18} color={colores.plomo} />, { type: 'text', placeholder: 'Ej: 71548920' })}
          {campoTexto('usuario', 'Usuario', <AtSign size={18} color={colores.plomo} />, { type: 'text', placeholder: 'Ej: ana_quispe' })}
          {campoTexto('correo', 'Correo electrónico', <Mail size={18} color={colores.plomo} />, { type: 'email', placeholder: 'correo@gym.com' })}

          <div>
            {campoTexto('clave', 'Contraseña', <Lock size={18} color={colores.plomo} />, { type: 'password', placeholder: 'Mínimo 8 caracteres' })}
            {fuerza && (
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ height: '6px', width: '100%', backgroundColor: colores.borde, borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: fuerza.width, backgroundColor: fuerza.color, transition: 'all 0.3s ease' }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: fuerza.color, fontWeight: 'bold', marginTop: '0.25rem', display: 'block' }}>
                  Fortaleza: {fuerza.label}
                </span>
              </div>
            )}
          </div>

          <button type="submit" disabled={cargando} style={{ backgroundColor: colores.rosa, color: colores.blanco, padding: '0.75rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: cargando ? 'wait' : 'pointer', marginTop: '0.5rem', boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)' }}>
            {cargando ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.8rem' }}>
          <Link to="/login" style={{ color: colores.rosaOscuro, textDecoration: 'none', fontWeight: 600 }}>
            ¿Ya tienes cuenta? Inicia sesión
          </Link>
        </div>
      </div>
    </div>
  );
}