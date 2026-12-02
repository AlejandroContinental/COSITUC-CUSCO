import React, { useState } from 'react';
import { CositucLogo, SiteIllustration } from './CositucLogo';
import { SITIOS_CATALOGO } from '../data/mockData';
import { ShoppingCart, Globe, Lock, ShieldCheck, Info, Plus, Minus, Calendar, User, CreditCard, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export function Screen2Portal({ onNavigate, userRole, onEmitirBoleto }) {
  const [selectedSites, setSelectedSites] = useState(['sacsayhuaman']);
  const [nombre, setNombre] = useState(userRole?.nombre || 'Alejandro Zavala');
  const [documento, setDocumento] = useState(userRole?.documento || '73819204');
  const [nacionalidad, setNacionalidad] = useState('Peruana');
  const [tipoVisitante, setTipoVisitante] = useState('Nacional');
  const [numVisitantes, setNumVisitantes] = useState(1);
  const [fechaVisita, setFechaVisita] = useState(new Date().toISOString().split('T')[0]);
  const [metodoPago, setMetodoPago] = useState('Tarjeta Visa (Débito)');
  const [lang, setLang] = useState('ES');
  const [procesando, setProcesando] = useState(false);
  const [pasoProceso, setPasoProceso] = useState('');
  const [errors, setErrors] = useState({});

  // Alternar selección de sitios
  const toggleSite = (siteId) => {
    if (selectedSites.includes(siteId)) {
      if (selectedSites.length > 1) {
        setSelectedSites(selectedSites.filter(id => id !== siteId));
      }
    } else {
      setSelectedSites([...selectedSites, siteId]);
    }
  };

  // Cálculo de totales
  const sitiosDetalle = SITIOS_CATALOGO.filter(s => selectedSites.includes(s.id));
  const subtotal = sitiosDetalle.reduce((acc, site) => {
    const unitPrice = site.precios[tipoVisitante] || site.precios.Nacional;
    return acc + (unitPrice * numVisitantes);
  }, 0);
  const descuento = 0.00;
  const total = subtotal - descuento;

  const handlePagar = () => {
    const newErrors = {};
    if (!nombre.trim()) {
      newErrors.nombre = 'El nombre completo del titular es obligatorio.';
    }
    if (!documento.trim()) {
      newErrors.documento = 'El documento de identidad (DNI o Pasaporte) es obligatorio.';
    } else if (documento.trim().length < 6) {
      newErrors.documento = 'El documento debe tener al menos 6 caracteres válidos.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setProcesando(true);
    setPasoProceso('1/2 Verificando pasarela de pago...');

    setTimeout(() => {
      setPasoProceso('2/2 Generando Boletos y QR de seguridad...');
      // Lanzar efecto de confetti celebratorio
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        console.log('confetti trigger', e);
      }

      setTimeout(() => {
        const sitioPrincipal = sitiosDetalle[0] ? sitiosDetalle[0].nombre : 'Sacsayhuamán';
        const fechaFormateada = fechaVisita.split('-').reverse().join('/');

        onEmitirBoleto({
          sitio: sitioPrincipal,
          tipo_visitante: tipoVisitante,
          cantidad: numVisitantes,
          titular: nombre,
          documento: documento,
          nacionalidad: nacionalidad,
          fecha_visita: fechaFormateada,
          monto_total: total,
          metodo_pago: metodoPago
        });

        setProcesando(false);
        setPasoProceso('');
        onNavigate(3); // Navegar a Mis Boletos
      }, 700);
    }, 700);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a' }}>
      {/* CONTENIDO PRINCIPAL EN 2 COLUMNAS */}
      <main style={{
        maxWidth: 1240,
        margin: '28px auto',
        padding: '0 20px',
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: 28,
        alignItems: 'start'
      }}>
        {/* COLUMNA IZQUIERDA: HERO + CATÁLOGO + FORMULARIO */}
        <div>
          {/* HERO BANNER */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid #e2e8f0',
            padding: '32px 36px',
            display: 'grid',
            gridTemplateColumns: '1fr 1.3fr',
            gap: 24,
            alignItems: 'center',
            marginBottom: 32,
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg viewBox="0 0 300 170" width="100%" height="auto" fill="none">
                <path d="M20 150 L90 60 L140 100 L190 30 L240 90 L290 150 Z" stroke="#64748b" strokeWidth="2" fill="#f8fafc" strokeLinejoin="round" />
                <path d="M100 115 L115 95 L145 95 L155 115 Z" stroke="#94a3b8" strokeWidth="1.5" fill="#ffffff" />
                <path d="M170 70 L185 50 L205 50 L215 70 Z" stroke="#94a3b8" strokeWidth="1.5" fill="#ffffff" />
                <line x1="10" y1="150" x2="295" y2="150" stroke="#cbd5e1" strokeWidth="2" />
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>
                Compra tu Boleto Turístico del Cusco
              </h1>
              <p style={{ color: '#475569', fontSize: 15, marginTop: 10, lineHeight: 1.5 }}>
                Explora nuestra historia, cultura y paisajes únicos. Elige tus sitios arqueológicos y asegura tu ingreso.
              </p>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('catalogo-sitios');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                style={{
                  marginTop: 18,
                  background: '#334155',
                  color: '#ffffff',
                  padding: '10px 18px',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8
                }}
                onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
                onMouseOut={(e) => e.currentTarget.style.background = '#334155'}
              >
                Ver sitios arqueológicos →
              </button>
            </div>
          </div>

          {/* CATÁLOGO DE SITIOS */}
          <div id="catalogo-sitios" style={{ marginBottom: 36 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563eb' }} />
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>Elige tus sitios arqueológicos</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              {SITIOS_CATALOGO.map((sitio) => {
                const isSelected = selectedSites.includes(sitio.id);
                const precioMostrado = sitio.precios[tipoVisitante] || sitio.precios.Nacional;

                return (
                  <div
                    key={sitio.id}
                    onClick={() => toggleSite(sitio.id)}
                    style={{
                      background: '#ffffff',
                      borderRadius: 16,
                      border: isSelected ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      padding: '18px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 8px 16px -4px rgba(37, 99, 235, 0.15)' : '0 2px 4px rgba(0,0,0,0.03)',
                      transition: 'all 0.2s ease',
                      position: 'relative'
                    }}
                  >
                    {isSelected && (
                      <div style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        background: '#2563eb',
                        color: '#ffffff',
                        borderRadius: '50%',
                        width: 22,
                        height: 22,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <CheckCircle size={14} />
                      </div>
                    )}

                    <div style={{ height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <SiteIllustration type={sitio.icono} height={70} />
                    </div>

                    <div style={{ marginTop: 12 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', textAlign: 'center' }}>
                        {sitio.nombre}
                      </h3>
                      <p style={{
                        color: '#64748b',
                        fontSize: 12,
                        marginTop: 4,
                        textAlign: 'center',
                        minHeight: 34,
                        lineHeight: 1.4
                      }}>
                        {sitio.descripcion}
                      </p>
                      <div style={{ textAlign: 'center', marginTop: 8, fontSize: 13, fontWeight: 700, color: '#2563eb' }}>
                        S/ {precioMostrado.toFixed(2)} por pers.
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSite(sitio.id);
                      }}
                      style={{
                        marginTop: 14,
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 600,
                        background: isSelected ? '#2563eb' : '#f1f5f9',
                        color: isSelected ? '#ffffff' : '#334155',
                        border: isSelected ? 'none' : '1px solid #cbd5e1'
                      }}
                    >
                      {isSelected ? 'Seleccionado' : 'Seleccionar'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FORMULARIO: DATOS DEL VISITANTE Y VISITA */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid #e2e8f0',
            padding: '24px 28px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2563eb' }} />
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>Datos del visitante y visita</h2>
            </div>

            {/* FILA 1: DATOS PERSONALES DEL TITULAR (3 COLUMNAS PERFECTAMENTE ALINEADAS) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, marginBottom: 12 }}>
              {/* Nombre Completo */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', height: 20, display: 'flex', alignItems: 'center', marginBottom: 6, whiteSpace: 'nowrap' }}>
                  Nombre completo del titular
                </label>
                <div style={{
                  height: 44,
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  border: `1px solid ${errors.nombre ? '#ef4444' : '#cbd5e1'}`,
                  borderRadius: 10,
                  padding: '0 12px',
                  background: errors.nombre ? '#fef2f2' : '#ffffff',
                  transition: 'border 0.2s'
                }}>
                  <User size={16} color={errors.nombre ? '#ef4444' : '#94a3b8'} style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (errors.nombre) setErrors({ ...errors, nombre: null });
                    }}
                    placeholder="Ej. Juan Pérez Quispe"
                    style={{ border: 'none', outline: 'none', height: '100%', padding: '0 8px', width: '100%', fontSize: 14, background: 'transparent', color: '#0f172a' }}
                  />
                </div>
                <div style={{ minHeight: 20, marginTop: 4 }}>
                  {errors.nombre && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#dc2626', fontSize: 11, fontWeight: 600 }}>
                      <AlertCircle size={12} style={{ flexShrink: 0 }} />
                      <span>{errors.nombre}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Documento de Identidad */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', height: 20, display: 'flex', alignItems: 'center', marginBottom: 6, whiteSpace: 'nowrap' }}>
                  Documento (DNI o Pasaporte)
                </label>
                <div style={{
                  height: 44,
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  border: `1px solid ${errors.documento ? '#ef4444' : '#cbd5e1'}`,
                  borderRadius: 10,
                  padding: '0 12px',
                  background: errors.documento ? '#fef2f2' : '#ffffff',
                  transition: 'border 0.2s'
                }}>
                  <CreditCard size={16} color={errors.documento ? '#ef4444' : '#94a3b8'} style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    value={documento}
                    onChange={(e) => {
                      setDocumento(e.target.value);
                      if (errors.documento) setErrors({ ...errors, documento: null });
                    }}
                    placeholder="Ej. 45871234"
                    style={{ border: 'none', outline: 'none', height: '100%', padding: '0 8px', width: '100%', fontSize: 14, background: 'transparent', color: '#0f172a' }}
                  />
                </div>
                <div style={{ minHeight: 20, marginTop: 4 }}>
                  {errors.documento && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#dc2626', fontSize: 11, fontWeight: 600 }}>
                      <AlertCircle size={12} style={{ flexShrink: 0 }} />
                      <span>{errors.documento}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Nacionalidad */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', height: 20, display: 'flex', alignItems: 'center', marginBottom: 6, whiteSpace: 'nowrap' }}>
                  Nacionalidad
                </label>
                <select
                  value={nacionalidad}
                  onChange={(e) => {
                    setNacionalidad(e.target.value);
                    if (e.target.value === 'Peruana') setTipoVisitante('Nacional');
                    else setTipoVisitante('Extranjero');
                  }}
                  style={{
                    height: 44,
                    boxSizing: 'border-box',
                    width: '100%',
                    padding: '0 12px',
                    borderRadius: 10,
                    border: '1px solid #cbd5e1',
                    fontSize: 14,
                    background: '#ffffff',
                    color: '#0f172a',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Peruana">Peruana (Nacional)</option>
                  <option value="Extranjera">Extranjero (América/Europa/Asia)</option>
                  <option value="Comunidad Andina">Comunidad Andina (CAN)</option>
                </select>
                <div style={{ minHeight: 20, marginTop: 4 }} />
              </div>
            </div>

            {/* FILA 2: DATOS DE LA VISITA (3 COLUMNAS PERFECTAMENTE ALINEADAS) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
              {/* Tipo de Visitante */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', height: 20, display: 'flex', alignItems: 'center', marginBottom: 6, whiteSpace: 'nowrap' }}>
                  Tipo de visitante
                </label>
                <select
                  value={tipoVisitante}
                  onChange={(e) => setTipoVisitante(e.target.value)}
                  style={{
                    height: 44,
                    boxSizing: 'border-box',
                    width: '100%',
                    padding: '0 12px',
                    borderRadius: 10,
                    border: '1px solid #cbd5e1',
                    fontSize: 14,
                    background: '#ffffff',
                    color: '#0f172a',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Nacional">Adulto Nacional</option>
                  <option value="Extranjero">Adulto Extranjero</option>
                  <option value="Estudiante">Estudiante Universitario / Escolar</option>
                </select>
              </div>

              {/* Contador de Visitantes */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', height: 20, display: 'flex', alignItems: 'center', marginBottom: 6, whiteSpace: 'nowrap' }}>
                  Número de visitantes
                </label>
                <div style={{
                  height: 44,
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  border: '1px solid #cbd5e1',
                  borderRadius: 10,
                  padding: '0 12px',
                  background: '#ffffff'
                }}>
                  <button
                    type="button"
                    onClick={() => setNumVisitantes(Math.max(1, numVisitantes - 1))}
                    style={{ background: '#f1f5f9', border: 'none', borderRadius: 6, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <Minus size={14} color="#334155" />
                  </button>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{numVisitantes}</span>
                  <button
                    type="button"
                    onClick={() => setNumVisitantes(numVisitantes + 1)}
                    style={{ background: '#f1f5f9', border: 'none', borderRadius: 6, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <Plus size={14} color="#334155" />
                  </button>
                </div>
              </div>

              {/* Selector de Fecha de Visita */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', height: 20, display: 'flex', alignItems: 'center', marginBottom: 6, whiteSpace: 'nowrap' }}>
                  Fecha de visita
                </label>
                <div style={{
                  height: 44,
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  border: '1px solid #cbd5e1',
                  borderRadius: 10,
                  padding: '0 12px',
                  background: '#ffffff'
                }}>
                  <Calendar size={16} color="#94a3b8" style={{ flexShrink: 0 }} />
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={fechaVisita}
                    onChange={(e) => setFechaVisita(e.target.value)}
                    style={{ border: 'none', outline: 'none', height: '100%', padding: '0 8px', width: '100%', fontSize: 14, background: 'transparent', color: '#0f172a' }}
                  />
                </div>
              </div>
            </div>

            {/* Aviso informativo de correo */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '10px 14px',
              marginTop: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              color: '#475569'
            }}>
              <Info size={16} color="#2563eb" style={{ flexShrink: 0 }} />
              Recibirás tu boleto con código QR en tu correo electrónico de forma instantánea.
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: RESUMEN DE COMPRA */}
        <aside style={{
          background: '#ffffff',
          borderRadius: 20,
          border: '1px solid #e2e8f0',
          padding: 24,
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)',
          position: 'sticky',
          top: 110
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #f1f5f9' }}>
            <ShoppingCart size={20} color="#0f172a" />
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>Resumen de compra</h2>
          </div>

          {selectedSites.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: '#64748b' }}>
              <div style={{ width: 48, height: 48, margin: '0 auto 12px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                🎟️
              </div>
              <p style={{ fontWeight: 600, fontSize: 14 }}>Aún no has seleccionado ningún sitio.</p>
              <p style={{ fontSize: 12, marginTop: 4 }}>Selecciona uno o más sitios para ver tu resumen de compra.</p>
            </div>
          ) : (
            <div>
              {/* Lista de sitios elegidos */}
              <div style={{ marginBottom: 18 }}>
                {sitiosDetalle.map(sitio => {
                  const precioUnitario = sitio.precios[tipoVisitante] || sitio.precios.Nacional;
                  const totalSitio = precioUnitario * numVisitantes;

                  return (
                    <div key={sitio.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{sitio.nombre}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          {numVisitantes} × S/ {precioUnitario.toFixed(2)} ({tipoVisitante})
                        </div>
                      </div>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>
                        S/ {totalSitio.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14, marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#475569', marginBottom: 6 }}>
                  <span>Subtotal ({selectedSites.length} {selectedSites.length === 1 ? 'sitio' : 'sitios'})</span>
                  <span>S/ {subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#475569', marginBottom: 12 }}>
                  <span>Descuento</span>
                  <span>S/ {descuento.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800, color: '#0f172a', paddingTop: 8, borderTop: '1px dashed #cbd5e1' }}>
                  <span>Total a pagar</span>
                  <span>S/ {total.toFixed(2)}</span>
                </div>
              </div>

              {/* Selector de Método de Pago */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 13, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 8 }}>
                  Forma de Pago
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: metodoPago.includes('Visa') ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    background: metodoPago.includes('Visa') ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#0f172a'
                  }}>
                    <input
                      type="radio"
                      name="metodoPago"
                      value="Tarjeta Visa (Débito)"
                      checked={metodoPago === 'Tarjeta Visa (Débito)'}
                      onChange={(e) => setMetodoPago(e.target.value)}
                    />
                    <CreditCard size={16} color="#2563eb" />
                    <span>Tarjeta Visa / Mastercard</span>
                  </label>

                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: metodoPago.includes('Yape') ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    background: metodoPago.includes('Yape') ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#0f172a'
                  }}>
                    <input
                      type="radio"
                      name="metodoPago"
                      value="Billetera Digital Yape"
                      checked={metodoPago === 'Billetera Digital Yape'}
                      onChange={(e) => setMetodoPago(e.target.value)}
                    />
                    <span style={{ fontSize: 14 }}>📱</span>
                    <span>Billetera Digital (Yape / Plin)</span>
                  </label>
                </div>
              </div>

              {/* Badge Compra 100% segura */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: '12px 14px',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}>
                <ShieldCheck size={20} color="#10b981" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Compra 100% segura</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Tus datos están protegidos y tu pago es seguro.</div>
                </div>
              </div>

              {/* Botón Pagar y Generar QR */}
              <button
                type="button"
                disabled={procesando}
                onClick={handlePagar}
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  background: procesando ? '#1e293b' : '#0f172a',
                  color: '#ffffff',
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  cursor: procesando ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s',
                  opacity: procesando ? 0.9 : 1
                }}
                onMouseOver={(e) => {
                  if (!procesando) e.currentTarget.style.background = '#1e293b';
                }}
                onMouseOut={(e) => {
                  if (!procesando) e.currentTarget.style.background = '#0f172a';
                }}
              >
                {procesando ? (
                  <>
                    <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>{pasoProceso || 'Generando Boletos y QR...'}</span>
                  </>
                ) : (
                  <>
                    <Lock size={16} />
                    <span>Pagar y generar QR</span>
                  </>
                )}
              </button>

              <div style={{ textAlign: 'center', fontSize: 11, color: '#64748b', marginTop: 10 }}>
                ℹ Generarás un código QR único por cada visitante.
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
