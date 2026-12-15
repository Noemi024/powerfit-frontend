import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dumbbell, CalendarCheck, Activity, Clock, LogOut, CheckCircle, AlertTriangle } from 'lucide-react';
import { cerrarSesion } from '../utils/sesion';
import { cerrarSesionEnServidor } from '../api/auth';
import { miMembresia, clasesDisponibles, misClases, inscribirseEnClase, cancelarInscripcion, type MembresiaSocio, type ClaseSocio, type MiClase } from '../api/portal-socio';
import { ApiError } from '../api/http';

const c = {
  negro: '#141414',
  beige: '#f5efe6',
  blanco: '#ffffff',
  rosa: '#ec4899',
  rosaOscuro: '#b8236f',
  plomo: '#4a4a4f',
  borde: '#ddd6cb',
  verde: '#15803d',
  rojo: '#be123c',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: c.blanco,
  padding: '1.5rem',
  borderRadius: '14px',
  border: `1px solid ${c.borde}`,
  boxShadow: '0 4px 14px rgba(20, 20, 20, 0.06)',
};

const fechaTexto = (iso: string) =>
  new Date(iso).toLocaleString('es-BO', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

type Mensaje = { tipo: 'ok' | 'error'; texto: string } | null;

export default function Socio() {
  const navigate = useNavigate();
  const [membresia, setMembresia] = useState<MembresiaSocio | null>(null);
  const [clases, setClases] = useState<ClaseSocio[]>([]);
  const [misInscripciones, setMisInscripciones] = useState<MiClase[]>([]);
  const [mensaje, setMensaje] = useState<Mensaje>(null);
  const [cargando, setCargando] = useState(false);

  const informar = (e: unknown, respaldo: string) =>
    setMensaje({ tipo: 'error', texto: e instanceof ApiError ? e.message : respaldo });

  const cargar = async () => {
    try {
      const [m, disp, mis] = await Promise.all([miMembresia(), clasesDisponibles(), misClases()]);
      setMembresia(m);
      setClases(disp);
      setMisInscripciones(mis);
    } catch (e) {
      informar(e, 'No se pudo cargar tu información.');
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleLogout = async () => {
    try {
      await cerrarSesionEnServidor();
    } catch {
      // Si el servidor no responde, igual se cierra la sesión local
    }
    cerrarSesion();
    navigate('/');
  };

  const inscribirse = async (clase: ClaseSocio) => {
    setMensaje(null);
    setCargando(true);
    try {
      const r = await inscribirseEnClase(clase.id);
      setMensaje({ tipo: 'ok', texto: r.mensaje });
      await cargar();
    } catch (e) {
      informar(e, 'No se pudo completar la inscripción.');
    } finally {
      setCargando(false);
    }
  };

  const cancelar = async (clase: MiClase) => {
    setMensaje(null);
    setCargando(true);
    try {
      const r = await cancelarInscripcion(clase.id);
      setMensaje({ tipo: 'ok', texto: r.mensaje });
      await cargar();
    } catch (e) {
      informar(e, 'No se pudo cancelar la inscripción.');
    } finally {
      setCargando(false);
    }
  };

  const vigente = membresia?.vigente ?? false;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: c.beige, color: c.negro }}>

      {/* Barra superior */}
      <header style={{ backgroundColor: c.negro, color: c.blanco, padding: '1rem 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Dumbbell size={24} color={c.rosa} />
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: c.blanco }}>
            Power<span style={{ color: c.rosa }}>Fit</span>
            <span style={{ color: '#d4d4d8', fontSize: '0.9rem', marginLeft: '0.6rem', fontWeight: 400 }}>Área de socio</span>
          </h2>
        </div>
        <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', borderRadius: '8px', border: `1px solid ${c.rosa}`, backgroundColor: 'transparent', color: c.blanco, cursor: 'pointer', fontWeight: 'bold' }}>
          <LogOut size={16} /> Cerrar sesión
        </button>
      </header>

      <main style={{ padding: '2rem 5%', maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        <div>
          <h1 style={{ margin: 0, fontSize: '2rem', color: c.negro }}>¡Bienvenido!</h1>
          <p style={{ margin: '0.25rem 0 0', color: c.plomo }}>Revisa tu membresía e inscríbete en clases</p>
        </div>

        {mensaje && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', padding: '0.9rem 1rem', borderRadius: '10px', border: `1px solid ${mensaje.tipo === 'ok' ? c.verde : c.rojo}`, backgroundColor: mensaje.tipo === 'ok' ? 'rgba(21, 128, 61, 0.08)' : 'rgba(190, 18, 60, 0.08)', color: mensaje.tipo === 'ok' ? c.verde : c.rojo, fontSize: '0.9rem', fontWeight: 600 }}>
            {mensaje.tipo === 'ok' ? <CheckCircle size={18} style={{ flexShrink: 0 }} /> : <AlertTriangle size={18} style={{ flexShrink: 0 }} />}
            <span>{mensaje.texto}</span>
          </div>
        )}

        {/* Membresía */}
        <div style={{ ...cardStyle }}>
          <span style={{ color: c.rosaOscuro, fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '0.5px' }}>MI MEMBRESÍA</span>
          <h3 style={{ margin: '0.4rem 0', fontSize: '1.4rem', color: c.negro }}>Plan {membresia?.plan ?? '—'}</h3>
          <span style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: 'bold', color: vigente ? c.verde : c.rojo }}>
            {membresia ? (vigente ? 'Vigente' : 'No vigente') : 'Cargando...'}
          </span>
        </div>

        {/* Mis clases */}
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.negro }}>
            <CalendarCheck size={20} color={c.rosa} /> Mis clases inscritas ({misInscripciones.length})
          </h3>
          {misInscripciones.length === 0 ? (
            <p style={{ margin: 0, color: c.plomo, fontStyle: 'italic' }}>Todavía no estás inscrito en ninguna clase.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {misInscripciones.map((cl) => (
                <div key={cl.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', backgroundColor: c.beige, padding: '0.75rem 1rem', borderRadius: '10px', border: `1px solid ${c.borde}` }}>
                  <div>
                    <strong style={{ color: c.negro }}>{cl.nombre}</strong>
                    <div style={{ fontSize: '0.85rem', color: c.plomo }}>{cl.horario}</div>
                    <div style={{ fontSize: '0.8rem', color: c.plomo }}>Próxima sesión: {fechaTexto(cl.proximaSesion)}</div>
                  </div>
                  <button onClick={() => cancelar(cl)} disabled={cargando} style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: `1px solid ${c.rojo}`, backgroundColor: 'transparent', color: c.rojo, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>
                    Cancelar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clases disponibles */}
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.negro }}>
            <Activity size={20} color={c.rosa} /> Clases disponibles
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            {clases.map((cl) => {
              const llena = cl.libres <= 0;
              const bloqueado = cl.inscrito || !vigente || llena || cargando;
              return (
                <div key={cl.id} style={{ backgroundColor: c.beige, padding: '1.1rem', borderRadius: '12px', border: `1px solid ${c.borde}`, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <strong style={{ color: c.negro, fontSize: '1rem' }}>{cl.nombre}</strong>
                  <span style={{ fontSize: '0.8rem', color: c.plomo }}>{cl.instructor}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: c.plomo }}>
                    <Clock size={14} color={c.rosa} /> {cl.horario}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: llena ? c.rojo : c.verde, fontWeight: 'bold' }}>
                    {llena ? 'Clase completa' : `${cl.libres} cupos libres`}
                  </span>

                  <button
                    onClick={() => inscribirse(cl)}
                    disabled={bloqueado}
                    style={{ marginTop: 'auto', padding: '0.6rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', backgroundColor: cl.inscrito ? c.borde : bloqueado ? c.borde : c.rosa, color: cl.inscrito || bloqueado ? c.plomo : c.blanco, cursor: bloqueado ? 'not-allowed' : 'pointer' }}
                  >
                    {cl.inscrito ? 'Inscrito' : llena ? 'Sin cupos' : 'Inscribirme'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}