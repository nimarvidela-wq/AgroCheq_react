import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Login from './components/Login'
import Inicio from './pages/Inicio'
import Cheques from './pages/Cheques'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const calcularEstadoCheque = (fechaString) => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const fechaPago = new Date(fechaString + "T00:00:00");
  const fechaVencimiento = new Date(fechaPago);
  fechaVencimiento.setDate(fechaVencimiento.getDate() + 30);

  const diferenciaTiempo = fechaVencimiento.getTime() - hoy.getTime();
  const diasParaVencer = Math.round(diferenciaTiempo / (1000 * 3600 * 24));

  if (diasParaVencer < 0) return 'Vencido';
  if (diasParaVencer <= 5) return 'Próximo a vencer';
  return 'Pendiente';
};

function App() {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('agrocheq_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  const [pantallaActual, setPantallaActual] = useState('inicio');
  const [cheques, setCheques] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const iniciarSesion = (datosUsuario) => {
    localStorage.setItem('agrocheq_usuario', JSON.stringify(datosUsuario));
    setUsuario(datosUsuario);
  };

  const cerrarSesion = () => {
    localStorage.removeItem('agrocheq_usuario');
    setUsuario(null);
    setCheques([]);
    setPantallaActual('inicio');
  };

  // GET: Cargar lista de cheques del usuario conectado
  useEffect(() => {
    if (!usuario) return;

    setCargando(true);
    setError(null);

    fetch(`${API_URL}/cheques?usuarioId=${usuario.id}`)
      .then(respuesta => {
        if (!respuesta.ok) throw new Error('Error al cargar los cheques desde el servidor');
        return respuesta.json();
      })
      .then(datosCrudos => {
        const datosProcesados = datosCrudos.map(cheque => ({
          ...cheque,
          estado: calcularEstadoCheque(cheque.fechaPago)
        }));
        setCheques(datosProcesados);
        setCargando(false);
      })
      .catch(err => {
        setError(err.message);
        setCargando(false);
      });
  }, [usuario]);

  // POST: Crear nuevo cheque asociado al usuario conectado
  const crearCheque = async (datosNuevoCheque) => {
    const respuesta = await fetch(`${API_URL}/cheques`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...datosNuevoCheque,
        usuarioId: usuario.id
      })
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(data.error || 'No se pudo guardar el cheque');
    }

    const chequeConEstado = {
      ...data,
      estado: calcularEstadoCheque(data.fechaPago)
    };

    setCheques(prevCheques => [chequeConEstado, ...prevCheques]);
  };

  // DELETE: Eliminar cheque en el servidor y quitarlo de la lista
  const eliminarCheque = async (id) => {
    const respuesta = await fetch(`${API_URL}/cheques/${id}`, {
      method: 'DELETE'
    });

    if (!respuesta.ok) {
      const data = await respuesta.json().catch(() => ({}));
      throw new Error(data.error || 'No se pudo eliminar el cheque');
    }

    setCheques(prevCheques => prevCheques.filter(cheque => cheque.id !== id));
  };

  if (!usuario) {
    return <Login onLogin={iniciarSesion} />;
  }

  return (
    <div className="contenedor-app">
      <Sidebar pantallaActual={pantallaActual} setPantallaActual={setPantallaActual} />

      {pantallaActual === 'inicio' && (
        <Inicio cheques={cheques} cargando={cargando} error={error} />
      )}

      {pantallaActual === 'cheques' && (
        <Cheques
          cheques={cheques}
          cargando={cargando}
          error={error}
          onCrearCheque={crearCheque}
          onEliminarCheque={eliminarCheque}
        />
      )}

      <div style={{
        position: 'fixed',
        bottom: '16px',
        left: '16px',
        zIndex: 900,
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
        padding: '10px 12px',
        borderRadius: '8px',
        color: '#ffffff',
        fontSize: '0.82rem'
      }}>
        <span>👤 {usuario.nombre}</span>
        <button
          type="button"
          onClick={cerrarSesion}
          style={{
            backgroundColor: '#dc2626',
            color: '#ffffff',
            border: 'none',
            borderRadius: '5px',
            padding: '5px 10px',
            fontSize: '0.8rem',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}

export default App