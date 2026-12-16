import React, { useEffect, useState } from 'react';
import { UserPlus, Search, Trash2, Pencil, CheckCircle, XCircle, RotateCcw, AlertTriangle, Save, X } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { BotonReportePDF } from './BotonReportePDF';
import { validarNombre, validarCI, validarTelefono } from '../utils/validaciones';
import { listarSocios, actualizarSocio, eliminarSocio, restaurarSocio, registrarSocio, type SocioApi } from '../api/socios';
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
};

type CampoSocio = 'nombre' | 'ci' | 'telefono';
type PlanSocio = 'Mensual' | 'Trimestral' | 'Anual VIP';

const PLANES: PlanSocio[] = ['Mensual', 'Trimestral', 'Anual VIP'];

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

export default function SociosView() {
  const [socios, setSocios] = useState<SocioApi[]>([]);
  const [verEliminados, setVerEliminados] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Campos del formulario de registro
  const [nombre, setNombre] = useState('');
  const [ci, setCi] = useState('');
  const [telefono, setTelefono] = useState('');
  const [usuario, setUsuario] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState<Partial<Record<CampoSocio, string>>>({});

  // Campos del formulario de edición
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editCi, setEditCi] = useState('');
  const [editTelefono, setEditTelefono] = useState('');
  const [editPlan, setEditPlan] = useState<PlanSocio>('Mensual');
  const [erroresEdicion, setErroresEdicion] = useState<Partial<Record<CampoSocio, string>>>({});

  const cargar = async () => {
    setCargando(true);
    try {
      setSocios(await listarSocios(verEliminados, busqueda.trim() || undefined));
    } catch (error) {
      setMensaje(error instanceof ApiError ? error.message : 'No se pudo cargar la lista de socios.');
    } finally {
      setCargando(false);
    }
  };

  // Recarga la lista al cambiar entre activos y eliminados, o al buscar
  useEffect(() => {
    const espera = setTimeout(cargar, 250);
    return () => clearTimeout(espera);
  }, [verEliminados, busqueda]);

  const validarCampo = (campo: CampoSocio, valor: string) => {
    if (campo === 'nombre') return validarNombre(valor);
    if (campo === 'ci') return validarCI(valor);
    return validarTelefono(valor);
  };

  const handleAgregarSocio = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje('');

    const nuevosErrores: Partial<Record<CampoSocio, string>> = {
      nombre: validarNombre(nombre) ?? undefined,
      ci: validarCI(ci) ?? undefined,
      telefono: validarTelefono(telefono) ?? undefined,
    };
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) return;

    try {
      await registrarSocio({
        nombre: nombre.trim(),
        ci: ci.trim(),
        telefono: telefono.trim() || undefined,
        usuario: usuario.trim().toLowerCase(),
        correo: correo.trim().toLowerCase(),
        clave,
      });
      setNombre(''); setCi(''); setTelefono(''); setUsuario(''); setCorreo(''); setClave('');
      setErrores({});
      setMensaje('Socio registrado correctamente.');
      await cargar();
    } catch (error) {
      setMensaje(error instanceof ApiError ? error.message : 'No se pudo registrar el socio.');
    }
  };

  const iniciarEdicion = (socio: SocioApi) => {
    setEditandoId(socio.id);
    setEditNombre(socio.nombre);
    setEditCi(socio.ci);
    setEditTelefono(socio.telefono ?? '');
    setEditPlan(socio.plan as PlanSocio);
    setErroresEdicion({});
    setMensaje('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setErroresEdicion({});
  };

  const guardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editandoId) return;

    const nuevosErrores: Partial<Record<CampoSocio, string>> = {
      nombre: validarNombre(editNombre) ?? undefined,
      ci: validarCI(editCi) ?? undefined,
      telefono: validarTelefono(editTelefono) ?? undefined,
    };
    setErroresEdicion(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) return;

    try {
      await actualizarSocio(editandoId, {
        nombre: editNombre.trim().replace(/\s+/g, ' '),
        ci: editCi.trim(),
        telefono: editTelefono.trim() || undefined,
        plan: editPlan,
      });
      setEditandoId(null);
      setErroresEdicion({});
      setMensaje('Socio actualizado correctamente.');
      await cargar();
    } catch (error) {
      setMensaje(error instanceof ApiError ? error.message : 'No se pudo actualizar el socio.');
    }
  };

  const toggleEstado = async (socio: SocioApi) => {
    try {
      const nuevo = socio.estado === 'Activo' ? 'Inactivo' : 'Activo';
      await actualizarSocio(socio.id, { estado: nuevo });
      await cargar();
    } catch (error) {
      setMensaje(error instanceof ApiError ? error.message : 'No se pudo cambiar el estado.');
    }
  };

  const handleEliminar = async (socio: SocioApi) => {
    if (!window.confirm(`¿Eliminar a ${socio.nombre}? Podrás restaurarlo desde "Ver eliminados".`)) return;
    try {
      await eliminarSocio(socio.id);
      if (editandoId === socio.id) cancelarEdicion();
      await cargar();
    } catch (error) {
      setMensaje(error instanceof ApiError ? error.message : 'No se pudo eliminar el socio.');
    }
  };

  const handleRestaurar = async (socio: SocioApi) => {
    try {
      await restaurarSocio(socio.id);
      await cargar();
    } catch (error) {
      setMensaje(error instanceof ApiError ? error.message : 'No se pudo restaurar el socio.');
    }
  };

  const activos = socios.filter((s) => !s.eliminado);
  const totalActivos = activos.filter((s) => s.estado === 'Activo').length;
  const totalInactivos = activos.filter((s) => s.estado === 'Inactivo').length;
  const datosEstado = [
    { name: 'Activos', value: totalActivos },
    { name: 'Inactivos', value: totalInactivos },
  ];

  const reporteSocios = {
    titulo: verEliminados ? 'Reporte de Socios Eliminados' : 'Reporte de Socios',
    subtitulo: `Socios listados: ${socios.length}`,
    columnas: ['Nombre', 'C.I.', 'Teléfono', 'Membresía', 'Estado'],
    filas: socios.map((s) => [s.nombre, s.ci, s.telefono ?? '', s.plan, s.estado]),
    resumen: [
      { etiqueta: 'Activos', valor: String(totalActivos) },
      { etiqueta: 'Inactivos', valor: String(totalInactivos) },
    ],
    graficosIds: ['grafico-socios'],
    nombreArchivo: verEliminados ? 'reporte_socios_eliminados' : 'reporte_socios',
  };

  const mensajeError = (campo: CampoSocio, lista: Partial<Record<CampoSocio, string>>) =>
    lista[campo] ? <span style={{ fontSize: '0.75rem', color: c.rojo, fontWeight: 600 }}>{lista[campo]}</span> : null;

  const estiloCampoError = (campo: CampoSocio, lista: Partial<Record<CampoSocio, string>>): React.CSSProperties =>
    lista[campo] ? { ...campoStyle, border: `1px solid ${c.rojo}` } : campoStyle;

  const socioEnEdicion = socios.find((s) => s.id === editandoId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {mensaje && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${c.rojo}`, backgroundColor: 'rgba(251, 113, 133, 0.1)', color: c.rojo, fontSize: '0.85rem', fontWeight: 600 }}>
          <AlertTriangle size={16} /> {mensaje}
        </div>
      )}

      {/* Formulario de edición (aparece solo al pulsar el lápiz) */}
      {editandoId && (
        <div style={{ ...cardStyle, border: `1px solid ${c.rosa}` }}>
          <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.blanco }}>
            <Pencil size={20} color={c.rosa} /> Editar socio{socioEnEdicion ? `: ${socioEnEdicion.nombre}` : ''}
          </h3>

          <form onSubmit={guardarEdicion} noValidate style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'start' }}>
            <label style={etiquetaStyle}>
              Nombre y apellido *
              <input type="text" value={editNombre} onChange={(e) => setEditNombre(e.target.value)} onBlur={() => setErroresEdicion({ ...erroresEdicion, nombre: validarCampo('nombre', editNombre) ?? undefined })} style={estiloCampoError('nombre', erroresEdicion)} />
              {mensajeError('nombre', erroresEdicion)}
            </label>

            <label style={etiquetaStyle}>
              C.I. *
              <input type="text" value={editCi} onChange={(e) => setEditCi(e.target.value)} onBlur={() => setErroresEdicion({ ...erroresEdicion, ci: validarCampo('ci', editCi) ?? undefined })} style={estiloCampoError('ci', erroresEdicion)} />
              {mensajeError('ci', erroresEdicion)}
            </label>

            <label style={etiquetaStyle}>
              Celular
              <input type="text" value={editTelefono} onChange={(e) => setEditTelefono(e.target.value)} onBlur={() => setErroresEdicion({ ...erroresEdicion, telefono: validarCampo('telefono', editTelefono) ?? undefined })} style={estiloCampoError('telefono', erroresEdicion)} />
              {mensajeError('telefono', erroresEdicion)}
            </label>

            <label style={etiquetaStyle}>
              Membresía
              <select value={editPlan} onChange={(e) => setEditPlan(e.target.value as PlanSocio)} style={campoStyle}>
                {PLANES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>

            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: c.rosa, color: c.blanco, border: 'none', borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)' }}>
                <Save size={16} /> Guardar cambios
              </button>
              <button type="button" onClick={cancelarEdicion} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'transparent', color: c.beige, border: `1px solid ${c.plomoBorde}`, borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 'bold', cursor: 'pointer' }}>
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Formulario de registro */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.blanco }}>
          <UserPlus size={20} color={c.rosa} /> Registrar Nuevo Socio
        </h3>

        <form onSubmit={handleAgregarSocio} noValidate style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'start' }}>
          <label style={etiquetaStyle}>
            Nombre y apellido *
            <input type="text" placeholder="Ej: Ana Quispe" value={nombre} onChange={(e) => setNombre(e.target.value)} onBlur={() => setErrores({ ...errores, nombre: validarCampo('nombre', nombre) ?? undefined })} style={estiloCampoError('nombre', errores)} />
            {mensajeError('nombre', errores)}
          </label>

          <label style={etiquetaStyle}>
            C.I. *
            <input type="text" placeholder="Ej: 8452190 LP" value={ci} onChange={(e) => setCi(e.target.value)} onBlur={() => setErrores({ ...errores, ci: validarCampo('ci', ci) ?? undefined })} style={estiloCampoError('ci', errores)} />
            {mensajeError('ci', errores)}
          </label>

          <label style={etiquetaStyle}>
            Celular
            <input type="text" placeholder="Ej: 71548920" value={telefono} onChange={(e) => setTelefono(e.target.value)} onBlur={() => setErrores({ ...errores, telefono: validarCampo('telefono', telefono) ?? undefined })} style={estiloCampoError('telefono', errores)} />
            {mensajeError('telefono', errores)}
          </label>

          <label style={etiquetaStyle}>
            Usuario de acceso *
            <input type="text" placeholder="Ej: ana_quispe" value={usuario} onChange={(e) => setUsuario(e.target.value)} style={campoStyle} />
          </label>

          <label style={etiquetaStyle}>
            Correo *
            <input type="email" placeholder="ana@correo.com" value={correo} onChange={(e) => setCorreo(e.target.value)} style={campoStyle} />
          </label>

          <label style={etiquetaStyle}>
            Contraseña *
            <input type="password" placeholder="Mínimo 8, con letras y números" value={clave} onChange={(e) => setClave(e.target.value)} style={campoStyle} />
          </label>

          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" style={{ backgroundColor: c.rosa, color: c.blanco, border: 'none', borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)' }}>
              + Guardar Socio
            </button>
          </div>
        </form>
      </div>

      {/* Gráfico */}
      <div id="grafico-socios" style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: c.blanco }}>Socios activos vs inactivos</h3>
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={datosEstado} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={4}>
                <Cell fill={c.verde} />
                <Cell fill={c.rojo} />
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: c.plomo, borderColor: c.rosa, color: c.blanco, borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Buscador, botones y tabla */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: c.blanco }}>
            {verEliminados ? `Socios eliminados (${socios.length})` : `Directorio de Socios (${socios.length})`}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: c.plomoCampo, border: `1px solid ${c.plomoBorde}`, borderRadius: '8px', padding: '0.4rem 0.75rem', width: '240px', maxWidth: '100%' }}>
              <Search size={16} color={c.rosa} />
              <input type="text" placeholder="Buscar por nombre o C.I..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{ background: 'transparent', border: 'none', color: c.beige, marginLeft: '0.5rem', width: '100%', outline: 'none', fontSize: '0.875rem' }} />
            </div>
            <button type="button" onClick={() => setVerEliminados(!verEliminados)} style={{ padding: '0.55rem 0.9rem', borderRadius: '8px', border: `1px solid ${c.plomoBorde}`, backgroundColor: 'transparent', color: c.beige, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
              {verEliminados ? 'Ver activos' : 'Ver eliminados'}
            </button>
            <BotonReportePDF opciones={reporteSocios} />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', color: c.beige }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${c.plomoBorde}`, color: c.beigeMuted }}>
                <th style={{ padding: '0.75rem' }}>Nombre</th>
                <th style={{ padding: '0.75rem' }}>C.I.</th>
                <th style={{ padding: '0.75rem' }}>Teléfono</th>
                <th style={{ padding: '0.75rem' }}>Membresía</th>
                <th style={{ padding: '0.75rem' }}>Estado</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {socios.map((socio) => (
                <tr key={socio.id} style={{ borderBottom: `1px solid ${c.plomoBorde}`, opacity: socio.eliminado ? 0.6 : 1 }}>
                  <td style={{ padding: '0.75rem', fontWeight: 'bold', color: c.blanco }}>{socio.nombre}</td>
                  <td style={{ padding: '0.75rem', color: c.beigeMuted }}>{socio.ci}</td>
                  <td style={{ padding: '0.75rem', color: c.beigeMuted }}>{socio.telefono ?? '—'}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ backgroundColor: 'rgba(236, 72, 153, 0.15)', color: c.rosaClaro, padding: '0.25rem 0.6rem', borderRadius: '6px', border: '1px solid rgba(236, 72, 153, 0.4)', fontSize: '0.8rem', fontWeight: 'bold' }}>
                      {socio.plan}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {socio.eliminado ? (
                      <span style={{ fontSize: '0.8rem', color: c.beigeMuted, fontStyle: 'italic' }}>Eliminado</span>
                    ) : (
                      <button onClick={() => toggleEstado(socio)} title="Clic para cambiar estado" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '999px', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', backgroundColor: socio.estado === 'Activo' ? 'rgba(74, 222, 128, 0.15)' : 'rgba(251, 113, 133, 0.15)', color: socio.estado === 'Activo' ? c.verde : c.rojo }}>
                        {socio.estado === 'Activo' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                        {socio.estado}
                      </button>
                    )}
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                    {socio.eliminado ? (
                      <button onClick={() => handleRestaurar(socio)} title="Restaurar socio" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'transparent', border: `1px solid ${c.verde}`, borderRadius: '8px', color: c.verde, cursor: 'pointer', padding: '0.3rem 0.6rem', fontWeight: 'bold', fontSize: '0.8rem' }}>
                        <RotateCcw size={14} /> Restaurar
                      </button>
                    ) : (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button onClick={() => iniciarEdicion(socio)} title="Editar socio" style={{ background: 'transparent', border: 'none', color: c.beige, cursor: 'pointer', padding: '0.25rem' }}>
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => handleEliminar(socio)} title="Eliminar socio" style={{ background: 'transparent', border: 'none', color: c.rojo, cursor: 'pointer', padding: '0.25rem' }}>
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {!cargando && socios.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '1.5rem', textAlign: 'center', color: c.beigeMuted }}>
                    {verEliminados ? 'No hay socios eliminados.' : 'No se encontraron socios.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}