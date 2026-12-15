import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Dumbbell, Mail, KeyRound, Lock, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { solicitarCodigo, verificarCodigo, cambiarClave } from '../api/auth';
import { ApiError } from '../api/http';
import { validarPassword, calcularFuerza } from '../utils/validaciones';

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

type Paso = 'identificar' | 'codigo' | 'nueva' | 'listo';

const campoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  backgroundColor: colores.beige,
  borderRadius: '8px',
  padding: '0.6rem 0.75rem',
  border: `1px solid ${colores.borde}`,
};

const inputStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: colores.negro,
  width: '100%',
  outline: 'none',
  fontSize: '0.95rem',
};

const etiquetaStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '0.35rem',
  fontSize: '0.875rem',
  color: colores.negro,
  fontWeight: 600,
};

const botonPrincipal: React.CSSProperties = {
  backgroundColor: colores.rosa,
  color: colores.blanco,
  padding: '0.75rem',
  borderRadius: '8px',
  border: 'none',
  fontWeight: 'bold',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)',
};

export default function RecoverPassword() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState<Paso>('identificar');
  const [identificador, setIdentificador] = useState('');
  const [codigoPrueba, setCodigoPrueba] = useState('');
  const [codigoIngresado, setCodigoIngresado] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  const fuerza = calcularFuerza(nueva);

  const informar = (e: unknown, respaldo: string) =>
    setError(e instanceof ApiError ? e.message : respaldo);

  // Paso 1: pedir el código
  const handleSolicitar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    if (!identificador.trim()) {
      setError('Escribe tu usuario o tu correo.');
      return;
    }
    setCargando(true);
    try {
      const respuesta = await solicitarCodigo(identificador.trim());
      setCodigoPrueba(respuesta.codigoDePrueba ?? '');
      setMensaje(respuesta.mensaje);
      setPaso('codigo');
    } catch (err) {
      informar(err, 'No se pudo solicitar el código.');
    } finally {
      setCargando(false);
    }
  };

  // Paso 2: verificar el código
  const handleVerificar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setCargando(true);
    try {
      const respuesta = await verificarCodigo(identificador.trim(), codigoIngresado.trim());
      setMensaje(respuesta.mensaje);
      setPaso('nueva');
    } catch (err) {
      informar(err, 'El código no es correcto.');
    } finally {
      setCargando(false);
    }
  };

  // Paso 3: cambiar la contraseña
  const handleCambiar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    const mensajeClave = validarPassword(nueva);
    if (mensajeClave) {
      setError(mensajeClave);
      return;
    }
    if (nueva !== confirmar) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setCargando(true);
    try {
      const respuesta = await cambiarClave(identificador.trim(), nueva);
      setMensaje(respuesta.mensaje);
      setPaso('listo');
    } catch (err) {
      informar(err, 'No se pudo cambiar la contraseña.');
    } finally {
      setCargando(false);
    }
  };

  const titulos: Record<Paso, { titulo: string; texto: string }> = {
    identificar: { titulo: 'Recuperar contraseña', texto: 'Escribe tu usuario o correo para recibir un código.' },
    codigo: { titulo: 'Verifica tu identidad', texto: 'Ingresa el código de 6 dígitos. Vence en 10 minutos.' },
    nueva: { titulo: 'Nueva contraseña', texto: 'Crea una contraseña nueva, distinta a la anterior.' },
    listo: { titulo: 'Contraseña actualizada', texto: 'Ya puedes iniciar sesión con tu nueva contraseña.' },
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: colores.beige, color: colores.negro, padding: '1rem' }}>
      <div style={{ backgroundColor: colores.blanco, padding: '2rem', borderRadius: '14px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(20,20,20,0.12)' }}>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <Dumbbell size={40} color={colores.rosa} style={{ margin: '0 auto' }} />
          <h2 style={{ margin: '0.5rem 0 0', fontSize: '1.4rem', color: colores.negro }}>{titulos[paso].titulo}</h2>
          <p style={{ margin: '0.35rem 0 0', color: colores.plomo, fontSize: '0.875rem' }}>{titulos[paso].texto}</p>
        </div>

        {mensaje && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${colores.verde}`, backgroundColor: 'rgba(21, 128, 61, 0.08)', color: colores.verde, fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
            <CheckCircle size={16} style={{ flexShrink: 0 }} /> {mensaje}
          </div>
        )}

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${colores.error}`, backgroundColor: 'rgba(190, 18, 60, 0.08)', color: colores.error, fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} /> {error}
          </div>
        )}

        {/* Paso 1 */}
        {paso === 'identificar' && (
          <form onSubmit={handleSolicitar} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={etiquetaStyle}>Usuario o correo</label>
              <div style={campoStyle}>
                <Mail size={18} color={colores.plomo} />
                <input type="text" placeholder="Ej: socio o socio@powerfit.com" value={identificador} onChange={(e) => setIdentificador(e.target.value)} disabled={cargando} style={inputStyle} />
              </div>
            </div>
            <button type="submit" disabled={cargando} style={botonPrincipal}>
              {cargando ? 'Enviando...' : 'Enviar código'}
            </button>
          </form>
        )}

        {/* Paso 2 */}
        {paso === 'codigo' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {codigoPrueba && (
              <div style={{ backgroundColor: colores.beige, border: `1px dashed ${colores.rosa}`, borderRadius: '10px', padding: '0.9rem', fontSize: '0.85rem', color: colores.negro }}>
                <strong style={{ display: 'block', marginBottom: '0.3rem' }}>Código de prueba</strong>
                Tu código es <strong style={{ color: colores.rosaOscuro, letterSpacing: '2px' }}>{codigoPrueba}</strong>.
                <span style={{ display: 'block', marginTop: '0.4rem', fontSize: '0.75rem', color: colores.plomo }}>
                  En producción este código llegaría al correo y no se mostraría aquí.
                </span>
              </div>
            )}

            <form onSubmit={handleVerificar} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={etiquetaStyle}>Código de 6 dígitos</label>
                <div style={campoStyle}>
                  <KeyRound size={18} color={colores.plomo} />
                  <input type="text" inputMode="numeric" maxLength={6} placeholder="123456" value={codigoIngresado} onChange={(e) => setCodigoIngresado(e.target.value.replace(/\D/g, ''))} disabled={cargando} style={{ ...inputStyle, letterSpacing: '3px' }} />
                </div>
              </div>
              <button type="submit" disabled={cargando || codigoIngresado.length !== 6} style={{ ...botonPrincipal, opacity: codigoIngresado.length === 6 ? 1 : 0.5 }}>
                Verificar código
              </button>
            </form>

            <button type="button" onClick={() => { setPaso('identificar'); setCodigoIngresado(''); setError(''); setMensaje(''); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', background: 'transparent', border: `1px solid ${colores.borde}`, borderRadius: '8px', padding: '0.6rem', color: colores.plomo, cursor: 'pointer', fontWeight: 600 }}>
              <RefreshCw size={16} /> Solicitar nuevo código
            </button>
          </div>
        )}

        {/* Paso 3 */}
        {paso === 'nueva' && (
          <form onSubmit={handleCambiar} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={etiquetaStyle}>Nueva contraseña</label>
              <div style={campoStyle}>
                <Lock size={18} color={colores.plomo} />
                <input type="password" placeholder="Mínimo 8 caracteres" value={nueva} onChange={(e) => setNueva(e.target.value)} disabled={cargando} style={inputStyle} />
              </div>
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

            <div>
              <label style={etiquetaStyle}>Confirmar contraseña</label>
              <div style={campoStyle}>
                <Lock size={18} color={colores.plomo} />
                <input type="password" placeholder="Repite la contraseña" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} disabled={cargando} style={inputStyle} />
              </div>
            </div>

            <button type="submit" disabled={cargando} style={botonPrincipal}>
              {cargando ? 'Guardando...' : 'Guardar nueva contraseña'}
            </button>
          </form>
        )}

        {/* Listo */}
        {paso === 'listo' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}>
            <CheckCircle size={48} color={colores.verde} />
            <button type="button" onClick={() => navigate('/login')} style={botonPrincipal}>
              Ir a iniciar sesión
            </button>
          </div>
        )}

        {paso !== 'listo' && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem' }}>
            <Link to="/login" style={{ color: colores.rosaOscuro, textDecoration: 'none', fontWeight: 600 }}>
              Volver al inicio de sesión
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}