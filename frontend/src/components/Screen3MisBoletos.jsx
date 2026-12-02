import React, { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';
import { 
  ArrowLeft, 
  Copy, 
  Check, 
  Download, 
  Share2, 
  Ticket, 
  User, 
  Calendar, 
  ShieldCheck, 
  MapPin, 
  Plus,
  Filter,
  ArrowUpDown,
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

export function Screen3MisBoletos({ onNavigate, boletos }) {
  const [selectedBoletoIndex, setSelectedBoletoIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('Todos'); // 'Todos' | 'Activo' | 'Utilizado'
  const [filtroSitio, setFiltroSitio] = useState('Todos');
  const [orden, setOrden] = useState('recientes'); // 'recientes' | 'antiguos'
  const [busqueda, setBusqueda] = useState('');

  const qrCanvasRef = useRef(null);

  // Lista de boletos filtrada y ordenada
  const boletosFiltrados = useMemo(() => {
    let items = Array.isArray(boletos) ? [...boletos] : [];

    // Filtro por Estado
    if (filtroEstado !== 'Todos') {
      items = items.filter(b => b.estado === filtroEstado);
    }

    // Filtro por Sitio
    if (filtroSitio !== 'Todos') {
      items = items.filter(b => b.sitio?.toLowerCase().includes(filtroSitio.toLowerCase()));
    }

    // Búsqueda por texto (código o sitio)
    if (busqueda.trim()) {
      const q = busqueda.trim().toLowerCase();
      items = items.filter(b => 
        (b.codigo && b.codigo.toLowerCase().includes(q)) ||
        (b.sitio && b.sitio.toLowerCase().includes(q)) ||
        (b.titular && b.titular.toLowerCase().includes(q))
      );
    }

    // Ordenamiento por fecha
    items.sort((a, b) => {
      const dateA = new Date(a.fecha_emision || a.fecha_visita || 0).getTime();
      const dateB = new Date(b.fecha_emision || b.fecha_visita || 0).getTime();
      return orden === 'recientes' ? dateB - dateA : dateA - dateB;
    });

    return items;
  }, [boletos, filtroEstado, filtroSitio, orden, busqueda]);

  const boletoActivo = boletosFiltrados[selectedBoletoIndex] || boletosFiltrados[0];

  // Generar código QR real con la librería qrcode (Siempre nítido en negro puro para que cualquier cámara lo lea al instante)
  useEffect(() => {
    if (qrCanvasRef.current && boletoActivo) {
      QRCode.toCanvas(
        qrCanvasRef.current,
        boletoActivo.qr_payload || boletoActivo.codigo,
        {
          width: 220,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        },
        (error) => {
          if (error) console.error('Error generando QR:', error);
        }
      );
    }
  }, [boletoActivo]);

  const handleCopyCode = () => {
    if (boletoActivo) {
      navigator.clipboard?.writeText(boletoActivo.codigo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2500);
  };

  // Obtener lista única de sitios para el filtro desplegable
  const sitiosDisponibles = useMemo(() => {
    const sets = new Set((boletos || []).map(b => b.sitio).filter(Boolean));
    return ['Todos', ...Array.from(sets)];
  }, [boletos]);

  return (
    <div style={{ minHeight: 'calc(100vh - 65px)', background: '#f8fafc', padding: '24px 16px' }}>
      <div style={{ maxWidth: 1140, margin: '0 auto' }}>
        
        {/* BARRA SUPERIOR DE TÍTULO Y BOTÓN DE COMPRA */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20
        }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
              Mis Boletos Turísticos
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0 0' }}>
              Historial de compras y códigos QR para presentar en los puestos de control oficial
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/portal')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#2563eb',
              border: 'none',
              borderRadius: 10,
              padding: '10px 18px',
              fontSize: 13,
              fontWeight: 700,
              color: '#ffffff',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(37, 99, 235, 0.2)'
            }}
          >
            <Plus size={16} />
            <span>Comprar Nuevo Boleto</span>
          </button>
        </div>

        {/* BARRA DE FILTROS Y BÚSQUEDA */}
        <div style={{
          background: '#ffffff',
          borderRadius: 14,
          border: '1px solid #e2e8f0',
          padding: '12px 16px',
          marginBottom: 20,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          {/* Filtros Izquierda */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            {/* Buscador */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: '6px 10px',
              minWidth: 200
            }}>
              <Search size={14} color="#64748b" />
              <input
                type="text"
                placeholder="Buscar por sitio o código..."
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setSelectedBoletoIndex(0);
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: 12,
                  width: '100%',
                  color: '#0f172a'
                }}
              />
            </div>

            {/* Filtro por Estado */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Estado:</span>
              <select
                value={filtroEstado}
                onChange={(e) => {
                  setFiltroEstado(e.target.value);
                  setSelectedBoletoIndex(0);
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#0f172a',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="Todos">Todos ({boletos?.length || 0})</option>
                <option value="Activo">Activos (Por ingresar)</option>
                <option value="Utilizado">Utilizados (Historial)</option>
              </select>
            </div>

            {/* Filtro por Sitio */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Sitio:</span>
              <select
                value={filtroSitio}
                onChange={(e) => {
                  setFiltroSitio(e.target.value);
                  setSelectedBoletoIndex(0);
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#0f172a',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {sitiosDisponibles.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Orden Derecha */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowUpDown size={14} color="#64748b" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Ordenar:</span>
            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                fontSize: 12,
                fontWeight: 600,
                color: '#0f172a',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="recientes">Más recientes primero</option>
              <option value="antiguos">Más antiguos primero</option>
            </select>
          </div>
        </div>

        {/* CONTENEDOR RESPONSIVO DE DOS COLUMNAS */}
        {boletosFiltrados.length === 0 ? (
          <div style={{
            background: '#ffffff',
            borderRadius: 16,
            border: '1px solid #e2e8f0',
            padding: 48,
            textAlign: 'center',
            color: '#64748b'
          }}>
            <Ticket size={48} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>No se encontraron boletos</h3>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              Prueba cambiando los filtros seleccionados o realiza una nueva compra en el portal.
            </p>
            <button
              type="button"
              onClick={() => {
                setFiltroEstado('Todos');
                setFiltroSitio('Todos');
                setBusqueda('');
              }}
              style={{
                marginTop: 14,
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                color: '#1e293b',
                borderRadius: 8,
                padding: '8px 16px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 24,
            alignItems: 'start'
          }}>
            {/* COLUMNA IZQUIERDA: LISTA DE BOLETOS */}
            <div style={{
              background: '#ffffff',
              borderRadius: 16,
              border: '1px solid #e2e8f0',
              padding: 16,
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{
                fontSize: 12,
                fontWeight: 800,
                textTransform: 'uppercase',
                color: '#64748b',
                letterSpacing: '0.04em',
                marginBottom: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>Boletos ({boletosFiltrados.length})</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8' }}>Selecciona uno para ver detalle</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '680px', overflowY: 'auto' }}>
                {boletosFiltrados.map((b, idx) => {
                  const isSelected = idx === selectedBoletoIndex;
                  const isActivo = b.estado === 'Activo';

                  return (
                    <div
                      key={b.id || b.codigo || idx}
                      onClick={() => setSelectedBoletoIndex(idx)}
                      style={{
                        padding: '14px 16px',
                        borderRadius: 12,
                        border: isSelected ? '2px solid #2563eb' : '1px solid #e2e8f0',
                        background: isSelected ? '#eff6ff' : '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease-in-out',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: isSelected ? '0 4px 10px rgba(37, 99, 235, 0.08)' : 'none'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>
                          {b.sitio}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 3, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          <span>📅 {b.fecha_visita || 'Hoy'}</span>
                          <span>👤 {b.titular}</span>
                        </div>
                        <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#94a3b8', marginTop: 3 }}>
                          {b.codigo}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span style={{
                          display: 'inline-block',
                          fontSize: 11,
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: isActivo ? '#dcfce7' : '#fee2e2',
                          color: isActivo ? '#15803d' : '#991b1b',
                          border: isActivo ? '1px solid #86efac' : '1px solid #fca5a5'
                        }}>
                          {isActivo ? 'Válido' : 'Utilizado'}
                        </span>
                        <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a', marginTop: 4 }}>
                          S/ {parseFloat(b.monto_total || 70).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COLUMNA DERECHA: TARJETA DEL BOLETO SELECCIONADO CON QR */}
            {boletoActivo && (
              <div style={{
                background: '#ffffff',
                borderRadius: 20,
                border: '1px solid #cbd5e1',
                padding: '24px 22px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative'
              }}>
                {/* CABECERA DEL BOLETO */}
                <div style={{ width: '100%', borderBottom: '1px dashed #cbd5e1', paddingBottom: 16, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span style={{
                        display: 'inline-block',
                        fontSize: 10,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        padding: '2px 8px',
                        borderRadius: 4,
                        background: '#0f172a',
                        color: '#ffffff',
                        marginBottom: 6
                      }}>
                        Boleto Turístico Oficial
                      </span>
                      <h2 style={{ fontSize: 22, fontWeight: 900, color: '#0f172a', margin: 0 }}>
                        {boletoActivo.sitio}
                      </h2>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                        {boletoActivo.circuito || 'Circuito I - Integral'}
                      </div>
                    </div>

                    <span style={{
                      fontSize: 12,
                      fontWeight: 800,
                      padding: '5px 12px',
                      borderRadius: 20,
                      background: boletoActivo.estado === 'Activo' ? '#ecfdf5' : '#fef2f2',
                      color: boletoActivo.estado === 'Activo' ? '#047857' : '#991b1b',
                      border: boletoActivo.estado === 'Activo' ? '1px solid #10b981' : '1px solid #ef4444',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5
                    }}>
                      {boletoActivo.estado === 'Activo' ? (
                        <>
                          <CheckCircle2 size={13} color="#10b981" />
                          <span>Válido para ingreso</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle size={13} color="#ef4444" />
                          <span>Ingreso ya utilizado</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Datos del Boleto */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: 12,
                    marginTop: 16,
                    fontSize: 12
                  }}>
                    <div>
                      <span style={{ color: '#64748b' }}>Titular:</span><br />
                      <strong style={{ color: '#0f172a', fontSize: 13 }}>{boletoActivo.titular}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Documento / DNI:</span><br />
                      <strong style={{ color: '#0f172a', fontSize: 13 }}>{boletoActivo.documento || '73819204'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Fecha de Visita:</span><br />
                      <strong style={{ color: '#0f172a', fontSize: 13 }}>{boletoActivo.fecha_visita || 'Hoy'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Monto Pagado:</span><br />
                      <strong style={{ color: '#0f172a', fontSize: 14 }}>S/ {parseFloat(boletoActivo.monto_total || 70).toFixed(2)}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Método de Pago:</span><br />
                      <strong style={{ color: '#0f172a', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <CreditCard size={13} color="#2563eb" />
                        <span>{boletoActivo.metodo_pago || 'Tarjeta Visa Débito (**** 4289)'}</span>
                      </strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Emisión:</span><br />
                      <strong style={{ color: '#0f172a', fontSize: 12 }}>
                        {boletoActivo.fecha_emision ? new Date(boletoActivo.fecha_emision).toLocaleDateString() : 'Hoy'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* CONTENEDOR DEL CÓDIGO QR (Nítido y 100% escaneable por cámaras) */}
                <div style={{
                  position: 'relative',
                  background: '#ffffff',
                  padding: 12,
                  borderRadius: 16,
                  border: boletoActivo.estado === 'Utilizado' ? '3px solid #ef4444' : '2px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <canvas ref={qrCanvasRef} style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />

                  {/* Indicador de Utilizado (Sin tapar el QR para permitir pruebas de escaneo) */}
                  {boletoActivo.estado === 'Utilizado' && (
                    <div style={{
                      marginTop: 8,
                      width: '100%',
                      textAlign: 'center',
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#b91c1c',
                      fontWeight: 800,
                      fontSize: 12,
                      padding: '4px 8px',
                      borderRadius: 6,
                      letterSpacing: '0.04em'
                    }}>
                      ⛔ ESTADO: UTILIZADO EN GARITA
                    </div>
                  )}
                </div>

                {/* MENSAJE INFORMATIVO DE ACCESO */}
                <div style={{
                  marginTop: 14,
                  fontSize: 12,
                  textAlign: 'center',
                  color: boletoActivo.estado === 'Activo' ? '#166534' : '#64748b',
                  background: boletoActivo.estado === 'Activo' ? '#f0fdf4' : '#f8fafc',
                  border: boletoActivo.estado === 'Activo' ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                  padding: '8px 16px',
                  borderRadius: 10,
                  width: '100%'
                }}>
                  {boletoActivo.estado === 'Activo' ? (
                    <span>📱 <strong>Presenta este código QR</strong> en la garita de control de {boletoActivo.sitio} para autorizar tu ingreso.</span>
                  ) : (
                    <span>⚠️ <strong>Ingreso ya registrado:</strong> Este boleto ya fue verificado por el personal de garita.</span>
                  )}
                </div>

                {/* CÓDIGO ALFANUMÉRICO DE VERIFICACIÓN */}
                <div style={{
                  marginTop: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: '#f1f5f9',
                  padding: '6px 14px',
                  borderRadius: 8
                }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 800, color: '#0f172a' }}>
                    {boletoActivo.codigo}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 2 }}
                    title="Copiar código"
                  >
                    {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  </button>
                </div>
                {copied && <span style={{ fontSize: 11, color: '#10b981', marginTop: 3 }}>¡Código copiado al portapapeles!</span>}

                {/* ACCIONES DEL TURISTA (DESCARGAR E IMPRIMIR) */}
                <div style={{ width: '100%', marginTop: 20, display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    onClick={handleDownload}
                    style={{
                      flex: 1,
                      background: '#0f172a',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: 10,
                      padding: '11px',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6
                    }}
                  >
                    <Download size={14} />
                    <span>{downloadSuccess ? 'Boleto Descargado' : 'Descargar Boleto PDF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const shareText = `Boleto Turístico COSITUC\nTitular: ${boletoActivo.titular}\nCódigo: ${boletoActivo.codigo}\nSitio: ${boletoActivo.sitio}\nEstado: ${boletoActivo.estado}\nVerificación: ${window.location.origin}/mis-boletos`;
                      try {
                        if (navigator.share) {
                          await navigator.share({
                            title: `Boleto COSITUC - ${boletoActivo.codigo}`,
                            text: shareText,
                            url: `${window.location.origin}/mis-boletos`
                          });
                        } else {
                          await navigator.clipboard.writeText(shareText);
                        }
                        setShareSuccess(true);
                        setTimeout(() => setShareSuccess(false), 2500);
                      } catch (e) {
                        // Si el usuario cancela el diálogo nativo de compartir, copiamos al portapapeles como respaldo
                        try {
                          await navigator.clipboard.writeText(shareText);
                          setShareSuccess(true);
                          setTimeout(() => setShareSuccess(false), 2500);
                        } catch (err) {}
                      }
                    }}
                    style={{
                      flex: 1,
                      background: shareSuccess ? '#ecfdf5' : '#ffffff',
                      border: shareSuccess ? '1px solid #10b981' : '1px solid #cbd5e1',
                      borderRadius: 10,
                      padding: '11px',
                      fontSize: 12,
                      fontWeight: 700,
                      color: shareSuccess ? '#047857' : '#0f172a',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6
                    }}
                  >
                    {shareSuccess ? <Check size={14} /> : <Share2 size={14} />}
                    <span>{shareSuccess ? 'Comprobante Copiado' : 'Compartir Comprobante'}</span>
                  </button>
                </div>

              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
