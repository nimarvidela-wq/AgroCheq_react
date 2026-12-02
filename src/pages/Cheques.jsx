import { useState } from 'react'
import TarjetaResumen from '../components/TarjetaResumen'
import EtiquetaEstado from '../components/EtiquetaEstado'

export default function Cheques({ cheques, cargando, error, onCrearCheque, onEditarCheque, onEliminarCheque }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [filtroBanco, setFiltroBanco] = useState('Todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [chequeEditando, setChequeEditando] = useState(null);
  const [errorModal, setErrorModal] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);

  const [nuevoNumero, setNuevoNumero] = useState('');
  const [nuevoProveedor, setNuevoProveedor] = useState('');
  const [nuevoBanco, setNuevoBanco] = useState('Nación');
  const [nuevoMonto, setNuevoMonto] = useState('');
  const [nuevaFecha, setNuevaFecha] = useState('');

  const formatearMiles = (valor) => {
    const soloNumeros = String(valor).replace(/\D/g, '');
    if (!soloNumeros) return '';
    return soloNumeros.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  // Máscara automática DD/MM/AAAA mientras se escribe
  const formatearFechaInput = (valor) => {
    const soloNumeros = String(valor).replace(/\D/g, '').slice(0, 8);
    if (soloNumeros.length <= 2) return soloNumeros;
    if (soloNumeros.length <= 4) return `${soloNumeros.slice(0, 2)}/${soloNumeros.slice(2)}`;
    return `${soloNumeros.slice(0, 2)}/${soloNumeros.slice(2, 4)}/${soloNumeros.slice(4)}`;
  };

  // Convierte "02/11/2026" -> "2026-11-02" y valida que exista en el calendario
  const fechaArgAISO = (fechaArg) => {
    const partes = String(fechaArg).split('/');
    if (partes.length !== 3 || partes[2].length !== 4) return null;
    const [dia, mes, anio] = partes.map(Number);
    if (mes < 1 || mes > 12 || dia < 1 || dia > 31 || anio < 2000 || anio > 2100) return null;

    const fecha = new Date(anio, mes - 1, dia);
    if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) {
      return null;
    }
    return `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  };

  // Convierte "2026-11-02" -> "02/11/2026" para mostrar en tabla y edición
  const fechaISOAArg = (fechaISO) => {
    if (!fechaISO) return '';
    const [anio, mes, dia] = String(fechaISO).split('-');
    if (!anio || !mes || !dia) return fechaISO;
    return `${dia}/${mes}/${anio}`;
  };

  const mostrarConfirmacion = (texto) => {
    setMensajeExito(texto);
    setTimeout(() => setMensajeExito(null), 3500);
  };

  const chequesFiltrados = cheques.filter(cheque => {
    const textoBusqueda = busqueda.toLowerCase();
    const coincideTexto =
      cheque.numero.toLowerCase().includes(textoBusqueda) ||
      cheque.proveedor.toLowerCase().includes(textoBusqueda) ||
      cheque.banco.toLowerCase().includes(textoBusqueda);

    const coincideEstado = filtroEstado === 'Todos' || cheque.estado === filtroEstado;
    const coincideBanco = filtroBanco === 'Todos' || cheque.banco === filtroBanco;

    return coincideTexto && coincideEstado && coincideBanco;
  });

  const totalCheques = cheques.length;
  const totalProximos = cheques.filter(c => c.estado === 'Próximo a vencer').length;
  const totalPendientes = cheques.filter(c => c.estado === 'Pendiente').length;
  const montoTotal = cheques.reduce((acum, c) => acum + c.monto, 0);

  const abrirModalNuevo = () => {
    setChequeEditando(null);
    setNuevoNumero('');
    setNuevoProveedor('');
    setNuevoBanco('Nación');
    setNuevoMonto('');
    setNuevaFecha('');
    setErrorModal(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (cheque) => {
    setChequeEditando(cheque);
    setNuevoNumero(cheque.numero);
    setNuevoProveedor(cheque.proveedor);
    setNuevoBanco(cheque.banco);
    setNuevoMonto(formatearMiles(cheque.monto));
    setNuevaFecha(fechaISOAArg(cheque.fechaPago));
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setChequeEditando(null);
    setErrorModal(null);
  };

  const guardarCheque = async (e) => {
    e.preventDefault();
    setErrorModal(null);

    const fechaISO = fechaArgAISO(nuevaFecha);
    if (!fechaISO) {
      setErrorModal('Ingresá una fecha válida en formato DD/MM/AAAA (ej: 02/11/2026).');
      return;
    }

    const datosCheque = {
      numero: nuevoNumero,
      proveedor: nuevoProveedor,
      banco: nuevoBanco,
      monto: Number(String(nuevoMonto).replace(/\./g, '')),
      fechaPago: fechaISO
    };

    try {
      if (chequeEditando) {
        await onEditarCheque(chequeEditando.id, datosCheque);
        mostrarConfirmacion(`Cheque Nº ${datosCheque.numero} actualizado correctamente.`);
      } else {
        await onCrearCheque(datosCheque);
        mostrarConfirmacion(`Cheque Nº ${datosCheque.numero} registrado correctamente.`);
      }
      cerrarModal();
    } catch (err) {
      setErrorModal(err.message);
    }
  };

  const manejarEliminacion = async (cheque) => {
    const confirmado = window.confirm(
      `¿Seguro que querés eliminar el cheque Nº ${cheque.numero} (${cheque.proveedor})?`
    );
    if (!confirmado) return;

    try {
      await onEliminarCheque(cheque.id);
      mostrarConfirmacion(`Cheque Nº ${cheque.numero} eliminado correctamente.`);
    } catch (err) {
      alert(err.message);
    }
  };

  const exportarCSV = () => {
    if (chequesFiltrados.length === 0) return;
    const encabezados = ['Numero;Proveedor;Banco;Monto;Fecha de Pago;Estado'];
    const filas = chequesFiltrados.map(
      (c) => `${c.numero};${c.proveedor};${c.banco};${c.monto};${fechaISOAArg(c.fechaPago)};${c.estado}`
    );
    const contenido = '\uFEFF' + [encabezados, ...filas].join('\n');
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `cheques_agrocheq_${new Date().toISOString().slice(0, 10)}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="contenido-principal">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="titulo-mono">Cheques</h2>
          <p style={{ color: 'var(--texto-secundario)', marginTop: '5px' }}>Gestión y seguimiento de cheques</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="button"
            onClick={exportarCSV}
            style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'white', border: '1px solid var(--borde-suave)', borderRadius: '4px', cursor: 'pointer' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Exportar
          </button>
          <button
            type="button"
            onClick={abrirModalNuevo}
            style={{ padding: '0.5rem 1rem', backgroundColor: '#2d6a4f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            + Nuevo Cheque
          </button>
        </div>
      </header>

      {mensajeExito && (
        <div role="status" style={{
          marginTop: '1rem',
          padding: '0.75rem 1rem',
          backgroundColor: '#dcfce7',
          color: '#15803d',
          border: '1px solid #86efac',
          borderRadius: '6px',
          fontWeight: '500'
        }}>
          ✅ {mensajeExito}
        </div>
      )}

      <section className="contenedor-tarjetas" style={{ marginTop: '2rem' }}>
        <TarjetaResumen titulo="Total cheques" numero={totalCheques} colorBorde="borde-gris" />
        <TarjetaResumen titulo="Próx. a vencer" numero={totalProximos} colorBorde="borde-rojo" />
        <TarjetaResumen titulo="Pendientes" numero={totalPendientes} colorBorde="borde-naranja" />
        <TarjetaResumen titulo="Monto total" numero={`$${montoTotal.toLocaleString('es-AR')}`} colorBorde="borde-verde" />
      </section>

      <section style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', padding: '1rem', backgroundColor: 'white', border: '1px solid var(--borde-suave)', borderRadius: '8px' }}>
        <div style={{ flex: 1, minWidth: '220px', display: 'flex', alignItems: 'center', padding: '0.5rem', border: '1px solid var(--borde-suave)', borderRadius: '4px' }}>
          <span style={{ marginRight: '10px' }}>🔍</span>
          <input
            type="text"
            aria-label="Buscar cheque"
            placeholder="Buscar por Nº, proveedor o banco..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%' }}
          />
        </div>
        <select
          aria-label="Filtrar por estado"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          style={{ padding: '0.5rem 2rem 0.5rem 1rem', border: '1px solid var(--borde-suave)', borderRadius: '4px', backgroundColor: 'white' }}
        >
          <option value="Todos">Estado: Todos</option>
          <option value="Pendiente">Pendiente</option>
          <option value="Próximo a vencer">Próximo a vencer</option>
          <option value="Vencido">Vencido</option>
        </select>
        <select
          aria-label="Filtrar por banco"
          value={filtroBanco}
          onChange={(e) => setFiltroBanco(e.target.value)}
          style={{ padding: '0.5rem 2rem 0.5rem 1rem', border: '1px solid var(--borde-suave)', borderRadius: '4px', backgroundColor: 'white' }}
        >
          <option value="Todos">Banco: Todos</option>
          <option value="Nación">Nación</option>
          <option value="Galicia">Galicia</option>
          <option value="Santander">Santander</option>
        </select>
      </section>

      <section style={{ marginTop: '1rem', backgroundColor: 'white', border: '1px solid var(--borde-suave)', borderRadius: '8px', overflowX: 'auto' }}>
        {cargando && <p style={{ padding: '2rem', textAlign: 'center' }}>Cargando base de datos...</p>}
        {error && <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-rojo)' }}>{error}</p>}

        {!cargando && !error && (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--borde-suave)' }}>
                <th style={{ padding: '1rem' }}>Nº Cheque</th>
                <th>Proveedor</th>
                <th>Banco</th>
                <th>Fecha de pago</th>
                <th>Monto</th>
                <th>Estado</th>
                <th>Días Restantes (30d)</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {chequesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '4rem', color: 'var(--texto-secundario)' }}>
                    No se encontraron cheques con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                chequesFiltrados.map(cheque => {
                  const hoy = new Date();
                  hoy.setHours(0, 0, 0, 0);
                  const fechaPago = new Date(cheque.fechaPago + "T00:00:00");
                  const fechaVencimiento = new Date(fechaPago);
                  fechaVencimiento.setDate(fechaVencimiento.getDate() + 30);
                  const dias = Math.round((fechaVencimiento.getTime() - hoy.getTime()) / (1000 * 3600 * 24));

                  return (
                    <tr key={cheque.id} style={{ borderBottom: '1px solid var(--borde-suave)' }}>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>{cheque.numero}</td>
                      <td>{cheque.proveedor}</td>
                      <td>{cheque.banco}</td>
                      <td>{fechaISOAArg(cheque.fechaPago)}</td>
                      <td>$ {cheque.monto.toLocaleString('es-AR')}</td>
                      <td>
                        <EtiquetaEstado estado={cheque.estado} />
                      </td>
                      <td>{dias < 0 ? 'Vencido' : `${dias} días`}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            onClick={() => abrirModalEditar(cheque)}
                            style={{
                              padding: '0.35rem 0.7rem',
                              backgroundColor: '#e0f2fe',
                              color: '#0369a1',
                              border: '1px solid #bae6fd',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.85rem',
                              fontWeight: '500'
                            }}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => manejarEliminacion(cheque)}
                            style={{
                              padding: '0.35rem 0.7rem',
                              backgroundColor: '#fee2e2',
                              color: '#b91c1c',
                              border: '1px solid #fecaca',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.85rem',
                              fontWeight: '500'
                            }}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        )}
      </section>

      {modalAbierto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '400px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1rem' }}>
              {chequeEditando ? `Editar Cheque Nº ${chequeEditando.numero}` : 'Registrar Nuevo Cheque'}
            </h3>

            {errorModal && (
              <p style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '0.6rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1rem' }}>
                {errorModal}
              </p>
            )}

            <form onSubmit={guardarCheque} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label htmlFor="campo-numero" style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>Nº de Cheque</label>
                <input id="campo-numero" type="text" placeholder="Ej: 45678912" value={nuevoNumero} onChange={e => setNuevoNumero(e.target.value)} required style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--borde-suave)', borderRadius: '4px' }} />
              </div>
              <div>
                <label htmlFor="campo-proveedor" style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>Proveedor</label>
                <input id="campo-proveedor" type="text" placeholder="Ej: Semillas SA" value={nuevoProveedor} onChange={e => setNuevoProveedor(e.target.value)} required style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--borde-suave)', borderRadius: '4px' }} />
              </div>
              <div>
                <label htmlFor="campo-banco" style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>Banco</label>
                <select id="campo-banco" value={nuevoBanco} onChange={e => setNuevoBanco(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--borde-suave)', borderRadius: '4px', backgroundColor: 'white' }}>
                  <option value="Nación">Nación</option>
                  <option value="Galicia">Galicia</option>
                  <option value="Santander">Santander</option>
                </select>
              </div>
              <div>
                <label htmlFor="campo-monto" style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>Monto ($)</label>
                <input id="campo-monto" type="text" inputMode="numeric" placeholder="Ej: 1.500.000" value={nuevoMonto} onChange={e => setNuevoMonto(formatearMiles(e.target.value))} required style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--borde-suave)', borderRadius: '4px' }} />
              </div>
              <div>
                <label htmlFor="campo-fecha" style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.3rem' }}>Fecha de Pago (DD/MM/AAAA)</label>
                <input id="campo-fecha" type="text" inputMode="numeric" placeholder="Ej: 02/11/2026" maxLength={10} value={nuevaFecha} onChange={e => setNuevaFecha(formatearFechaInput(e.target.value))} required style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--borde-suave)', borderRadius: '4px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={cerrarModal} style={{ padding: '0.5rem 1rem', backgroundColor: '#e0e0e0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ padding: '0.5rem 1rem', backgroundColor: '#2d6a4f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  {chequeEditando ? 'Guardar Cambios' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}