import { useEffect, useState } from 'react';
import { History, LogIn, LogOut, Globe, Monitor, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BotonReportePDF } from "./BotonReportePDF";
import { listarAccesos, type RegistroAccesoApi } from '../api/log-accesos';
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

// Fecha y hora en formato local, a partir de la fecha ISO que envía el servidor
const fechaTexto = (iso: string) =>
  new Date(iso).toLocaleString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

// Clave de día local (AAAA-MM-DD) para agrupar en el gráfico
const diaClave = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function LogAccesosView() {
  const [registros, setRegistros] = useState<RegistroAccesoApi[]>([]);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [evento, setEvento] = useState<'Todos' | 'Ingreso' | 'Salida'>('Todos');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      setRegistros(
        await listarAccesos({
          desde: desde || undefined,
          hasta: hasta || undefined,
          evento: evento === 'Todos' ? undefined : evento,
        }),
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo cargar el log de accesos.');
    } finally {
      setCargando(false);
    }
  };

  // Vuelve a consultar al servidor cada vez que cambia un filtro
  useEffect(() => {
    const espera = setTimeout(cargar, 250);
    return () => clearTimeout(espera);
  }, [desde, hasta, evento]);

  const totalIngresos = registros.filter((r) => r.evento === 'Ingreso').length;
  const totalSalidas = registros.length - totalIngresos;

  // Agrupa por día para el gráfico
  const mapa = new Map<string, { dia: string; ingresos: number; salidas: number }>();
  registros.forEach((r) => {
    const clave = diaClave(r.fechaHora);
    if (!mapa.has(clave)) {
      const d = new Date(r.fechaHora);
      mapa.set(clave, {
        dia: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        ingresos: 0,
        salidas: 0,
      });
    }
    const item = mapa.get(clave)!;
    if (r.evento === 'Ingreso') item.ingresos++;
    else item.salidas++;
  });
  const datosGrafico = Array.from(mapa.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);

  const reporte = {
    titulo: 'Reporte de Log de Accesos',
    subtitulo: `Periodo: ${desde || 'inicio'} al ${hasta || 'hoy'} · Evento: ${evento}`,
    columnas: ['Fecha y hora', 'Usuario', 'Rol', 'Evento', 'IP', 'Navegador'],
    filas: registros.map((r) => [fechaTexto(r.fechaHora), r.usuario, r.rol, r.evento, r.ip, r.navegador]),
    resumen: [
      { etiqueta: 'Total de registros', valor: String(registros.length) },
      { etiqueta: 'Ingresos', valor: String(totalIngresos) },
      { etiqueta: 'Salidas', valor: String(totalSalidas) },
    ],
    graficosIds: ['grafico-accesos'],
    nombreArchivo: 'reporte_log_accesos',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${c.rojo}`, backgroundColor: 'rgba(251, 113, 133, 0.1)', color: c.rojo, fontSize: '0.85rem', fontWeight: 600 }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Filtros */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.blanco }}>
          <History size={20} color={c.rosa} /> Filtros
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <label style={etiquetaStyle}>
            Desde
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} style={campoStyle} />
          </label>
          <label style={etiquetaStyle}>
            Hasta
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} style={campoStyle} />
          </label>
          <label style={etiquetaStyle}>
            Evento
            <select value={evento} onChange={(e) => setEvento(e.target.value as 'Todos' | 'Ingreso' | 'Salida')} style={campoStyle}>
              <option value="Todos">Todos</option>
              <option value="Ingreso">Ingresos</option>
              <option value="Salida">Salidas</option>
            </select>
          </label>
          <button type="button" onClick={() => { setDesde(''); setHasta(''); setEvento('Todos'); }} style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: `1px solid ${c.plomoBorde}`, backgroundColor: 'transparent', color: c.beige, cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>
            Limpiar filtros
          </button>
        </div>
      </div>

      {/* Gráfico por día */}
      <div id="grafico-accesos" style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: c.blanco }}>Ingresos y salidas por día</h3>
        {datosGrafico.length === 0 ? (
          <p style={{ margin: 0, color: c.beigeMuted, fontStyle: 'italic' }}>
            {cargando ? 'Cargando...' : 'No hay registros para este filtro.'}
          </p>
        ) : (
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={datosGrafico}>
                <CartesianGrid strokeDasharray="3 3" stroke={c.plomoBorde} />
                <XAxis dataKey="dia" stroke={c.beigeMuted} />
                <YAxis stroke={c.beigeMuted} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: c.plomo, borderColor: c.rosa, color: c.blanco, borderRadius: '8px' }} />
                <Legend wrapperStyle={{ color: c.beige }} />
                <Bar dataKey="ingresos" name="Ingresos" fill={c.verde} radius={[6, 6, 0, 0]} />
                <Bar dataKey="salidas" name="Salidas" fill={c.rosa} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Tabla */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: c.blanco }}>Registros de acceso ({registros.length})</h3>
          <BotonReportePDF opciones={reporte} />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', color: c.beige }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${c.plomoBorde}`, color: c.beigeMuted }}>
                <th style={{ padding: '0.75rem' }}>Fecha y hora</th>
                <th style={{ padding: '0.75rem' }}>Usuario</th>
                <th style={{ padding: '0.75rem' }}>Rol</th>
                <th style={{ padding: '0.75rem' }}>Evento</th>
                <th style={{ padding: '0.75rem' }}>IP</th>
                <th style={{ padding: '0.75rem' }}>Navegador</th>
              </tr>
            </thead>
            <tbody>
              {registros.map((r) => (
                <tr key={r.id} style={{ borderBottom: `1px solid ${c.plomoBorde}` }}>
                  <td style={{ padding: '0.75rem', color: c.beigeMuted }}>{fechaTexto(r.fechaHora)}</td>
                  <td style={{ padding: '0.75rem', fontWeight: 'bold', color: c.blanco }}>{r.usuario}</td>
                  <td style={{ padding: '0.75rem' }}>{r.rol}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 'bold', fontSize: '0.8rem', color: r.evento === 'Ingreso' ? c.verde : c.rosaClaro }}>
                      {r.evento === 'Ingreso' ? <LogIn size={14} /> : <LogOut size={14} />}
                      {r.evento}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Globe size={14} color={c.rosa} /> {r.ip}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Monitor size={14} color={c.rosa} /> {r.navegador}
                    </span>
                  </td>
                </tr>
              ))}
              {!cargando && registros.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '1.5rem', textAlign: 'center', color: c.beigeMuted }}>
                    No hay registros para este filtro.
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