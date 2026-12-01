import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Login from './components/Login'
import Inicio from './pages/Inicio'
import Cheques from './pages/Cheques'
import Proveedores from './pages/Proveedores'
import Alertas from './pages/Alertas'
import Reportes from './pages/Reportes'
import Configuracion from './pages/Configuracion'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const calcularEstadoCheque = (fechaString, diasAlerta = 5) => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const fechaPago = new Date(fechaString + "T00:00:00");
  const fechaVencimiento = new Date(fechaPago);
  fechaVencimiento.setDate(fechaVencimiento.getDate() + 30);

  const diferenciaTiempo = fechaVencimiento.getTime() - hoy.getTime();
  const diasParaVencer = Math.round(diferenciaTiempo / (1000 * 3600 * 24));

  if (diasParaVencer < 0) return 'Vencido';
  if (diasParaVencer <= diasAlerta) return 'Próximo a vencer';
  return 'Pendiente';
};

function App() {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('agrocheq_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  const [diasAlerta, setDiasAlerta] = useState(() => {
    const guardado = localStorage.getItem('agrocheq_dias_alerta');
    return guardado ? Number(guardado) : 5;
  });

  const [pantallaActual, setPantallaActual] = useState('inicio');
  const [chequesCrudos, setChequesCrudos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const iniciarSesion = (datosUsuario) => {
    localStorage.setItem('agrocheq_usuario', JSON.stringify(datosUsuario));
    setUsuario(datosUsuario);
  };

  const cerrarSesion = () => {
    localStorage.removeItem('agrocheq_usuario');
    setUsuario(null);
    setChequesCrudos([]);
    setPantallaActual('inicio');
  };

  useEffect(() => {
    if (!usuario) return;

    setCargando(true);
    setError(null);

    fetch(`${API_URL}/cheques?usuarioId=${usuario.id}`)
      .then(respuesta => {
        if (!respuesta.ok) throw new Error('Error al cargar los cheques desde el servidor');
        return respuesta.json();
      })
      .then(datos => {
        setChequesCrudos(datos);
        setCargando(false);
      })
      .catch(err => {
        setError(err.message);
        setCargando(false);
      });
  }, [usuario]);

  const cheques = chequesCrudos.map((cheque) => ({
    ...cheque,
    estado: calcularEstadoCheque(cheque.fechaPago, diasAlerta)
  }));

  const crearCheque = async (datosNuevoCheque) => {
    const respuesta = await fetch(`${API_URL}/cheques`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...datosNuevoCheque,
        usuarioId: usuario.id
      })
    });
    // PUT: Editar cheque existente en el servidor y actualizar estado global
  const editarCheque = async (id, datosActualizados) => {
    const respuesta = await fetch(`${API_URL}/cheques/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...datosActualizados,
        usuarioId: usuario.id
      })
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(data.error || 'No se pudo actualizar el cheque');
    }

    setChequesCrudos(prevCheques =>
      prevCheques.map(cheque => (cheque.id === id ? data : cheque))
    );
  };

    const data = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(data.error || 'No se pudo guardar el cheque');
    }

    setChequesCrudos(prevCheques => [data, ...prevCheques]);
  };

  const eliminarCheque = async (id) => {
    const respuesta = await fetch(`${API_URL}/cheques/${id}`, {
      method: 'DELETE'
    });

    if (!respuesta.ok) {
      const data = await respuesta.json().catch(() => ({}));
      throw new Error(data.error || 'No se pudo eliminar el cheque');
    }

    setChequesCrudos(prevCheques => prevCheques.filter(cheque => cheque.id !== id));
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
          onEditarCheque={editarCheque}
          onEliminarCheque={eliminarCheque}
        />
      )}

      {pantallaActual === 'proveedores' && (
        <Proveedores cheques={cheques} />
      )}

      {pantallaActual === 'alertas' && (
        <Alertas cheques={cheques} />
      )}

      {pantallaActual === 'reportes' && (
        <Reportes cheques={cheques} />
      )}

      {(pantallaActual === 'configuracion' || pantallaActual === 'configuración') && (
        <Configuracion
          usuario={usuario}
          onCerrarSesion={cerrarSesion}
          diasAlerta={diasAlerta}
          setDiasAlerta={setDiasAlerta}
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