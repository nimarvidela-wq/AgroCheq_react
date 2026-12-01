import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function Login({ onLogin }) {
  const [vista, setVista] = useState('login'); // 'login' | 'registro' | 'recuperar'
  const [mostrarConsultas, setMostrarConsultas] = useState(false);

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  const cambiarVista = (nuevaVista) => {
    setVista(nuevaVista);
    setError('');
    setMensaje('');
    setPassword('');
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setCargando(true);

    try {
      if (vista === 'login') {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al iniciar sesión');
        onLogin(data);
      }

      if (vista === 'registro') {
        const res = await fetch(`${API_URL}/auth/registro`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al crear usuario');
        onLogin(data);
      }

      if (vista === 'recuperar') {
        const res = await fetch(`${API_URL}/auth/recuperar`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, nuevaPassword: password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'No se pudo actualizar');
        setMensaje('Contraseña actualizada. Ya podés iniciar sesión.');
        setVista('login');
        setPassword('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const estiloInput = {
    width: '100%',
    padding: '0.65rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '0.95rem',
    boxSizing: 'border-box'
  };

  const estiloLink = {
    background: 'none',
    border: 'none',
    color: '#1b4332',
    textDecoration: 'underline',
    cursor: 'pointer',
    fontSize: '0.88rem',
    padding: 0
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f3f4f6',
      padding: '1rem'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        padding: '2rem',
        borderRadius: '10px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        width: '100%',
        maxWidth: '400px',
        borderTop: '5px solid #1b4332'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ margin: 0, color: '#1b4332', fontSize: '1.7rem' }}>🌱 AgroCheq</h1>
          <p style={{ margin: '0.3rem 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
            {vista === 'login' && 'Ingresá a tu cartera de cheques'}
            {vista === 'registro' && 'Crear cuenta nueva'}
            {vista === 'recuperar' && 'Restablecer contraseña'}
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '0.6rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.88rem' }}>
            {error}
          </div>
        )}

        {mensaje && (
          <div style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '0.6rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.88rem' }}>
            {mensaje}
          </div>
        )}

        <form onSubmit={manejarSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {vista === 'registro' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem', color: '#374151' }}>
                Nombre o Empresa
              </label>
              <input
                type="text"
                placeholder="Ej: Agropecuaria San Martín"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                style={estiloInput}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem', color: '#374151' }}>
              Correo electrónico
            </label>
            <input
              type="email"
              placeholder="usuario@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={estiloInput}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem', color: '#374151' }}>
              {vista === 'recuperar' ? 'Nueva contraseña' : 'Contraseña'}
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={estiloInput}
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            style={{
              backgroundColor: '#1b4332',
              color: '#ffffff',
              padding: '0.75rem',
              border: 'none',
              borderRadius: '6px',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '0.3rem'
            }}
          >
            {cargando
              ? 'Procesando...'
              : vista === 'login'
              ? 'Iniciar Sesión'
              : vista === 'registro'
              ? 'Crear Usuario'
              : 'Guardar Nueva Contraseña'}
          </button>
        </form>

        <div style={{ marginTop: '1.3rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', alignItems: 'center' }}>
          {vista === 'login' ? (
            <>
              <button type="button" onClick={() => cambiarVista('recuperar')} style={estiloLink}>
                ¿Olvidaste tu contraseña?
              </button>
              <button type="button" onClick={() => cambiarVista('registro')} style={estiloLink}>
                ¿No tenés cuenta? Crear usuario
              </button>
            </>
          ) : (
            <button type="button" onClick={() => cambiarVista('login')} style={estiloLink}>
              ← Volver a Iniciar Sesión
            </button>
          )}

          <hr style={{ width: '100%', border: 'none', borderTop: '1px solid #e5e7eb', margin: '0.4rem 0' }} />

          <button
            type="button"
            onClick={() => setMostrarConsultas(true)}
            style={{
              backgroundColor: '#f3f4f6',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '0.45rem 1rem',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Consultas
          </button>
        </div>
      </div>

      {/* Cartel de Consultas: "Sigan viendo" */}
      {mostrarConsultas && (
        <div
          onClick={() => setMostrarConsultas(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              padding: '2.2rem 2.5rem',
              borderRadius: '12px',
              textAlign: 'center',
              maxWidth: '340px',
              width: '100%',
              boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
              borderTop: '5px solid #1b4332'
            }}
          >
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.8rem', color: '#1b4332' }}>
              Sigan viendo
            </h2>
            <button
              type="button"
              onClick={() => setMostrarConsultas(false)}
              style={{
                backgroundColor: '#1b4332',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: '0.6rem 1.4rem',
                fontSize: '0.95rem',
                cursor: 'pointer'
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}