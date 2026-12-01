import { useState } from 'react';

export default function Proveedores({ cheques = [] }) {
  const [busqueda, setBusqueda] = useState('');

  // Agrupar cheques por nombre de proveedor
  const mapaProveedores = cheques.reduce((acc, cheque) => {
    const nombre = (cheque.proveedor || 'Sin especificar').trim();
    if (!acc[nombre]) {
      acc[nombre] = {
        nombre,
        cantidad: 0,
        totalMonto: 0,
        activos: 0,
        vencidos: 0,
        bancos: new Set()
      };
    }
    acc[nombre].cantidad += 1;
    acc[nombre].totalMonto += Number(cheque.monto) || 0;
    if (cheque.estado === 'Vencido') {
      acc[nombre].vencidos += 1;
    } else {
      acc[nombre].activos += 1;
    }
    if (cheque.banco) acc[nombre].bancos.add(cheque.banco);
    return acc;
  }, {});

  const listaProveedores = Object.values(mapaProveedores).filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.6rem', color: '#111827' }}>Proveedores</h1>
        <p style={{ margin: '0.25rem 0 0', color: '#6b7280', fontSize: '0.95rem' }}>
          Resumen de operaciones agrupadas por origen o destinatario
        </p>
      </div>

      <div style={{
        backgroundColor: '#ffffff',
        padding: '0.75rem 1rem',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        maxWidth: '420px'
      }}>
        <span style={{ marginRight: '10px' }}>🔍</span>
        <input
          type="text"
          placeholder="Filtrar proveedor por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem' }}
        />
      </div>

      {listaProveedores.length === 0 ? (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '2rem',
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          color: '#6b7280',
          textAlign: 'center'
        }}>
          No hay proveedores registrados todavía. Cargá un cheque en la pestaña Cheques para verlos acá.
        </div>
      ) : (
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          overflowX: 'auto'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb', fontSize: '0.85rem', color: '#374151' }}>
                <th style={{ padding: '0.9rem 1rem' }}>Proveedor</th>
                <th style={{ padding: '0.9rem 1rem' }}>Bancos habituales</th>
                <th style={{ padding: '0.9rem 1rem' }}>Total Cheques</th>
                <th style={{ padding: '0.9rem 1rem' }}>Al día / Próx.</th>
                <th style={{ padding: '0.9rem 1rem' }}>Vencidos</th>
                <th style={{ padding: '0.9rem 1rem' }}>Monto Acumulado</th>
              </tr>
            </thead>
            <tbody>
              {listaProveedores.map((prov) => (
                <tr key={prov.nombre} style={{ borderBottom: '1px solid #f3f4f6', fontSize: '0.92rem' }}>
                  <td style={{ padding: '0.9rem 1rem', fontWeight: '600', color: '#111827' }}>{prov.nombre}</td>
                  <td style={{ padding: '0.9rem 1rem', color: '#4b5563' }}>{Array.from(prov.bancos).join(', ')}</td>
                  <td style={{ padding: '0.9rem 1rem' }}>{prov.cantidad}</td>
                  <td style={{ padding: '0.9rem 1rem', color: '#059669', fontWeight: '500' }}>{prov.activos}</td>
                  <td style={{ padding: '0.9rem 1rem', color: prov.vencidos > 0 ? '#dc2626' : '#6b7280', fontWeight: '500' }}>
                    {prov.vencidos}
                  </td>
                  <td style={{ padding: '0.9rem 1rem', fontWeight: '600', color: '#1b4332' }}>
                    $ {prov.totalMonto.toLocaleString('es-AR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}