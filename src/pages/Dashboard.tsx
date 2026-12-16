import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dumbbell,
  Users,
  CreditCard,
  Activity,
  LogOut,
  TrendingUp,
  Calendar,
  Gift,
  History
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import SociosView from '../components/SociosView';
import MembresiasView from '../components/MembresiasView';
import RutinasView from '../components/RutinasView';
import PromocionesView from '../components/PromocionesView';
import LogAccesosView from '../components/LogAccesosView';
import { BotonReportePDF } from '../components/BotonReportePDF';
import { cerrarSesionEnServidor } from '../api/auth';
import { cerrarSesion } from '../utils/sesion';
import '../styles/layout.css';

const c = {
  negro: '#141414',
  plomo: '#2a2a2f',
  plomoBorde: '#4a4a4f',
  beige: '#f5efe6',
  beigeMuted: '#cfc6b8',
  blanco: '#ffffff',
  rosa: '#ec4899',
  rosaClaro: '#f9a8d4',
  verde: '#4ade80',
  rojo: '#fb7185',
};

const asistenciaSemanal = [
  { dia: 'Lun', socios: 85 },
  { dia: 'Mar', socios: 92 },
  { dia: 'Mié', socios: 78 },
  { dia: 'Jue', socios: 95 },
  { dia: 'Vie', socios: 110 },
  { dia: 'Sáb', socios: 65 },
];

const distribucionMembresias = [
  { name: 'Mensual', value: 120 },
  { name: 'Trimestral', value: 65 },
  { name: 'Anual VIP', value: 40 },
];

const COLORS = [c.rosa, c.beige, '#a855f7'];

const tooltipStyle = {
  backgroundColor: c.plomo,
  borderColor: c.rosa,
  color: c.blanco,
  borderRadius: '8px',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: c.plomo,
  padding: '1.25rem',
  borderRadius: '12px',
  border: `1px solid ${c.plomoBorde}`,
};

const reporteGeneral = {
  titulo: 'Reporte General del Gimnasio',
  subtitulo: 'Indicadores principales y gráficos del panel',
  columnas: ['Indicador', 'Valor'],
  filas: [
    ['Socios activos', '120'],
    ['Ingresos del mes', 'Bs. 4,500'],
    ['Asistencia hoy', '29'],
  ],
  resumen: [{ etiqueta: 'Pagos al día', valor: '94%' }],
  graficosIds: ['grafico-asistencia', 'grafico-membresias'],
  nombreArchivo: 'reporte_general',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('inicio');

  // Avisa al servidor (queda en el log de accesos) y después borra la sesión local
  const handleLogout = async () => {
    try {
      await cerrarSesionEnServidor();
    } catch {
      // Si el servidor no responde, igual se cierra la sesión local
    }
    cerrarSesion();
    navigate('/');
  };

  const titulosPorPestana: Record<string, { titulo: string; subtitulo: string }> = {
    inicio: { titulo: 'Panel de Control', subtitulo: 'Resumen general y estadísticas de PowerFit Gym' },
    socios: { titulo: 'Gestión de Socios', subtitulo: 'Registro, búsqueda y control de estado de clientes' },
    membresias: { titulo: 'Membresías y Pagos', subtitulo: 'Planes activos y registro de cobros mensuales' },
    rutinas: { titulo: 'Clases y Rutinas', subtitulo: 'Horarios grupales, instructores y control de cupos' },
    promociones: { titulo: 'Promociones', subtitulo: 'Crea, edita y programa las promociones del mes o del año' },
    accesos: { titulo: 'Log de Accesos', subtitulo: 'Ingresos y salidas de administradores y socios' },
  };

  const botonMenu = (tab: string, texto: string, icono: React.ReactNode) => {
    const activo = activeTab === tab;
    return (
      <button
        className="menu-btn"
        onClick={() => setActiveTab(tab)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          backgroundColor: activo ? c.rosa : 'transparent',
          color: activo ? c.blanco : c.beigeMuted,
          fontWeight: activo ? 'bold' : 'normal',
          boxShadow: activo ? '0 4px 12px rgba(236, 72, 153, 0.35)' : 'none',
        }}
      >
        {icono} {texto}
      </button>
    );
  };

  return (
    <div className="app-shell" style={{ backgroundColor: c.negro, color: c.beige }}>

      {/* Barra lateral (en celular se convierte en barra superior) */}
      <aside className="sidebar" style={{ backgroundColor: c.plomo, borderRight: `1px solid ${c.plomoBorde}` }}>
        <div>
          <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem' }}>
            <div style={{ backgroundColor: 'rgba(236, 72, 153, 0.15)', padding: '0.5rem', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Dumbbell size={26} color={c.rosa} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', letterSpacing: '0.5px' }}>
                <span style={{ color: c.blanco }}>Power</span>
                <span style={{ color: c.rosa }}>Fit</span>
              </h2>
              <span style={{ fontSize: '0.75rem', color: c.beigeMuted }}>Panel Admin</span>
            </div>
          </div>

          <nav className="menu-nav">
            {botonMenu('inicio', 'Resumen y Gráficos', <TrendingUp size={18} />)}
            {botonMenu('socios', 'Socios / Clientes', <Users size={18} />)}
            {botonMenu('membresias', 'Membresías y Pagos', <CreditCard size={18} />)}
            {botonMenu('rutinas', 'Clases y Rutinas', <Activity size={18} />)}
            {botonMenu('promociones', 'Promociones', <Gift size={18} />)}
            {botonMenu('accesos', 'Log de Accesos', <History size={18} />)}
          </nav>
        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '8px', border: `1px solid ${c.rojo}`, backgroundColor: 'rgba(244, 63, 94, 0.1)', color: c.rojo, cursor: 'pointer', fontWeight: 'bold' }}
        >
          <LogOut size={18} /> Cerrar Sesión
        </button>
      </aside>

      {/* Contenido principal */}
      <main className="main-content">
        <header className="page-header">
          <div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', color: c.blanco }}>{titulosPorPestana[activeTab].titulo}</h1>
            <p style={{ margin: '0.25rem 0 0', color: c.beigeMuted, fontSize: '0.9rem' }}>{titulosPorPestana[activeTab].subtitulo}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: c.plomo, padding: '0.5rem 1rem', borderRadius: '8px', border: `1px solid ${c.plomoBorde}`, fontSize: '0.85rem', color: c.beige }}>
            <Calendar size={16} color={c.rosa} />
            <span>Gestión 2026</span>
          </div>
        </header>

        {activeTab === 'inicio' && (
          <>
            <div className="toolbar-reporte">
              <BotonReportePDF opciones={reporteGeneral} />
            </div>

            {/* Tarjetas de estadísticas rápidas (KPIs) */}
            <div className="kpi-grid">
              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: c.beigeMuted, fontSize: '0.875rem' }}>
                  <span>Socios Activos</span>
                  <Users size={20} color={c.rosa} />
                </div>
                <h3 style={{ margin: '0.75rem 0 0.25rem', fontSize: '1.75rem', color: c.blanco }}>120</h3>
                <span style={{ fontSize: '0.75rem', color: c.rosaClaro }}>+12% respecto al mes pasado</span>
              </div>

              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: c.beigeMuted, fontSize: '0.875rem' }}>
                  <span>Ingresos del Mes</span>
                  <CreditCard size={20} color={c.rosa} />
                </div>
                <h3 style={{ margin: '0.75rem 0 0.25rem', fontSize: '1.75rem', color: c.blanco }}>Bs. 4,500</h3>
                <span style={{ fontSize: '0.75rem', color: c.verde }}>94% de pagos al día</span>
              </div>

              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: c.beigeMuted, fontSize: '0.875rem' }}>
                  <span>Asistencia Hoy</span>
                  <Activity size={20} color={c.rosa} />
                </div>
                <h3 style={{ margin: '0.75rem 0 0.25rem', fontSize: '1.75rem', color: c.blanco }}>29</h3>
                <span style={{ fontSize: '0.75rem', color: c.beigeMuted }}>Hora pico: 18:00 - 20:00</span>
              </div>
            </div>

            {/* Gráficos estadísticos */}
            <div className="chart-grid">
              <div id="grafico-asistencia" style={cardStyle}>
                <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: c.blanco }}>Asistencia Semanal de Socios</h3>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <BarChart data={asistenciaSemanal}>
                      <CartesianGrid strokeDasharray="3 3" stroke={c.plomoBorde} />
                      <XAxis dataKey="dia" stroke={c.beigeMuted} />
                      <YAxis stroke={c.beigeMuted} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="socios" fill={c.rosa} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div id="grafico-membresias" style={cardStyle}>
                <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: c.blanco }}>Distribución de Membresías</h3>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={distribucionMembresias}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {distribucionMembresias.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ color: c.beige }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'socios' && <SociosView />}
        {activeTab === 'membresias' && <MembresiasView />}
        {activeTab === 'rutinas' && <RutinasView />}
        {activeTab === 'promociones' && <PromocionesView />}
        {activeTab === 'accesos' && <LogAccesosView />}
      </main>
    </div>
  );
}