import React, { useEffect, useState } from 'react';
import { CreditCard, PlusCircle, Receipt, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BotonReportePDF } from "./BotonReportePDF";
import { listarPagos, registrarPago, type PagoApi } from '../api/pagos';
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
  rojo: '#fb7185',
  verde: '#4ade80',
};

// Precios de referencia de los planes (el monto real lo calcula el servidor)
const PLANES = ['Mensual', 'Trimestral', 'Anual VIP'];
const METODOS = ['Efectivo', 'Transferencia QR', 'Tarjeta Débito/Crédito'];

const cardStyle: React.CSSProperties = {
  backgroundColor: c.plomo,
  padding: '1.25rem',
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

export default function MembresiasView() {
  const [pagos, setPagos] = useState<PagoApi[]>([]);
  const [socios, setSocios] = useState<SocioApi[]>([]);
  const [socioTexto, setSocioTexto] = useState('');
  const [plan, setPlan] = useState('Mensual');
  const [metodo, setMetodo] = useState('Efectivo');
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const informar = (error: unknown, respaldo: string) =>
    setMensaje({ tipo: 'error', texto: error instanceof ApiError ? error.message : respaldo });

  const cargar = async () => {
    try {
      const [pagosRes, sociosRes] = await Promise.all([listarPagos(false), listarSocios(false)]);
      setPagos(pagosRes);
      setSocios(sociosRes.filter((s) => s.estado === 'Activo'));
    } catch (error) {
      informar(error, 'No se pudieron cargar los pagos.');
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleRegistrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);

    // Se busca el socio por nombre entre los activos
    const socio = socios.find((s) => s.nombre.toLowerCase() === socioTexto.trim().toLowerCase());
    if (!socio) {
      setMensaje({ tipo: 'error', texto: 'Ese socio no existe o no está activo. Escribe su nombre tal como aparece en la lista.' });
      return;
    }

    setCargando(true);
    try {
      await registrarPago({ socioId: socio.id, plan, metodo });
      setSocioTexto('');
      setMensaje({ tipo: 'ok', texto: `Pago de ${socio.nombre} registrado.` });
      await cargar();
    } catch (error) {
      informar(error, 'No se pudo registrar el pago.');
    } finally {
      setCargando(false);
    }
  };

  const totalRecaudado = pagos.reduce((acc, p) => acc + p.monto, 0);
  const ingresosPorPlan = PLANES.map((p) => ({
    plan: p,
    total: pagos.filter((x) => x.plan === p).reduce((acc, x) => acc + x.monto, 0),
  }));

  const reporteIngresos = {
    titulo: 'Reporte de Ingresos',
    subtitulo: 'Pagos registrados en el sistema',
    columnas: ['Socio', 'Plan', 'Método', 'Fecha', 'Monto (Bs.)'],
    filas: pagos.map((p) => [p.socio?.nombre ?? '—', p.plan, p.metodo, p.fecha, p.monto]),
    resumen: [
      { etiqueta: 'Total recaudado', valor: `Bs. ${totalRecaudado}` },
      { etiqueta: 'Pagos registrados', valor: String(pagos.length) },
    ],
    graficosIds: ['grafico-ingresos'],
    nombreArchivo: 'reporte_ingresos',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {mensaje && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem', borderRadius: '8px', border: `1px solid ${mensaje.tipo === 'ok' ? c.verde : c.rojo}`, backgroundColor: mensaje.tipo === 'ok' ? 'rgba(74, 222, 128, 0.1)' : 'rgba(251, 113, 133, 0.1)', color: mensaje.tipo === 'ok' ? c.verde : c.rojo, fontSize: '0.85rem', fontWeight: 600 }}>
          <AlertTriangle size={16} /> {mensaje.texto}
        </div>
      )}

      {/* Tarjetas de planes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div style={cardStyle}>
          <span style={{ color: c.beige, fontSize: '0.8rem', fontWeight: 'bold' }}>PLAN BÁSICO</span>
          <h3 style={{ margin: '0.4rem 0', fontSize: '1.5rem', color: c.blanco }}>
            Bs. 200 <span style={{ fontSize: '0.85rem', color: c.beigeMuted }}>/ mes</span>
          </h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: c.beigeMuted }}>Acceso ilimitado a sala de pesas y cardio.</p>
        </div>

        <div style={{ ...cardStyle, border: `1px solid ${c.rosaClaro}` }}>
          <span style={{ color: c.rosaClaro, fontSize: '0.8rem', fontWeight: 'bold' }}>PLAN TRIMESTRAL</span>
          <h3 style={{ margin: '0.4rem 0', fontSize: '1.5rem', color: c.blanco }}>
            Bs. 520 <span style={{ fontSize: '0.85rem', color: c.beigeMuted }}>/ 3 meses</span>
          </h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: c.beigeMuted }}>Incluye evaluación física inicial y clases grupales.</p>
        </div>

        <div style={{ ...cardStyle, border: `1px solid ${c.rosa}`, boxShadow: '0 4px 15px rgba(236, 72, 153, 0.2)' }}>
          <span style={{ color: c.rosa, fontSize: '0.8rem', fontWeight: 'bold' }}>PLAN ANUAL VIP</span>
          <h3 style={{ margin: '0.4rem 0', fontSize: '1.5rem', color: c.blanco }}>
            Bs. 1,800 <span style={{ fontSize: '0.85rem', color: c.beigeMuted }}>/ año</span>
          </h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: c.beigeMuted }}>Acceso total, entrenador guía y casillero personal.</p>
        </div>
      </div>

      {/* Formulario de registro de pago */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.blanco }}>
          <PlusCircle size={20} color={c.rosa} /> Registrar Nuevo Pago
        </h3>

        <form onSubmit={handleRegistrar} noValidate style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <label style={etiquetaStyle}>
            Nombre del socio *
            <input type="text" list="socios-activos" placeholder="Escribe o elige un socio" value={socioTexto} onChange={(e) => setSocioTexto(e.target.value)} style={campoStyle} />
            <datalist id="socios-activos">
              {socios.map((s) => (
                <option key={s.id} value={s.nombre} />
              ))}
            </datalist>
          </label>

          <label style={etiquetaStyle}>
            Plan
            <select value={plan} onChange={(e) => setPlan(e.target.value)} style={campoStyle}>
              {PLANES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>

          <label style={etiquetaStyle}>
            Método de pago
            <select value={metodo} onChange={(e) => setMetodo(e.target.value)} style={campoStyle}>
              {METODOS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>

          <button type="submit" disabled={cargando} style={{ backgroundColor: c.rosa, color: c.blanco, border: 'none', borderRadius: '8px', padding: '0.6rem 1rem', fontWeight: 'bold', cursor: cargando ? 'wait' : 'pointer', boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)' }}>
            {cargando ? 'Registrando...' : 'Registrar Cobro'}
          </button>
        </form>
      </div>

      {/* Gráfico de ingresos */}
      <div id="grafico-ingresos" style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: c.blanco }}>Ingresos por plan (Bs.)</h3>
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer>
            <BarChart data={ingresosPorPlan}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.plomoBorde} />
              <XAxis dataKey="plan" stroke={c.beigeMuted} />
              <YAxis stroke={c.beigeMuted} />
              <Tooltip contentStyle={{ backgroundColor: c.plomo, borderColor: c.rosa, color: c.blanco, borderRadius: '8px' }} />
              <Bar dataKey="total" fill={c.rosa} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Historial */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', color: c.blanco }}>
            <Receipt size={20} color={c.rosa} /> Historial de Pagos (Bs. {totalRecaudado})
          </h3>
          <BotonReportePDF opciones={reporteIngresos} />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', color: c.beige }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${c.plomoBorde}`, color: c.beigeMuted }}>
                <th style={{ padding: '0.75rem' }}>Socio</th>
                <th style={{ padding: '0.75rem' }}>Plan</th>
                <th style={{ padding: '0.75rem' }}>Método</th>
                <th style={{ padding: '0.75rem' }}>Fecha</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Monto</th>
              </tr>
            </thead>
            <tbody>
              {pagos.map((p) => (
                <tr key={p.id} style={{ borderBottom: `1px solid ${c.plomoBorde}` }}>
                  <td style={{ padding: '0.75rem', fontWeight: 'bold', color: c.blanco }}>{p.socio?.nombre ?? '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{p.plan}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <CreditCard size={14} color={c.rosa} /> {p.metodo}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', color: c.beigeMuted }}>{p.fecha}</td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 'bold', color: c.rosaClaro }}>Bs. {p.monto}</td>
                </tr>
              ))}
              {pagos.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center', color: c.beigeMuted }}>
                    Todavía no hay pagos registrados.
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