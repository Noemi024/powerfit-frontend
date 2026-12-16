import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dumbbell, Check, MapPin, Phone, LogIn, UserPlus } from 'lucide-react';
import imgGym1 from '../assets/G1.jpg';
import imgGym2 from '../assets/G3.jpg';
import imgGym3 from '../assets/G2.jpg';
import imgGym4 from '../assets/G4.jpg';
import imgGym5 from '../assets/G5.jpg';
import imgGym6 from '../assets/G6.jpg';
import '../styles/home.css';

const imagenesHero = [imgGym1, imgGym2, imgGym3, imgGym4];

// [CAMBIO PROMO 2X1] Arreglo con las 2 imágenes para el carrusel dentro de la tarjeta DICIEMBRE 2x1
const imagenesPromo = [imgGym5, imgGym6];

// Datos de ejemplo: reemplázalos con tus datos reales
const planes = [
  { nombre: 'Mensual', precio: 'Bs. 200', periodo: '/ mes', beneficios: ['Acceso al gimnasio', 'Clases grupales', 'Evaluación inicial'], destacado: false },
  { nombre: 'Trimestral', precio: 'Bs. 500', periodo: '/ 3 meses', beneficios: ['Todo lo del Mensual', 'Plan de entrenamiento', 'Ahorro frente al mensual'], destacado: true },
  { nombre: 'Anual VIP', precio: 'Bs. 1100', periodo: '/ año', beneficios: ['Todo lo del Trimestral', 'Entrenador personal', 'Prioridad en clases'], destacado: false },
];

const promocionDelMes = {
  mes: 'Diciembre',
  titulo: '2x1 en el Plan Trimestral',
  descripcion: 'Válido durante todo el mes. Inscríbete y lleva a un amigo sin costo adicional.',
};

const horarios = [
  { clase: 'Spinning', dia: 'Lunes a viernes', hora: '7:00 am' },
  { clase: 'HIIT', dia: 'Martes y jueves', hora: '6:00 pm' },
  { clase: 'CrossFit', dia: 'Lunes, miércoles y viernes', hora: '8:00 am' },
  { clase: 'Yoga', dia: 'Sábados', hora: '9:00 am' },
];

const entrenadores = [
  { nombre: 'Eduardo', especialidad: 'Fuerza', foto: '/entrenadores/eduEntrenador.jpg' },
  { nombre: 'Fernando', especialidad: 'CrossFit', foto: '/entrenadores/entrenador.jpg' },
  { nombre: 'Yhoss', especialidad: 'Yoga', foto: '/entrenadores/yhoss.jpg' },
];

export default function Home() {
  const [indiceImagen, setIndiceImagen] = useState(0);
  // [CAMBIO PROMO 2X1] Estado para alternar entre las 2 imágenes dentro de la tarjeta DICIEMBRE 2x1
  const [indicePromo, setIndicePromo] = useState(0);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndiceImagen((actual) => (actual + 1) % imagenesHero.length);
    }, 4000);

    return () => clearInterval(intervalo);
  }, []);

  // [CAMBIO PROMO 2X1] Temporizador automático cada 4 segundos para el carrusel de la tarjeta DICIEMBRE 2x1
  useEffect(() => {
    const intervaloPromo = setInterval(() => {
      setIndicePromo((actual) => (actual + 1) % imagenesPromo.length);
    }, 4000);

    return () => clearInterval(intervaloPromo);
  }, []);

  return (
    <div className="home">
      <header className="home-header">
        <div className="home-logo">
          <Dumbbell size={22} style={{ verticalAlign: 'middle', color: '#ec4899', marginRight: 6 }} />
          Power<span>Fit</span>
        </div>
        <nav className="home-nav">
          <a href="#planes">Planes</a>
          <a href="#promociones">Promociones</a>
          <a href="#horarios">Horarios</a>
          <a href="#entrenadores">Entrenadores</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <div className="home-actions">
          <Link to="/login" className="btn btn-outline">Iniciar sesión</Link>
          <Link to="/register" className="btn btn-rosa">Registrar socio</Link>
        </div>
      </header>

      <section
        className="hero"
        style={{
          position: 'relative',
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.65)), url(${imagenesHero[indiceImagen]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transition: 'background-image 0.7s ease-in-out',
        }}
      >
        <h1>Supera tus <span>límites</span> cada día</h1>
        <p>Entrenamiento de fuerza, clases grupales y acompañamiento para que alcances tus metas.</p>
        <div className="hero-botones">
          <Link to="/register" className="btn btn-rosa">Registrar socio</Link>
          <a href="#planes" className="btn btn-outline">Ver planes</a>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginTop: '1.5rem',
            justifyContent: 'center',
          }}
        >
          {imagenesHero.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndiceImagen(i)}
              aria-label={`Cambiar a imagen ${i + 1}`}
              style={{
                width: indiceImagen === i ? '24px' : '10px',
                height: '10px',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: indiceImagen === i ? '#ec4899' : 'rgba(255, 255, 255, 0.5)',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>
      </section>

      {/* Acceso: una sola entrada para socios y administradores */}
      <section id="acceso" className="section">
        <div className="section-titulo">
          <h2>Acceso al sistema</h2>
          <p>Ingresa con tu usuario o crea tu cuenta de socio</p>
        </div>
        <div className="acceso-grid">
          <div className="acceso-card">
            <LogIn size={40} color="#ec4899" />
            <h3>Ya tengo cuenta</h3>
            <p>Socios y administradores ingresan con su usuario y contraseña.</p>
            <Link to="/login" className="btn btn-rosa btn-bloque">Iniciar sesión</Link>
          </div>

          <div className="acceso-card">
            <UserPlus size={40} color="#ec4899" />
            <h3>Soy nuevo</h3>
            <p>Regístrate como socio, elige tu plan e inscríbete en clases.</p>
            <Link to="/register" className="btn btn-outline btn-bloque">Registrar socio</Link>
          </div>
        </div>
      </section>

      <section id="planes" className="section">
        <div className="section-titulo">
          <h2>Elige tu plan</h2>
          <p>Membresías flexibles para cada objetivo</p>
        </div>
        <div className="grid-planes">
          {planes.map((p) => (
            <div key={p.nombre} className={`plan ${p.destacado ? 'plan-destacado' : ''}`}>
              <h3>{p.nombre}</h3>
              <div className="precio">{p.precio} <small>{p.periodo}</small></div>
              {/* [CAMBIO PROMO 2X1] Se quitó el carrusel de aquí para dejarlo en la tarjeta DICIEMBRE 2x1 */}
              <ul>
                {p.beneficios.map((b) => (
                  <li key={b}>
                    <Check size={16} color="#ec4899" style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    {b}
                  </li>
                ))}
              </ul>
              <Link to="/register" className="btn btn-rosa btn-bloque">
                Quiero este plan
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section id="promociones" className="section section-blanco">
        <div className="section-titulo">
          <h2>Promociones del mes</h2>
        </div>
        {/* [CAMBIO PROMO 2X1] Inicio del carrusel de 2 imágenes dentro de la tarjeta DICIEMBRE 2x1 */}
        <div className="promo">
          <div className="mes">{promocionDelMes.mes}</div>
          <h3>{promocionDelMes.titulo}</h3>
          <p>{promocionDelMes.descripcion}</p>

          <div
            style={{
              maxWidth: '520px',
              margin: '1.25rem auto 1.5rem',
              position: 'relative',
              borderRadius: '12px',
              overflow: 'hidden',
            }}
          >
            <img
              src={imagenesPromo[indicePromo]}
              alt={`Promoción Diciembre 2x1 imagen ${indicePromo + 1}`}
              style={{
                width: '100%',
                height: '210px',
                objectFit: 'cover',
                display: 'block',
              }}
            />

            <button
              type="button"
              onClick={() =>
                setIndicePromo((actual) => (actual - 1 + imagenesPromo.length) % imagenesPromo.length)
              }
              aria-label="Imagen anterior de promoción"
              style={{
                position: 'absolute',
                top: '50%',
                left: '10px',
                transform: 'translateY(-50%)',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              ‹
            </button>

            <button
              type="button"
              onClick={() => setIndicePromo((actual) => (actual + 1) % imagenesPromo.length)}
              aria-label="Siguiente imagen de promoción"
              style={{
                position: 'absolute',
                top: '50%',
                right: '10px',
                transform: 'translateY(-50%)',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              ›
            </button>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '8px',
              }}
            >
              {imagenesPromo.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndicePromo(i)}
                  aria-label={`Ver imagen ${i + 1} de promoción`}
                  style={{
                    width: indicePromo === i ? '20px' : '9px',
                    height: '9px',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: indicePromo === i ? '#ec4899' : 'rgba(0, 0, 0, 0.25)',
                    transition: 'all 0.3s ease',
                  }}
                />
              ))}
            </div>
          </div>

          <Link to="/register" className="btn btn-rosa">Aprovechar promoción</Link>
        </div>
        {/* [CAMBIO PROMO 2X1] Fin del carrusel dentro de la tarjeta DICIEMBRE 2x1 */}
      </section>

      <section id="horarios" className="section">
        <div className="section-titulo">
          <h2>Horarios de clases</h2>
          <p>Regístrate como socio para reservar tu lugar</p>
        </div>
        <table className="tabla-clases">
          <thead>
            <tr><th>Clase</th><th>Días</th><th>Hora</th></tr>
          </thead>
          <tbody>
            {horarios.map((h) => (
              <tr key={h.clase}>
                <td>{h.clase}</td>
                <td>{h.dia}</td>
                <td>{h.hora}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="entrenadores" className="section section-blanco">
        <div className="section-titulo">
          <h2>Nuestros entrenadores</h2>
        </div>
        <div className="grid-entrenadores">
          {entrenadores.map((e) => (
            <div key={e.nombre} className="entrenador">
              <img src={e.foto} alt={e.nombre} className="avatar" />
              <h4 style={{ margin: '0 0 0.3rem', color: '#ffffff' }}>{e.nombre}</h4>
              <span>{e.especialidad}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="contacto" className="section section-contacto">
        <div className="section-titulo">
          <h2>Visítanos</h2>
          <p style={{ color: '#d4d4d8' }}>Estamos listos para recibirte</p>
        </div>
        <div className="contacto-datos">
          <div><MapPin size={18} color="#ec4899" /> Demetrio Moscoso 33, La Paz, Bolivia  </div>
          <div><Phone size={18} color="#ec4899" /> 67101502</div>
          <div>@powerfit en Instagram</div>
          <div>PowerFit Gym en Facebook</div>
        </div>
      </section>

      <footer className="home-footer">
        © {new Date().getFullYear()} PowerFit Gym. Todos los derechos reservados.
      </footer>
    </div>
  );
}