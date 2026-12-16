import React, { useEffect, useState } from 'react';
import { Activity, Clock, Users, Plus, X, UserPlus, Search, Trash2, RotateCcw, Pencil, Save, AlertTriangle, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BotonReportePDF } from './BotonReportePDF';
import {
  listarClases,
  crearClase,
  actualizarClase,
  eliminarClase,
  restaurarClase,
  inscribirSocio,
  quitarSocio,
  type ClaseApi,
} from '../api/clases';
import { listarSocios, type SocioApi } from '../api/socios';
import { ApiError } from '../api/http';

const c = {
  negro: '#141414',
  plomo: '#2a2a2f',
  plomoBorde: '#4a4a4f',
  plomoCampo: '#141414',
  beige: '#f5efe6',
  beigeMuted: '#cfc6b8',
  blanco: '#ffffff',
  rosa: '#ec4899',
  rosaClaro: '#f9a8d4',
  verde: '#4ade80',
  rojo: '#fb7185',
  deshabilitado: '#3a3a40',
  deshabilitadoTexto: '#8a8580',
};

type CampoClase = 'nombre' | 'instructor' | 'horario' | 'cupo';
type Mensaje = { tipo: 'ok' | 'error'; texto: string } | null;

// Mismas reglas que el backend (clase.dto.ts)
const REGEX_HORARIO =
  /^(Lun|Mar|Mié|Mie|Jue|Vie|Sáb|Sab|Dom)(\s*-\s*(Lun|Mar|Mié|Mie|Jue|Vie|Sáb|Sab|Dom))*\s*\|\s*([01]\d|2[0-3]):[0-5]\d$/;

const validarNombre = (valor: string): string | null => {
  const texto = valor.trim().replace(/\s+/g, ' ');
  if (!texto) return 'El nombre de la clase es obligatorio.';
  if (texto.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
  if (texto.length > 40) return 'El nombre no puede tener más de 40 caracteres.';
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9 &-]+$/.test(texto)) return 'Solo se permiten letras, números, espacios, & y guiones.';
  return null;
};

const validarInstructor = (valor: string): string | null => {
  const texto = valor.trim().replace(/\s+/g, ' ');
  if (!texto) return 'El instructor es obligatorio.';
  if (texto.length < 3) return 'El nombre del instructor debe tener al menos 3 caracteres.';
  if (texto.length > 60) return 'El nombre del instructor no puede tener más de 60 caracteres.';
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü. ]+$/.test(texto)) return 'El instructor solo puede tener letras, espacios y puntos.';
  return null;
};

const validarHorario = (valor: string): string | null => {
  const texto = valor.trim();
  if (!texto) return 'El horario es obligatorio.';
  if (!REGEX_HORARIO.test(texto)) return 'Usa el formato "Días | HH:MM", por ejemplo: Lun - Mié - Vie | 07:00.';
  return null;
};

const validarCupo = (valor: string): string | null => {
  if (!valor.trim()) return 'El cupo máximo es obligatorio.';
  const numero = Number(valor);
  if (!Number.isInteger(numero)) return 'El cupo debe ser un número entero.';
  if (numero < 1 || numero > 50) return 'El cupo debe estar entre 1 y 50 personas.';
  return null;
};

const validarCampo = (campo: CampoClase, valor: string) => {
  if (campo === 'nombre') return validarNombre(valor);
  if (campo === 'instructor') return validarInstructor(valor);
  if (campo === 'horario') return validarHorario(valor);
  return validarCupo(valor);
};

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Convierte cualquier error en un texto que explique el motivo
const explicarError = (error: unknown, accion: string): string => {
  if (error instanceof ApiError) {
    return `${accion} ${error.message}`;
  }
  if (error instanceof TypeError) {
    return `${accion} No hay conexión con el servidor. Revisa que el backend esté activo e inténtalo de nuevo.`;
  }
  return `${accion} Ocurrió un error inesperado. Revisa la consola (F12) para más detalles.`;
};

const cardStyle: React.CSSProperties = {
  backgroundColor: c.plomo,
  padding: '1.5rem',
  borderRadius: '12px',
  border: `1px solid ${c.plomoBorde}`,
};

const campoStyle: React.CSSProperties = {
  backgroundColor: c.plomoCampo,
  border: `1px solid ${c.plomoBorde}`,
  borderRadius: '8px',
  padding: '0.6rem 0.8rem',
  color: c.beige,
  outline: 'none',
  fontSize: '0.95rem',
  width: '100%',
  boxSizing: 'border-box',
};

const etiquetaStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.35rem',
  fontSize: '0.8rem',
  color: c.beigeMuted,
};

export default function RutinasView() {
  const [clases, setClases] = useState<ClaseApi[]>([]);
  const [socios, setSocios] = useState<SocioApi[]>([]);
  const [verEliminadas, setVerEliminadas] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState<Mensaje>(null);

  // Formulario de crear / editar
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [instructor, setInstructor] = useState('');
  const [horario, setHorario] = useState('');
  const [cupo, setCupo] = useState('10');
  const [errores, setErrores] = useState<Partial<Record<CampoClase, string>>>({});

  // Inscripciones por clase
  const [busquedaPorClase, setBusquedaPorClase] = useState<Record<string, string>>({});
  const [socioElegido, setSocioElegido] = useState<Record<string, SocioApi | undefined>>({});

  const valores: Record<CampoClase, string> = { nombre, instructor, horario, cupo };
  const setValor: Record<CampoClase, (v: string) => void> = {
    nombre: setNombre,
    instructor: setInstructor,
    horario: setHorario,
    cupo: setCupo,
  };

  // Muestra el mensaje arriba y lleva la pantalla hacia él
  const mostrarMensaje = (tipo: 'ok' | 'error', texto: string) => {
    setMensaje({ tipo, texto });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cargar = async () => {
    setCargando(true);
    try {
      const [clasesRes, sociosRes] = await Promise.all([listarClases(verEliminadas), listarSocios(false)]);
      setClases(clasesRes);
      setSocios(sociosRes.filter((s) => s.estado === 'Activo'));
    } catch (error) {
      mostrarMensaje('error', explicarError(error, 'No se pudieron cargar las clases.'));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, [verEliminadas]);

  const cambiar = (campo: CampoClase, valor: string) => {
    setValor[campo](valor);
    if (errores[campo]) setErrores({ ...errores, [campo]: validarCampo(campo, valor) ?? undefined });
  };

  const alSalir = (campo: CampoClase) => {
    setErrores({ ...errores, [campo]: validarCampo(campo, valores[campo]) ?? undefined });
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setInstructor('');
    setHorario('');
    setCupo('10');
    setErrores({});
  };

  const editar = (clase: ClaseApi) => {
    setEditandoId(clase.id);
    setNombre(clase.nombre);
    setInstructor(clase.instructor);
    setHorario(clase.horario);
    setCupo(String(clase.cupoMaximo));
    setErrores({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);

    const nuevosErrores: Partial<Record<CampoClase, string>> = {
      nombre: validarNombre(nombre) ?? undefined,
      instructor: validarInstructor(instructor) ?? undefined,
      horario: validarHorario(horario) ?? undefined,
      cupo: validarCupo(cupo) ?? undefined,
    };
    setErrores(nuevosErrores);

    // Si hay campos inválidos, se explica cuáles son antes de enviar nada
    const problemas = Object.values(nuevosErrores).filter(Boolean) as string[];
    if (problemas.length > 0) {
      mostrarMensaje('error', `No se guardó la clase. Revisa los campos marcados: ${problemas.join(' ')}`);
      return;
    }

    const datos = {
      nombre: nombre.trim().replace(/\s+/g, ' '),
      instructor: instructor.trim().replace(/\s+/g, ' '),
      horario: horario.trim(),
      cupoMaximo: Number(cupo),
    };

    try {
      if (editandoId) {
        await actualizarClase(editandoId, datos);
        mostrarMensaje('ok', `La clase "${datos.nombre}" se actualizó correctamente.`);
      } else {
        await crearClase(datos);
        mostrarMensaje('ok', `La clase "${datos.nombre}" se registró correctamente.`);
      }
      limpiarFormulario();
      await cargar();
    } catch (error) {
      mostrarMensaje('error', explicarError(error, 'No se guardó la clase.'));
    }
  };

  const handleEliminar = async (clase: ClaseApi) => {
    if (!window.confirm(`¿Eliminar la clase ${clase.nombre}? Podrás restaurarla desde "Ver eliminadas".`)) return;
    try {
      await eliminarClase(clase.id);
      mostrarMensaje('ok', `La clase "${clase.nombre}" se eliminó. Puedes restaurarla desde "Ver eliminadas".`);
      await cargar();
    } catch (error) {
      mostrarMensaje('error', explicarError(error, 'No se pudo eliminar la clase.'));
    }
  };

  const handleRestaurar = async (clase: ClaseApi) => {
    try {
      await restaurarClase(clase.id);
      mostrarMensaje('ok', `La clase "${clase.nombre}" se restauró correctamente.`);
      await cargar();
    } catch (error) {
      mostrarMensaje('error', explicarError(error, 'No se pudo restaurar la clase.'));
    }
  };

  const handleInscribir = async (clase: ClaseApi) => {
    const socio = socioElegido[clase.id];
    if (!socio) {
      mostrarMensaje('error', 'Primero elige un socio de la lista antes de inscribir.');
      return;
    }
    try {
      await inscribirSocio(clase.id, socio.id);
      setSocioElegido({ ...socioElegido, [clase.id]: undefined });
      setBusquedaPorClase({ ...busquedaPorClase, [clase.id]: '' });
      mostrarMensaje('ok', `${socio.nombre} quedó inscrito en "${clase.nombre}".`);
      await cargar();
    } catch (error) {
      mostrarMensaje('error', explicarError(error, `No se pudo inscribir a ${socio.nombre}.`));
    }
  };

  const handleQuitar = async (clase: ClaseApi, socioId: string) => {
    const socio = clase.sociosInscritos.find((s) => s.id === socioId);
    try {
      await quitarSocio(clase.id, socioId);
      mostrarMensaje('ok', `${socio?.nombre ?? 'El socio'} fue quitado de "${clase.nombre}".`);
      await cargar();
    } catch (error) {
      mostrarMensaje('error', explicarError(error, 'No se pudo quitar al socio.'));
    }
  };

  // Socios activos que todavía no están en la clase, filtrados por lo que se escribe
  const coincidencias = (clase: ClaseApi) => {
    const texto = busquedaPorClase[clase.id]?.trim();
    if (!texto) return [];
    return socios
      .filter((s) => !clase.sociosInscritos.some((i) => i.id === s.id))
      .filter((s) => normalizar(s.nombre).includes(normalizar(texto)))
      .slice(0, 5);
  };

  const clasesActivas = clases.filter((cl) => !cl.eliminada);
  const datosOcupacion = clasesActivas.map((cl) => ({
    nombre: cl.nombre.length > 14 ? cl.nombre.slice(0, 14) + '…' : cl.nombre,
    inscritos: cl.inscritos,
    cupo: cl.cupoMaximo,
  }));

  const reporteRutinas = {
    titulo: 'Reporte de Ocupación de Clases',
    subtitulo: `Clases programadas: ${clasesActivas.length}`,
    columnas: ['Clase', 'Instructor', 'Horario', 'Cupo máximo', 'Inscritos', 'Libres'],
    filas: clasesActivas.map((cl) => [cl.nombre, cl.instructor, cl.horario, cl.cupoMaximo, cl.inscritos, cl.libres]),
    graficosIds: ['grafico-ocupacion'],
    nombreArchivo: 'reporte_ocupacion_clases',
  };

  const estadoCampo = (campo: CampoClase): React.CSSProperties =>
    errores[campo] ? { ...campoStyle, border: `1px solid ${c.rojo}` } : campoStyle;

  const mensajeError = (campo: CampoClase) =>
    errores[campo] ? <span style={{ fontSize: '0.75rem', color: c.rojo, fontWeight: 600 }}>{errores[campo]}</span> : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Mensaje de resultado: verde si salió bien, rojo con el motivo si falló */}
      {mensaje && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.6rem',
            padding: '0.9rem 1rem',
            borderRadius: '10px',
            border: `1px solid ${mensaje.tipo === 'ok' ? c.verde : c.rojo}`,
            backgroundColor: mensaje.tipo === 'ok' ? 'rgba(74, 222, 128, 0.12)' : 'rgba(251, 113, 133, 0.12)',
            color: mensaje.tipo === 'ok' ? c.verde : c.rojo,
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          {mensaje.tipo === 'ok' ? <CheckCircle size={18} style={{ flexShrink: 0 }} /> : <AlertTriangle size={18} style={{ flexShrink: 0 }} />}
          <span style={{ flex: 1 }}>{mensaje.texto}</span>
          <button
            type="button"
            onClick={() => setMensaje(null)}
            title="Cerrar mensaje"
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Crear o editar clase */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.blanco }}>
          <Plus size={20} color={c.rosa} /> {editandoId ? 'Editar Clase' : 'Programar Nueva Clase Grupal'}
        </h3>

        <form onSubmit={handleGuardar} noValidate style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'start' }}>
          <label style={etiquetaStyle}>
            Nombre de la clase *
            <input type="text" placeholder="Ej: Zumba" value={nombre} onChange={(e) => cambiar('nombre', e.target.value)} onBlur={() => alSalir('nombre')} style={estadoCampo('nombre')} />
            {mensajeError('nombre')}
          </label>

          <label style={etiquetaStyle}>
            Instructor *
            <input type="text" placeholder="Ej: Prof. Rodrigo Paz" value={instructor} onChange={(e) => cambiar('instructor', e.target.value)} onBlur={() => alSalir('instructor')} style={estadoCampo('instructor')} />
            {mensajeError('instructor')}
          </label>

          <label style={etiquetaStyle}>
            Horario *
            <input type="text" placeholder="Ej: Lun - Mié - Vie | 07:00" value={horario} onChange={(e) => cambiar('horario', e.target.value)} onBlur={() => alSalir('horario')} style={estadoCampo('horario')} />
            {mensajeError('horario')}
          </label>

          <label style={etiquetaStyle}>
            Cupo máximo *
            <input type="number" min={1} max={50} placeholder="Ej: 10" value={cupo} onChange={(e) => cambiar('cupo', e.target.value)} onBlur={() => alSalir('cupo')} style={estadoCampo('cupo')} />
            {mensajeError('cupo')}
          </label>

          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: c.rosa, color: c.blanco, border: 'none', borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)' }}>
              {editandoId ? <><Save size={16} /> Guardar cambios</> : <><Plus size={16} /> Agregar clase</>}
            </button>
            {editandoId && (
              <button type="button" onClick={limpiarFormulario} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'transparent', color: c.beige, border: `1px solid ${c.plomoBorde}`, borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 'bold', cursor: 'pointer' }}>
                <X size={16} /> Cancelar edición
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Gráfico de ocupación */}
      <div id="grafico-ocupacion" style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: c.blanco }}>Inscritos vs cupo por clase</h3>
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer>
            <BarChart data={datosOcupacion}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.plomoBorde} />
              <XAxis dataKey="nombre" stroke={c.beigeMuted} />
              <YAxis stroke={c.beigeMuted} />
              <Tooltip contentStyle={{ backgroundColor: c.plomo, borderColor: c.rosa, color: c.blanco, borderRadius: '8px' }} />
              <Bar dataKey="cupo" name="Cupo" fill={c.plomoBorde} radius={[6, 6, 0, 0]} />
              <Bar dataKey="inscritos" name="Inscritos" fill={c.rosa} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Encabezado de la lista */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', color: c.blanco }}>
          {verEliminadas ? `Clases eliminadas (${clases.length})` : `Clases programadas (${clasesActivas.length})`}
        </h3>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setVerEliminadas(!verEliminadas)} style={{ padding: '0.55rem 0.9rem', borderRadius: '8px', border: `1px solid ${c.plomoBorde}`, backgroundColor: 'transparent', color: c.beige, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
            {verEliminadas ? 'Ver activas' : 'Ver eliminadas'}
          </button>
          <BotonReportePDF opciones={reporteRutinas} />
        </div>
      </div>

      {/* Tarjetas de clases */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        {!cargando && clases.length === 0 && (
          <p style={{ margin: 0, color: c.beigeMuted, fontStyle: 'italic' }}>
            {verEliminadas ? 'No hay clases eliminadas.' : 'No hay clases programadas.'}
          </p>
        )}

        {clases.map((clase) => {
          const lleno = clase.libres <= 0;
          const seleccion = socioElegido[clase.id];
          const opciones = coincidencias(clase);

          return (
            <div key={clase.id} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem', opacity: clase.eliminada ? 0.6 : 1 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: c.rosa, fontSize: '0.8rem', fontWeight: 'bold' }}>
                    <Activity size={16} /> CLASE GRUPAL
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {!clase.eliminada && (
                      <span style={{ fontSize: '0.8rem', color: lleno ? c.rojo : c.verde, fontWeight: 'bold' }}>
                        {lleno ? 'Cupo lleno' : `${clase.libres} libres`}
                      </span>
                    )}
                    {!clase.eliminada && (
                      <button type="button" onClick={() => editar(clase)} title="Editar clase" style={{ background: 'transparent', border: 'none', color: c.beige, cursor: 'pointer', padding: 0, display: 'flex' }}>
                        <Pencil size={16} />
                      </button>
                    )}
                    {clase.eliminada ? (
                      <button type="button" onClick={() => handleRestaurar(clase)} title="Restaurar clase" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'transparent', border: `1px solid ${c.verde}`, borderRadius: '8px', color: c.verde, cursor: 'pointer', padding: '0.25rem 0.5rem', fontWeight: 'bold', fontSize: '0.75rem' }}>
                        <RotateCcw size={13} /> Restaurar
                      </button>
                    ) : (
                      <button type="button" onClick={() => handleEliminar(clase)} title="Eliminar clase" style={{ background: 'transparent', border: 'none', color: c.rojo, cursor: 'pointer', padding: 0, display: 'flex' }}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.2rem', color: c.blanco }}>{clase.nombre}</h3>
                <p style={{ margin: '0 0 0.75rem', color: c.beigeMuted, fontSize: '0.9rem' }}>{clase.instructor}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: c.beige, marginBottom: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Clock size={15} color={c.rosa} /> {clase.horario}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Users size={15} color={c.rosa} /> Inscritos: {clase.inscritos} / {clase.cupoMaximo}
                  </span>
                </div>

                <div style={{ backgroundColor: c.negro, padding: '0.75rem', borderRadius: '8px', border: `1px solid ${c.plomoBorde}` }}>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: c.beigeMuted, marginBottom: '0.5rem' }}>
                    Socios en esta clase{clase.eliminada ? '' : ' (clic en × para quitar)'}:
                  </span>
                  {clase.sociosInscritos.length === 0 ? (
                    <span style={{ fontSize: '0.8rem', color: c.beigeMuted, fontStyle: 'italic' }}>Aún no hay socios inscritos</span>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {clase.sociosInscritos.map((s) => (
                        <span key={s.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: c.plomo, border: '1px solid rgba(236, 72, 153, 0.5)', padding: '0.25rem 0.55rem', borderRadius: '999px', fontSize: '0.8rem', color: c.blanco }}>
                          {s.nombre}
                          {!clase.eliminada && (
                            <button type="button" onClick={() => handleQuitar(clase, s.id)} title={`Quitar a ${s.nombre}`} style={{ background: 'transparent', border: 'none', color: c.rojo, cursor: 'pointer', padding: 0, display: 'flex' }}>
                              <X size={14} />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Buscador e inscripción (no aparece en clases eliminadas) */}
              {!clase.eliminada && (
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                      <div style={{ ...campoStyle, display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 0.65rem' }}>
                        <Search size={16} color={c.rosa} />
                        <input
                          type="text"
                          placeholder={lleno ? 'Clase sin cupos' : 'Buscar socio por nombre...'}
                          value={busquedaPorClase[clase.id] ?? ''}
                          disabled={lleno}
                          onChange={(e) => {
                            setBusquedaPorClase({ ...busquedaPorClase, [clase.id]: e.target.value });
                            setSocioElegido({ ...socioElegido, [clase.id]: undefined });
                          }}
                          style={{ background: 'transparent', border: 'none', color: c.beige, width: '100%', outline: 'none', fontSize: '0.85rem' }}
                        />
                      </div>

                      {opciones.length > 0 && !seleccion && (
                        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '0.25rem', backgroundColor: c.plomo, border: `1px solid ${c.plomoBorde}`, borderRadius: '8px', overflow: 'hidden', zIndex: 5, boxShadow: '0 8px 20px rgba(0,0,0,0.4)' }}>
                          {opciones.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => {
                                setSocioElegido({ ...socioElegido, [clase.id]: s });
                                setBusquedaPorClase({ ...busquedaPorClase, [clase.id]: s.nombre });
                              }}
                              style={{ display: 'flex', justifyContent: 'space-between', width: '100%', padding: '0.55rem 0.75rem', background: 'transparent', border: 'none', borderBottom: `1px solid ${c.plomoBorde}`, color: c.beige, cursor: 'pointer', textAlign: 'left', fontSize: '0.85rem' }}
                            >
                              <span>{s.nombre}</span>
                              <span style={{ color: c.verde, fontSize: '0.75rem' }}>{s.estado}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInscribir(clase)}
                      disabled={lleno || !seleccion}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.55rem 0.9rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '0.85rem', backgroundColor: lleno || !seleccion ? c.deshabilitado : c.rosa, color: lleno || !seleccion ? c.deshabilitadoTexto : c.blanco, cursor: lleno || !seleccion ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}
                    >
                      <UserPlus size={16} /> Inscribir
                    </button>
                  </div>

                  {seleccion && (
                    <span style={{ display: 'block', marginTop: '0.4rem', fontSize: '0.8rem', color: c.verde }}>
                      Seleccionado: {seleccion.nombre}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}