import React, { useEffect, useState } from 'react';
import { Plus, Trash2, RotateCcw, Pencil, Save, X, AlertTriangle } from 'lucide-react';
import {
  listarPromociones,
  crearPromocion,
  actualizarPromocion,
  eliminarPromocion,
  restaurarPromocion,
  type PromocionApi,
  type DatosPromocion,
} from '../api/promociones';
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
  amarillo: '#fbbf24',
};

const TIPOS = ['Descuento por porcentaje', '2x1', 'Descuento fijo', 'Beneficio extra'];
const PLANES = ['Todos los planes', 'Mensual', 'Trimestral', 'Anual VIP'];
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const formularioVacio = {
  titulo: '',
  descripcion: '',
  tipo: TIPOS[0],
  plan: PLANES[0],
  inicio: '',
  fin: '',
  repetirAnual: false,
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

const colorEstado: Record<PromocionApi['estado'], string> = {
  Vigente: c.verde,
  Programada: c.rosaClaro,
  Vencida: c.beigeMuted,
};

// Validación de fechas en el formulario (el servidor vuelve a validar)
const validarFormulario = (f: typeof formularioVacio): string | null => {
  if (f.titulo.trim().length < 3) return 'El título debe tener al menos 3 caracteres.';
  if (!f.inicio || !f.fin) return 'Indica la fecha de inicio y la fecha final.';
  if (f.fin < f.inicio) return 'La fecha final no puede ser anterior a la fecha de inicio.';
  return null;
};

export default function PromocionesView() {
  const [promos, setPromos] = useState<PromocionApi[]>([]);
  const [form, setForm] = useState(formularioVacio);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [verEliminadas, setVerEliminadas] = useState(false);
  const [filtroMes, setFiltroMes] = useState<number | 'todos'>('todos');
  const [buscar, setBuscar] = useState('');

  const cargar = async () => {
    try {
      setPromos(await listarPromociones(verEliminadas, buscar.trim() || undefined));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudieron cargar las promociones.');
    }
  };

  useEffect(() => {
    const espera = setTimeout(cargar, 250);
    return () => clearTimeout(espera);
  }, [verEliminadas, buscar]);

  const actualizarCampo = <K extends keyof typeof formularioVacio>(campo: K, valor: (typeof formularioVacio)[K]) => {
    setForm({ ...form, [campo]: valor });
    setError('');
  };

  const limpiar = () => {
    setEditandoId(null);
    setForm(formularioVacio);
    setError('');
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje('');
    const mensajeValidacion = validarFormulario(form);
    if (mensajeValidacion) {
      setError(mensajeValidacion);
      return;
    }

    const datos: DatosPromocion = {
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim() || undefined,
      tipo: form.tipo,
      plan: form.plan,
      inicio: form.inicio,
      fin: form.fin,
      repetirAnual: form.repetirAnual,
    };

    try {
      if (editandoId) {
        await actualizarPromocion(editandoId, datos);
        setMensaje('Promoción actualizada.');
      } else {
        await crearPromocion(datos);
        setMensaje('Promoción creada.');
      }
      limpiar();
      await cargar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo guardar la promoción.');
    }
  };

  const editar = (p: PromocionApi) => {
    setEditandoId(p.id);
    setForm({
      titulo: p.titulo,
      descripcion: p.descripcion ?? '',
      tipo: p.tipo,
      plan: p.plan,
      inicio: p.inicio,
      fin: p.fin,
      repetirAnual: p.repetirAnual,
    });
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEliminar = async (p: PromocionApi) => {
    if (!window.confirm(`¿Eliminar la promoción "${p.titulo}"? Podrás restaurarla desde "Ver eliminadas".`)) return;
    try {
      await eliminarPromocion(p.id);
      if (editandoId === p.id) limpiar();
      await cargar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo eliminar la promoción.');
    }
  };

  const handleRestaurar = async (p: PromocionApi) => {
    try {
      await restaurarPromocion(p.id);
      await cargar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo restaurar la promoción.');
    }
  };

  const visibles = promos.filter((p) => filtroMes === 'todos' || p.mes - 1 === filtroMes);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {mensaje && (
        <div style={{ padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${c.verde}`, backgroundColor: 'rgba(74, 222, 128, 0.1)', color: c.verde, fontSize: '0.85rem', fontWeight: 600 }}>
          {mensaje}
        </div>
      )}

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${c.rojo}`, backgroundColor: 'rgba(251, 113, 133, 0.1)', color: c.rojo, fontSize: '0.85rem', fontWeight: 600 }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Crear o editar */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.blanco }}>
          <Plus size={20} color={c.rosa} /> {editandoId ? 'Editar promoción' : 'Crear nueva promoción'}
        </h3>

        <form onSubmit={guardar} noValidate style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <label style={etiquetaStyle}>
            Título *
            <input type="text" placeholder="Ej: 2x1 en el Plan Trimestral" value={form.titulo} onChange={(e) => actualizarCampo('titulo', e.target.value)} style={campoStyle} />
          </label>

          <label style={etiquetaStyle}>
            Tipo
            <select value={form.tipo} onChange={(e) => actualizarCampo('tipo', e.target.value)} style={campoStyle}>
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>

          <label style={etiquetaStyle}>
            Plan que aplica
            <select value={form.plan} onChange={(e) => actualizarCampo('plan', e.target.value)} style={campoStyle}>
              {PLANES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>

          <label style={etiquetaStyle}>
            Fecha de inicio *
            <input type="date" value={form.inicio} onChange={(e) => actualizarCampo('inicio', e.target.value)} style={campoStyle} />
          </label>

          <label style={etiquetaStyle}>
            Fecha final *
            <input type="date" value={form.fin} onChange={(e) => actualizarCampo('fin', e.target.value)} style={campoStyle} />
          </label>

          <label style={{ ...etiquetaStyle, gridColumn: 'span 2' }}>
            Descripción
            <input type="text" placeholder="Detalle que verá el socio" value={form.descripcion} onChange={(e) => actualizarCampo('descripcion', e.target.value)} style={campoStyle} />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: c.beige, alignSelf: 'end', paddingBottom: '0.5rem' }}>
            <input type="checkbox" checked={form.repetirAnual} onChange={(e) => actualizarCampo('repetirAnual', e.target.checked)} />
            Se repite cada año
          </label>

          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: c.rosa, color: c.blanco, border: 'none', borderRadius: '8px', padding: '0.6rem 1.1rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)' }}>
              {editandoId ? <><Save size={16} /> Guardar cambios</> : <><Plus size={16} /> Crear promoción</>}
            </button>
            {editandoId && (
              <button type="button" onClick={limpiar} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'transparent', color: c.beige, border: `1px solid ${c.plomoBorde}`, borderRadius: '8px', padding: '0.6rem 1.1rem', fontWeight: 'bold', cursor: 'pointer' }}>
                <X size={16} /> Cancelar edición
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Lista */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: c.blanco }}>
            {verEliminadas ? `Promociones eliminadas (${promos.length})` : `Promociones activas (${promos.length})`}
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input type="text" placeholder="Buscar por título o plan..." value={buscar} onChange={(e) => setBuscar(e.target.value)} style={{ ...campoStyle, width: '220px', padding: '0.5rem 0.7rem', fontSize: '0.85rem' }} />
            <select value={filtroMes} onChange={(e) => setFiltroMes(e.target.value === 'todos' ? 'todos' : Number(e.target.value))} style={{ ...campoStyle, width: 'auto', padding: '0.5rem 0.7rem', fontSize: '0.85rem' }}>
              <option value="todos">Todos los meses</option>
              {MESES.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
            <button type="button" onClick={() => setVerEliminadas(!verEliminadas)} style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: `1px solid ${c.plomoBorde}`, backgroundColor: 'transparent', color: c.beige, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
              {verEliminadas ? 'Ver activas' : 'Ver eliminadas'}
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', color: c.beige }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${c.plomoBorde}`, color: c.beigeMuted }}>
                <th style={{ padding: '0.75rem' }}>Promoción</th>
                <th style={{ padding: '0.75rem' }}>Plan</th>
                <th style={{ padding: '0.75rem' }}>Mes</th>
                <th style={{ padding: '0.75rem' }}>Vigencia</th>
                <th style={{ padding: '0.75rem' }}>Estado</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.id} style={{ borderBottom: `1px solid ${c.plomoBorde}`, opacity: p.eliminada ? 0.6 : 1 }}>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ fontWeight: 'bold', color: c.blanco }}>{p.titulo}</div>
                    <div style={{ fontSize: '0.8rem', color: c.beigeMuted }}>{p.tipo}</div>
                  </td>
                  <td style={{ padding: '0.75rem' }}>{p.plan}</td>
                  <td style={{ padding: '0.75rem' }}>{MESES[p.mes - 1]}</td>
                  <td style={{ padding: '0.75rem', color: c.beigeMuted, fontSize: '0.85rem' }}>
                    {p.inicio} al {p.fin}{p.repetirAnual ? ' (cada año)' : ''}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {p.eliminada ? (
                      <span style={{ fontSize: '0.8rem', color: c.beigeMuted, fontStyle: 'italic' }}>Eliminada</span>
                    ) : (
                      <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: colorEstado[p.estado] }}>{p.estado}</span>
                    )}
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {p.eliminada ? (
                      <button type="button" onClick={() => handleRestaurar(p)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'transparent', border: `1px solid ${c.verde}`, borderRadius: '8px', color: c.verde, cursor: 'pointer', padding: '0.3rem 0.6rem', fontWeight: 'bold', fontSize: '0.8rem' }}>
                        <RotateCcw size={14} /> Restaurar
                      </button>
                    ) : (
                      <>
                        <button type="button" onClick={() => editar(p)} title="Editar" style={{ background: 'transparent', border: 'none', color: c.beige, cursor: 'pointer', padding: '0.25rem', marginRight: '0.25rem' }}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" onClick={() => handleEliminar(p)} title="Eliminar" style={{ background: 'transparent', border: 'none', color: c.rojo, cursor: 'pointer', padding: '0.25rem' }}>
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '1.5rem', textAlign: 'center', color: c.beigeMuted }}>
                    {verEliminadas ? 'No hay promociones eliminadas.' : 'No hay promociones para este filtro.'}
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