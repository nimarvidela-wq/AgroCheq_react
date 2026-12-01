import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function Configuracion({ usuario, onCerrarSesion, diasAlerta, setDiasAlerta }) {
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const actualizarClave = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    setGuardando(true);

    try {
      const res = await fetch(`${API_URL}/auth/recuperar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: usuario.email, nuevaPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo actualizar la contraseña');
      setMensaje('Contraseña actualizada correctamente.');
      setNuevaPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.6rem', color: '#111827' }}>Configuración</h1>
        <p style={{ margin: '0.25rem 0 0', color: '#6b7280', fontSize: '0.95rem' }}>
          Preferencias de alertas y seguridad de tu cuenta
        </p>
      </div>

      <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '560px' }}>
        {/* Perfil activo */}
        <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: '#111827' }}>Cuenta Conectada</h2>
          <p style={{ margin: '0.3rem 0', fontSize: '0.95rem' }}><strong>Usuario:</strong> {usuario?.nombre}</p>
          <p style={{ margin: '0.3rem 0', fontSize: '0.95rem' }}><strong>Correo:</strong> {usuario?.email}</p>
          <button
            type="button"
            onClick={onCerrarSesion}
            style={{
              marginTop: '1rem',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              padding: '0.55rem 1.1rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Cerrar sesión
          </button>
        </div>

        {/* Parámetro de alertas */}
        <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', color: '#111827' }}>Parámetros de Vencimiento</h2>
          <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: '#6b7280' }}>
            Definí con cuántos días de anticipación querés que un cheque pase a estado "Próximo a vencer" antes de cumplir los 30 días.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input
              type="number"
              min="1"
              max="25"
              value={diasAlerta}
              onChange={(e) => {
                const val = Math.max(1, Number(e.target.value) || 5);
                setDiasAlerta(val);
                localStorage.setItem('agrocheq_dias_alerta', String(val));
              }}
              style={{
                width: '80px',
                padding: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '0.95rem'
              }}
            />
            <span style={{ fontSize: '0.92rem', color: '#374151' }}>días antes del límite de 30 días</span>
          </div>
        </div>

        {/* Cambio de contraseña */}
        <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: '#111827' }}>Seguridad</h2>
          {mensaje && (
            <div style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '0.6rem', borderRadius: '6px', marginBottom: '0.8rem', fontSize: '0.88rem' }}>
              {mensaje}
            </div>
          )}
          {error && (
            <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '0.6rem', borderRadius: '6px', marginBottom: '0.8rem', fontSize: '0.88rem' }}>
              {error}
            </div>
          )}
          <form onSubmit={actualizarClave} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <input
              type="password"
              placeholder="Nueva contraseña"
              value={nuevaPassword}
              onChange={(e) => setNuevaPassword(e.target.value)}
              required
              style={{
                flex: 1,
                minWidth: '200px',
                padding: '0.55rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px'
              }}
            />
            <button
              type="submit"
              disabled={guardando}
              style={{
                backgroundColor: '#1b4332',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: '0.55rem 1.1rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {guardando ? 'Guardando...' : 'Actualizar clave'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}