export default function Reportes({ cheques = [] }) {
  const totalCartera = cheques.reduce((acc, c) => acc + (Number(c.monto) || 0), 0);
  const totalVencido = cheques
    .filter((c) => c.estado === 'Vencido')
    .reduce((acc, c) => acc + (Number(c.monto) || 0), 0);
  const totalDisponible = totalCartera - totalVencido;

  // Agrupar montos por banco
  const porBanco = cheques.reduce((acc, c) => {
    const banco = c.banco || 'Otros';
    acc[banco] = (acc[banco] || 0) + (Number(c.monto) || 0);
    return acc;
  }, {});

  const bancosOrdenados = Object.entries(porBanco).sort((a, b) => b[1] - a[1]);

  const descargarCSV = () => {
    if (cheques.length === 0) return;
    const encabezados = ['Numero;Proveedor;Banco;Monto;Fecha de Pago;Estado'];
    const filas = cheques.map(
      (c) => `${c.numero};${c.proveedor};${c.banco};${c.monto};${c.fechaPago};${c.estado}`
    );
    const contenido = '\uFEFF' + [encabezados, ...filas].join('\n');
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `reporte_agrocheq_${new Date().toISOString().slice(0, 10)}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.6rem', color: '#111827' }}>Reportes Financieros</h1>
          <p style={{ margin: '0.25rem 0 0', color: '#6b7280', fontSize: '0.95rem' }}>
            Consolidado de montos en cartera y distribución por entidad bancaria
          </p>
        </div>

        <button
          type="button"
          onClick={descargarCSV}
          disabled={cheques.length === 0}
          style={{
            backgroundColor: cheques.length === 0 ? '#9ca3af' : '#1b4332',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            padding: '0.65rem 1.2rem',
            fontWeight: '600',
            cursor: cheques.length === 0 ? 'not-allowed' : 'pointer'
          }}
        >
          📥 Exportar a Excel (CSV)
        </button>
      </div>

      {/* Tarjetas de montos */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>Capital Total en Cartera</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1b4332', marginTop: '0.4rem' }}>
            $ {totalCartera.toLocaleString('es-AR')}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>En Plazo Vigente (Al día)</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669', marginTop: '0.4rem' }}>
            $ {totalDisponible.toLocaleString('es-AR')}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>Monto Vencido (+30 días)</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626', marginTop: '0.4rem' }}>
            $ {totalVencido.toLocaleString('es-AR')}
          </div>
        </div>
      </div>

      {/* Distribución por Banco */}
      <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <h2 style={{ margin: '0 0 1.2rem', fontSize: '1.1rem', color: '#111827' }}>Distribución por Banco</h2>
        {bancosOrdenados.length === 0 ? (
          <p style={{ color: '#6b7280', margin: 0 }}>Sin datos suficientes para generar gráficos.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {bancosOrdenados.map(([banco, monto]) => {
              const porcentaje = totalCartera > 0 ? Math.round((monto / totalCartera) * 100) : 0;
              return (
                <div key={banco}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: '600', color: '#374151' }}>{banco}</span>
                    <span style={{ color: '#111827', fontWeight: '500' }}>
                      $ {monto.toLocaleString('es-AR')} ({porcentaje}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '10px', backgroundColor: '#e5e7eb', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${porcentaje}%`, height: '100%', backgroundColor: '#1b4332' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}