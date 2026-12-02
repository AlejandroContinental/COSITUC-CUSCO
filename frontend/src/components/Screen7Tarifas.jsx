import React, { useState } from 'react';
import { CositucLogo } from './CositucLogo';
import { TARIFAS_VIGENTES, AFOROS_SITIOS } from '../data/mockData';
import { 
  Landmark, 
  Clock, 
  Layers, 
  Percent, 
  Shield, 
  FileText, 
  Sliders, 
  Puzzle, 
  Search, 
  Filter, 
  Edit2, 
  Plus, 
  X, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle, 
  ExternalLink,
  Users
} from 'lucide-react';

export function Screen7Tarifas({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('tarifas'); // 'sitios' | 'garitas' | 'tarifas'
  const [searchTerm, setSearchTerm] = useState('');
  const [sitioFiltro, setSitioFiltro] = useState('Todos');
  const [tarifas, setTarifas] = useState(TARIFAS_VIGENTES);
  const [aforos, setAforos] = useState(AFOROS_SITIOS);
  const [sidebarSection, setSidebarSection] = useState('principal'); // 'principal' | 'horarios' | 'servicios' | 'descuentos' | 'roles' | 'politicas' | 'ayuda'
  const [modalAforos, setModalAforos] = useState(false);
  const [aforosDraft, setAforosDraft] = useState(AFOROS_SITIOS);

  // Modal Edición de Tarifa
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTarifa, setEditingTarifa] = useState(null);
  const [formSitio, setFormSitio] = useState('Machu Picchu');
  const [formTipo, setFormTipo] = useState('Nacional');
  const [formPrecio, setFormPrecio] = useState(64.00);

  const tarifasFiltradas = tarifas.filter(t => {
    const matchSearch = t.sitio.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        t.tipo_visitante.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSitio = sitioFiltro === 'Todos' || t.sitio === sitioFiltro;
    return matchSearch && matchSitio;
  });

  const abrirModalEditar = (tarifa) => {
    setEditingTarifa(tarifa);
    setFormSitio(tarifa.sitio);
    setFormTipo(tarifa.tipo_visitante);
    setFormPrecio(tarifa.precio);
    setModalOpen(true);
  };

  const abrirModalNuevo = () => {
    setEditingTarifa(null);
    setFormSitio('Machu Picchu');
    setFormTipo('Nacional');
    setFormPrecio(50.00);
    setModalOpen(true);
  };

  const guardarTarifa = (e) => {
    e.preventDefault();
    if (editingTarifa) {
      setTarifas(tarifas.map(t => t.id === editingTarifa.id ? { ...t, sitio: formSitio, tipo_visitante: formTipo, precio: parseFloat(formPrecio) } : t));
    } else {
      const nueva = {
        id: Date.now(),
        sitio: formSitio,
        tipo_visitante: formTipo,
        precio: parseFloat(formPrecio),
        vigencia_desde: '01/01/2026',
        vigencia_hasta: '31/12/2026'
      };
      setTarifas([nueva, ...tarifas]);
    }
    setModalOpen(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a' }}>
      {/* CONTENIDO CON MENÚ LATERAL Y TABLA */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 65px)' }}>
        {/* SIDEBAR IZQUIERDO */}
        <aside style={{
          width: 250,
          background: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0
        }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, paddingLeft: 8 }}>
              Gestión
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                onClick={() => setSidebarSection('principal')}
                style={{
                  background: sidebarSection === 'principal' ? '#f1f5f9' : 'none',
                  color: sidebarSection === 'principal' ? '#0f172a' : '#64748b',
                  fontWeight: sidebarSection === 'principal' ? 700 : 500,
                  fontSize: 13,
                  padding: '10px 14px',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                <Landmark size={16} color={sidebarSection === 'principal' ? '#2563eb' : 'currentColor'} />
                Sitios y Tarifas
              </button>
              <button
                type="button"
                onClick={() => setSidebarSection('horarios')}
                style={{
                  background: sidebarSection === 'horarios' ? '#f1f5f9' : 'none',
                  color: sidebarSection === 'horarios' ? '#0f172a' : '#64748b',
                  fontWeight: sidebarSection === 'horarios' ? 700 : 500,
                  fontSize: 13, padding: '8px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer'
                }}
              >
                <Clock size={16} color={sidebarSection === 'horarios' ? '#2563eb' : 'currentColor'} /> Horarios y Calendario
              </button>
              <button
                type="button"
                onClick={() => setSidebarSection('servicios')}
                style={{
                  background: sidebarSection === 'servicios' ? '#f1f5f9' : 'none',
                  color: sidebarSection === 'servicios' ? '#0f172a' : '#64748b',
                  fontWeight: sidebarSection === 'servicios' ? 700 : 500,
                  fontSize: 13, padding: '8px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer'
                }}
              >
                <Layers size={16} color={sidebarSection === 'servicios' ? '#2563eb' : 'currentColor'} /> Servicios
              </button>
              <button
                type="button"
                onClick={() => setSidebarSection('descuentos')}
                style={{
                  background: sidebarSection === 'descuentos' ? '#f1f5f9' : 'none',
                  color: sidebarSection === 'descuentos' ? '#0f172a' : '#64748b',
                  fontWeight: sidebarSection === 'descuentos' ? 700 : 500,
                  fontSize: 13, padding: '8px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer'
                }}
              >
                <Percent size={16} color={sidebarSection === 'descuentos' ? '#2563eb' : 'currentColor'} /> Descuentos y Promociones
              </button>
            </div>

            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '22px 0 10px', paddingLeft: 8 }}>
              Seguridad
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                onClick={() => setSidebarSection('roles')}
                style={{
                  background: sidebarSection === 'roles' ? '#f1f5f9' : 'none',
                  color: sidebarSection === 'roles' ? '#0f172a' : '#64748b',
                  fontWeight: sidebarSection === 'roles' ? 700 : 500,
                  fontSize: 13, padding: '8px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer'
                }}
              >
                <Shield size={16} color={sidebarSection === 'roles' ? '#2563eb' : 'currentColor'} /> Roles y Permisos
              </button>
              <button
                type="button"
                onClick={() => setSidebarSection('politicas')}
                style={{
                  background: sidebarSection === 'politicas' ? '#f1f5f9' : 'none',
                  color: sidebarSection === 'politicas' ? '#0f172a' : '#64748b',
                  fontWeight: sidebarSection === 'politicas' ? 700 : 500,
                  fontSize: 13, padding: '8px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer'
                }}
              >
                <FileText size={16} color={sidebarSection === 'politicas' ? '#2563eb' : 'currentColor'} /> Políticas de Acceso
              </button>
            </div>
          </div>

          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 14,
            fontSize: 12
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f172a' }}>
              <HelpCircle size={16} color="#64748b" />
              ¿Necesitas ayuda?
            </div>
            <a href="#ayuda" onClick={(e) => { e.preventDefault(); setSidebarSection('ayuda'); }} style={{ color: '#2563eb', fontWeight: 600, marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
              Centro de ayuda <ExternalLink size={12} />
            </a>
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main style={{ flex: 1, padding: '24px 28px', overflowY: 'auto' }}>
          {sidebarSection !== 'principal' ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>
                    {sidebarSection === 'horarios' && 'Horarios y Calendario de Atención'}
                    {sidebarSection === 'servicios' && 'Servicios y Circuitos Turísticos'}
                    {sidebarSection === 'descuentos' && 'Descuentos y Tarifas Promocionales'}
                    {sidebarSection === 'roles' && 'Roles y Permisos sobre Tarifario'}
                    {sidebarSection === 'politicas' && 'Políticas de Acceso y Reembolso'}
                    {sidebarSection === 'ayuda' && 'Centro de Ayuda Tarifaria COSITUC'}
                  </h1>
                  <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>
                    Normativa vigente del Boleto Turístico del Cusco (BTC).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarSection('principal')}
                  style={{ background: '#0f172a', color: '#ffffff', padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                  Volver a Tarifas
                </button>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, fontSize: 13, lineHeight: 1.65, color: '#334155' }}>
                {sidebarSection === 'horarios' && (
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    <li><strong>Sacsayhuamán, Qenqo, Puka Pukara y Tambomachay:</strong> Lunes a Domingo de 07:00 a 18:00 hrs.</li>
                    <li><strong>Parque Arqueológico de Pisac y Ollantaytambo:</strong> Lunes a Domingo de 07:00 a 17:30 hrs.</li>
                    <li><strong>Museos del Centro Histórico (Qorikancha / Regional / Arte Popular):</strong> Lunes a Sábado de 08:00 a 17:00 hrs.</li>
                  </ul>
                )}
                {sidebarSection === 'servicios' && (
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    <li><strong>Boleto Turístico Integral (BTCI):</strong> Acceso a los 16 atractivos por 10 días calendario.</li>
                    <li><strong>Circuito I — Parque Sacsayhuamán:</strong> Sacsayhuamán, Qenqo, Puka Pukara y Tambomachay (1 día).</li>
                    <li><strong>Circuito III — Valle Sagrado:</strong> Pisac, Ollantaytambo, Chinchero y Moray (2 días).</li>
                  </ul>
                )}
                {sidebarSection === 'descuentos' && (
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    <li><strong>Estudiantes Universitarios (Carnet vigente / ISIC):</strong> 50% de descuento sobre la tarifa general.</li>
                    <li><strong>Menores de 10 años:</strong> Ingreso gratuito presentando DNI o pasaporte en garita.</li>
                    <li><strong>Residentes Cusqueños:</strong> Tarifa promocional nacional con presentación de DNI domiciliado.</li>
                  </ul>
                )}
                {sidebarSection === 'roles' && (
                  <p style={{ margin: 0 }}>Solo los usuarios con rol <strong>Administrador General</strong> tienen permiso para crear, editar tarifas o modificar los límites de capacidad de carga ambiental por sitio.</p>
                )}
                {sidebarSection === 'politicas' && (
                  <p style={{ margin: 0 }}>Todo boleto emitido es personal e intransferible, cuenta con un código QR único de un solo uso por sitio arqueológico y no admite reingreso una vez marcado como Utilizado en garita.</p>
                )}
                {sidebarSection === 'ayuda' && (
                  <p style={{ margin: 0 }}>Para actualización oficial de tarifas aprobadas por Directorio COSITUC, adjunte la Resolución Directoral correspondiente en el módulo de Gerencia.</p>
                )}
              </div>
            </div>
          ) : (
            <>
          {/* TÍTULO Y BOTÓN NUEVA TARIFA */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Sitios y Tarifas</h1>
              <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>
                Configura los sitios disponibles, garitas de control y tarifas vigentes.
              </p>
            </div>

            <button
              type="button"
              onClick={abrirModalNuevo}
              style={{
                background: '#334155',
                color: '#ffffff',
                padding: '10px 18px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
              onMouseOut={(e) => e.currentTarget.style.background = '#334155'}
            >
              <Plus size={16} />
              + Nueva tarifa
            </button>
          </div>

          {/* TABS SUPERIORES */}
          <div style={{
            display: 'flex',
            gap: 8,
            borderBottom: '1px solid #e2e8f0',
            marginBottom: 20
          }}>
            <button
              type="button"
              onClick={() => setActiveTab('sitios')}
              style={{
                padding: '10px 16px',
                fontWeight: 600,
                fontSize: 14,
                background: 'none',
                color: activeTab === 'sitios' ? '#0f172a' : '#64748b',
                borderBottom: activeTab === 'sitios' ? '2px solid #0f172a' : 'none'
              }}
            >
              Sitios arqueológicos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('garitas')}
              style={{
                padding: '10px 16px',
                fontWeight: 600,
                fontSize: 14,
                background: 'none',
                color: activeTab === 'garitas' ? '#0f172a' : '#64748b',
                borderBottom: activeTab === 'garitas' ? '2px solid #0f172a' : 'none'
              }}
            >
              Garitas de control
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tarifas')}
              style={{
                padding: '10px 16px',
                fontWeight: 700,
                fontSize: 14,
                background: 'none',
                color: activeTab === 'tarifas' ? '#0f172a' : '#64748b',
                borderBottom: activeTab === 'tarifas' ? '2px solid #0f172a' : 'none'
              }}
            >
              Tarifas vigentes
            </button>
          </div>

          {/* BARRA DE BÚSQUEDA Y FILTRO */}
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: '12px 16px',
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            marginBottom: 20
          }}>
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: '0 10px'
            }}>
              <Search size={16} color="#94a3b8" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por sitio o tipo de visitante..."
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: '8px 10px',
                  fontSize: 13,
                  width: '100%'
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Sitio:</span>
              <select
                value={sitioFiltro}
                onChange={(e) => setSitioFiltro(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
              >
                <option value="Todos">Todos</option>
                <option value="Machu Picchu">Machu Picchu</option>
                <option value="Ollantaytambo">Ollantaytambo</option>
                <option value="Pisac">Pisac</option>
                <option value="Moray">Moray</option>
                <option value="Sacsayhuamán">Sacsayhuamán</option>
              </select>
            </div>
          </div>

          {/* TABLA DE TARIFAS VIGENTES */}
          <div style={{
            background: '#ffffff',
            borderRadius: 14,
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
            marginBottom: 28
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Sitio</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Tipo de visitante</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Precio (S/.)</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Vigencia desde</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Vigencia hasta</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tarifasFiltradas.map((t) => (
                  <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0f172a' }}>{t.sitio}</td>
                    <td style={{ padding: '12px 16px', color: '#475569' }}>{t.tipo_visitante}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0f172a' }}>
                      S/ {t.precio.toFixed(2)}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#64748b' }}>{t.vigencia_desde}</td>
                    <td style={{ padding: '12px 16px', color: '#64748b' }}>{t.vigencia_hasta}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => abrirModalEditar(t)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#2563eb',
                          fontSize: 12,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          cursor: 'pointer'
                        }}
                      >
                        <Edit2 size={14} />
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Paginación */}
            <div style={{
              padding: '12px 16px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 12,
              color: '#64748b'
            }}>
              <div>Mostrando 1 a {tarifasFiltradas.length} de 27 tarifas</div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button type="button" style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 4, padding: 4 }}>
                  <ChevronLeft size={14} />
                </button>
                <span style={{ fontWeight: 700, color: '#0f172a', padding: '0 6px' }}>1</span>
                <span style={{ padding: '0 6px' }}>2</span>
                <span style={{ padding: '0 6px' }}>3</span>
                <button type="button" style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 4, padding: 4 }}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* SECCIÓN INFERIOR: AFORO MÁXIMO CONFIGURADO POR SITIO */}
          <div style={{
            background: '#ffffff',
            borderRadius: 14,
            border: '1px solid #e2e8f0',
            padding: '22px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={18} color="#2563eb" />
                <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                  Aforo máximo configurado por sitio
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAforosDraft(aforos.map(a => ({ ...a })));
                  setModalAforos(true);
                }}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 8,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#334155',
                  cursor: 'pointer'
                }}
              >
                Gestionar aforos
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
              {aforos.map((item) => (
                <div key={item.sitio} style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: '16px 14px',
                  textAlign: 'center'
                }}>
                  <div style={{ width: 36, height: 36, margin: '0 auto 8px', background: '#ffffff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0' }}>
                    <Landmark size={20} color="#475569" />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{item.sitio}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#2563eb', marginTop: 4 }}>
                    {item.aforo.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>personas por día</div>
                </div>
              ))}
            </div>
          </div>
            </>
          )}
        </main>
      </div>

      {/* MODAL GESTIONAR AFOROS */}
      {modalAforos && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: 16
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: 24,
            width: 460,
            maxWidth: '95%',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Configurar Aforos Máximos Diarios
              </h3>
              <button type="button" onClick={() => setModalAforos(false)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto' }}>
              {aforosDraft.map((item, idx) => (
                <div key={item.sitio} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '8px 10px', background: '#f8fafc', borderRadius: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{item.sitio}</span>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={item.aforo}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10) || 0;
                      setAforosDraft(prev => prev.map((x, i) => i === idx ? { ...x, aforo: val } : x));
                    }}
                    style={{ width: 110, padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, fontWeight: 700, textAlign: 'right' }}
                  />
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 18 }}>
              <button
                type="button"
                onClick={() => setModalAforos(false)}
                style={{ padding: '10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setAforos(aforosDraft);
                  setModalAforos(false);
                }}
                style={{ padding: '10px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#ffffff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
              >
                Guardar Aforos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL NUEVA / EDITAR TARIFA */}
      {modalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: 24,
            width: 420,
            maxWidth: '90%',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a' }}>
                {editingTarifa ? 'Editar Tarifa' : 'Nueva Tarifa'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarTarifa}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Sitio Arqueológico
                </label>
                <select
                  value={formSitio}
                  onChange={(e) => setFormSitio(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                >
                  <option value="Machu Picchu">Machu Picchu</option>
                  <option value="Ollantaytambo">Ollantaytambo</option>
                  <option value="Pisac">Pisac</option>
                  <option value="Moray">Moray</option>
                  <option value="Sacsayhuamán">Sacsayhuamán</option>
                  <option value="Chinchero">Chinchero</option>
                  <option value="Salineras">Salineras</option>
                </select>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Tipo de visitante
                </label>
                <select
                  value={formTipo}
                  onChange={(e) => setFormTipo(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                >
                  <option value="Nacional">Nacional</option>
                  <option value="Extranjero">Extranjero</option>
                  <option value="Estudiante">Estudiante</option>
                </select>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                  Precio en Soles (S/.)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formPrecio}
                  onChange={(e) => setFormPrecio(e.target.value)}
                  required
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 14, fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', fontSize: 13, fontWeight: 600 }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px', borderRadius: 8, border: 'none', background: '#334155', color: '#ffffff', fontSize: 13, fontWeight: 700 }}
                >
                  Guardar Tarifa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
