export default function Alertas({ cheques = [] }) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const analizarPlazo = (fechaString) => {
    const fechaPago = new Date(fechaString + 'T00:00:00');
    const fechaLimite = new Date(fechaPago);
    fechaLimite.setDate(fechaLimite.getDate() + 30);
    const diff = Math.round((fechaLimite.getTime() - hoy.getTime()) / (1000 * 3600 * 24));
    return {
      diasRestantes: diff,
      fechaLimiteTexto: fechaLimite.toLocaleDateString('es-AR')
    };
  };

  const vencidos = cheques.filter((c) => c.estado === 'Vencido');
  const proximos = cheques.filter((c) => c.estado === 'Próximo a vencer');

  return (
    <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.6rem', color: '#111827' }}>Alertas de Vencimiento</h1>
        <p style={{ margin: '0.25rem 0 0', color: '#6b7280', fontSize: '0.95rem' }}>
          Control preventivo sobre el plazo legal de 30 días para cobro o depósito
        </p>
      </div>

      {vencidos.length === 0 && proximos.length === 0 ? (
        <div style={{
          backgroundColor: '#ecfdf5',
          border: '1px solid #a7f3d0',
          color: '#065f46',
          padding: '1.5rem',
          borderRadius: '8px',
          fontWeight: '500'
        }}>
          ✅ Todo al día: no tenés cheques vencidos ni próximos a vencer en los próximos días.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {vencidos.length > 0 && (
            <div>
              <h2 style={{ fontSize: '1.1rem', color: '#dc2626', marginBottom: '0.75rem' }}>
                🚨 Cheques Vencidos ({vencidos.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {vencidos.map((c) => {
                  const { diasRestantes, fechaLimiteTexto } = analizarPlazo(c.fechaPago);
                  return (
                    <div key={c.id} style={{
                      backgroundColor: '#ffffff',
                      borderLeft: '5px solid #dc2626',
                      borderTop: '1px solid #e5e7eb',
                      borderRight: '1px solid #e5e7eb',
                      borderBottom: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem'
                    }}>
                      <div>
                        <strong style={{ color: '#111827' }}>Cheque Nº {c.numero} — {c.proveedor}</strong>
                        <div style={{ fontSize: '0.88rem', color: '#6b7280', marginTop: '0.2rem' }}>
                          Banco: {c.banco} • Fecha límite 30 días: {fechaLimiteTexto} (venció hace {Math.abs(diasRestantes)} días)
                        </div>
                      </div>
                      <span style={{ fontWeight: 'bold', color: '#dc2626', fontSize: '1.05rem' }}>
                        $ {Number(c.monto).toLocaleString('es-AR')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {proximos.length > 0 && (
            <div>
              <h2 style={{ fontSize: '1.1rem', color: '#d97706', marginBottom: '0.75rem' }}>
                ⏳ Próximos a Vencer ({proximos.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {proximos.map((c) => {
                  const { diasRestantes, fechaLimiteTexto } = analizarPlazo(c.fechaPago);
                  return (
                    <div key={c.id} style={{
                      backgroundColor: '#ffffff',
                      borderLeft: '5px solid #f59e0b',
                      borderTop: '1px solid #e5e7eb',
                      borderRight: '1px solid #e5e7eb',
                      borderBottom: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem'
                    }}>
                      <div>
                        <strong style={{ color: '#111827' }}>Cheque Nº {c.numero} — {c.proveedor}</strong>
                        <div style={{ fontSize: '0.88rem', color: '#6b7280', marginTop: '0.2rem' }}>
                          Banco: {c.banco} • Vence el {fechaLimiteTexto} ({diasRestantes === 0 ? 'vence hoy' : `quedan ${diasRestantes} días`})
                        </div>
                      </div>
                      <span style={{ fontWeight: 'bold', color: '#d97706', fontSize: '1.05rem' }}>
                        $ {Number(c.monto).toLocaleString('es-AR')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}