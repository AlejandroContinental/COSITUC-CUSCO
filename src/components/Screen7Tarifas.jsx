import React, { useState } from 'react';
import { CositucLogo } from './CositucLogo';
import { TARIFAS_VIGENTES, AFOROS_SITIOS } from '../data/mockData';
import { 
  Landmark, 
  Clock, 
  Layers, 
  Percent, 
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
  Users,
  Save
} from 'lucide-react';

const CONFIGURACION_DEMO_KEY = 'sitre_configuracion_tarifas_demo';
const AREAS_HORARIO = [
  'Sacsayhuamán, Qenqo, Puka Pukara y Tambomachay',
  'Pisac y Ollantaytambo',
  'Museos del Centro Histórico'
];
const DIAS_HORARIO = ['Lunes a domingo', 'Lunes a sábado', 'Lunes a viernes', 'Sábados, domingos y feriados'];
const SERVICIOS_OPCIONES = [
  'Boleto Turístico Integral (BTCI)',
  'Circuito I — Parque Sacsayhuamán',
  'Circuito II — Ciudad y Valle Sur',
  'Circuito III — Valle Sagrado',
  'Circuito IV — Valle Sur'
];
const BENEFICIARIOS_DESCUENTO = [
  'Estudiantes Universitarios',
  'Menores de 10 años',
  'Residentes Cusqueños',
  'Adultos mayores',
  'Personas con discapacidad',
  'Otro'
];
const CONDICIONES_DESCUENTO = [
  'Carnet vigente / ISIC',
  'Presentar DNI o pasaporte',
  'DNI domiciliado en Cusco',
  'Documento de identidad vigente',
  'Acreditación correspondiente'
];
const TIPOS_BENEFICIO = ['porcentaje', 'monto', 'tarifa'];
const CONFIGURACION_DEMO_INICIAL = {
  horarios: [
    { id: 'horario-1', area: 'Sacsayhuamán, Qenqo, Puka Pukara y Tambomachay', dias: 'Lunes a domingo', apertura: '07:00', cierre: '18:00' },
    { id: 'horario-2', area: 'Pisac y Ollantaytambo', dias: 'Lunes a domingo', apertura: '07:00', cierre: '17:30' },
    { id: 'horario-3', area: 'Museos del Centro Histórico', dias: 'Lunes a sábado', apertura: '08:00', cierre: '17:00' }
  ],
  servicios: [
    { id: 'servicio-1', nombre: 'Boleto Turístico Integral (BTCI)', detalle: 'Acceso a los 16 atractivos por 10 días calendario.' },
    { id: 'servicio-2', nombre: 'Circuito I — Parque Sacsayhuamán', detalle: 'Sacsayhuamán, Qenqo, Puka Pukara y Tambomachay (1 día).' },
    { id: 'servicio-3', nombre: 'Circuito III — Valle Sagrado', detalle: 'Pisac, Ollantaytambo, Chinchero y Moray (2 días).' }
  ],
  descuentos: [
    { id: 'descuento-1', nombre: 'Estudiantes Universitarios', condicion: 'Carnet vigente / ISIC', tipoBeneficio: 'porcentaje', valor: 50 },
    { id: 'descuento-2', nombre: 'Menores de 10 años', condicion: 'Presentar DNI o pasaporte', tipoBeneficio: 'porcentaje', valor: 100 },
    { id: 'descuento-3', nombre: 'Residentes Cusqueños', condicion: 'DNI domiciliado en Cusco', tipoBeneficio: 'tarifa', valor: '' }
  ]
};
const inputDemoStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '9px 10px',
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  fontSize: 13,
  color: '#0f172a',
  background: '#ffffff'
};
const labelDemoStyle = {
  display: 'block',
  marginBottom: 5,
  fontSize: 11,
  fontWeight: 700,
  color: '#64748b'
};

const cargarConfiguracionDemo = () => {
  try {
    const guardada = JSON.parse(localStorage.getItem(CONFIGURACION_DEMO_KEY) || '{}');
    const descuentos = Array.isArray(guardada.descuentos)
      ? guardada.descuentos.map((descuento, index) => {
        if (descuento.tipoBeneficio && descuento.valor !== undefined) return descuento;
        const beneficioAnterior = String(descuento.beneficio || '');
        const porcentaje = beneficioAnterior.match(/(\d+(?:[.,]\d+)?)\s*%/);
        const ingresoGratuito = /gratuito|gratis/i.test(beneficioAnterior);
        return {
          ...descuento,
          id: descuento.id || `descuento-${index + 1}`,
          tipoBeneficio: porcentaje || ingresoGratuito ? 'porcentaje' : 'tarifa',
          valor: porcentaje ? Number(porcentaje[1].replace(',', '.')) : (ingresoGratuito ? 100 : '')
        };
      })
      : CONFIGURACION_DEMO_INICIAL.descuentos;
    return {
      horarios: Array.isArray(guardada.horarios) ? guardada.horarios : CONFIGURACION_DEMO_INICIAL.horarios,
      servicios: Array.isArray(guardada.servicios) ? guardada.servicios : CONFIGURACION_DEMO_INICIAL.servicios,
      descuentos
    };
  } catch (error) {
    console.warn('No se pudo leer la configuración demostrativa local:', error);
    return CONFIGURACION_DEMO_INICIAL;
  }
};

export function Screen7Tarifas({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('tarifas'); // 'sitios' | 'garitas' | 'tarifas'
  const [searchTerm, setSearchTerm] = useState('');
  const [sitioFiltro, setSitioFiltro] = useState('Todos');
  const [tarifas, setTarifas] = useState(TARIFAS_VIGENTES);
  const [aforos, setAforos] = useState(AFOROS_SITIOS);
  const [sidebarSection, setSidebarSection] = useState('principal'); // 'principal' | 'horarios' | 'servicios' | 'descuentos' | 'ayuda'
  const [modalAforos, setModalAforos] = useState(false);
  const [aforosDraft, setAforosDraft] = useState(AFOROS_SITIOS);
  const [configuracionDemo, setConfiguracionDemo] = useState(cargarConfiguracionDemo);
  const [mensajeConfiguracion, setMensajeConfiguracion] = useState('');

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

  const actualizarElementoDemo = (seccion, id, campo, valor) => {
    setConfiguracionDemo(prev => ({
      ...prev,
      [seccion]: prev[seccion].map(item => item.id === id ? { ...item, [campo]: valor } : item)
    }));
    setMensajeConfiguracion('');
  };

  const guardarConfiguracionDemo = (seccion, campos) => {
    const items = configuracionDemo[seccion];
    if (items.some(item => campos.some(campo => item[campo] === undefined || item[campo] === null || String(item[campo]).trim() === ''))) {
      setMensajeConfiguracion('Completa todos los campos antes de guardar.');
      return;
    }
    if (seccion === 'descuentos' && items.some(item => {
      const valor = Number(item.valor);
      return !Number.isFinite(valor) || valor < 0 || (item.tipoBeneficio === 'porcentaje' && valor > 100);
    })) {
      setMensajeConfiguracion('Ingresa un valor numérico válido para cada beneficio.');
      return;
    }

    try {
      const datosGuardados = JSON.parse(localStorage.getItem(CONFIGURACION_DEMO_KEY) || '{}');
      const guardada = datosGuardados && typeof datosGuardados === 'object' && !Array.isArray(datosGuardados)
        ? datosGuardados
        : {};
      localStorage.setItem(CONFIGURACION_DEMO_KEY, JSON.stringify({
        ...guardada,
        [seccion]: items
      }));
      setMensajeConfiguracion('Cambios guardados correctamente.');
    } catch (error) {
      console.error('No se pudo guardar la configuración:', error);
      setMensajeConfiguracion('No se pudieron guardar los cambios.');
    }
  };

  const agregarElementoDemo = (seccion, nuevoElemento) => {
    setConfiguracionDemo(prev => ({
      ...prev,
      [seccion]: [...prev[seccion], { ...nuevoElemento, id: `${seccion}-${Date.now()}` }]
    }));
    setMensajeConfiguracion('');
  };

  const eliminarElementoDemo = (seccion, id) => {
    setConfiguracionDemo(prev => ({
      ...prev,
      [seccion]: prev[seccion].filter(item => item.id !== id)
    }));
    setMensajeConfiguracion('');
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

              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, fontSize: 13, lineHeight: 1.5, color: '#334155' }}>
                {sidebarSection === 'horarios' && (
                  <div>
                    <p style={{ margin: '0 0 16px', color: '#64748b' }}>
                      Configura los días y horas de atención para cada atractivo.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {configuracionDemo.horarios.map((horario, index) => (
                        <div key={horario.id} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 10, background: '#f8fafc' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <strong style={{ color: '#0f172a' }}>Horario {index + 1}</strong>
                            <button
                              type="button"
                              aria-label={`Eliminar horario ${index + 1}`}
                              onClick={() => eliminarElementoDemo('horarios', horario.id)}
                              style={{ border: 0, background: 'transparent', color: '#dc2626', cursor: 'pointer', fontWeight: 700 }}
                            >
                              Eliminar
                            </button>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                            <label style={{ gridColumn: '1 / -1' }}>
                              <span style={labelDemoStyle}>Atractivo o grupo</span>
                              <select required value={horario.area} onChange={(e) => actualizarElementoDemo('horarios', horario.id, 'area', e.target.value)} style={inputDemoStyle}>
                                <option value="" disabled>Selecciona un atractivo</option>
                                {!AREAS_HORARIO.includes(horario.area) && <option value={horario.area}>{horario.area}</option>}
                                {AREAS_HORARIO.map(area => <option key={area} value={area}>{area}</option>)}
                              </select>
                            </label>
                            <label>
                              <span style={labelDemoStyle}>Días de atención</span>
                              <select required value={horario.dias} onChange={(e) => actualizarElementoDemo('horarios', horario.id, 'dias', e.target.value)} style={inputDemoStyle}>
                                <option value="" disabled>Selecciona los días</option>
                                {!DIAS_HORARIO.includes(horario.dias) && <option value={horario.dias}>{horario.dias}</option>}
                                {DIAS_HORARIO.map(dias => <option key={dias} value={dias}>{dias}</option>)}
                              </select>
                            </label>
                            <label>
                              <span style={labelDemoStyle}>Apertura</span>
                              <input required type="time" value={horario.apertura} onChange={(e) => actualizarElementoDemo('horarios', horario.id, 'apertura', e.target.value)} style={inputDemoStyle} />
                            </label>
                            <label>
                              <span style={labelDemoStyle}>Cierre</span>
                              <input required type="time" value={horario.cierre} onChange={(e) => actualizarElementoDemo('horarios', horario.id, 'cierre', e.target.value)} style={inputDemoStyle} />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                      <button type="button" onClick={() => agregarElementoDemo('horarios', { area: '', dias: '', apertura: '07:00', cierre: '17:00' })} style={{ padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, background: '#ffffff', color: '#334155', fontWeight: 700, cursor: 'pointer' }}>
                        + Agregar horario
                      </button>
                      <button type="button" onClick={() => guardarConfiguracionDemo('horarios', ['area', 'dias', 'apertura', 'cierre'])} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', border: 0, borderRadius: 8, background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                        <Save size={15} /> Guardar horarios
                      </button>
                    </div>
                  </div>
                )}
                {sidebarSection === 'servicios' && (
                  <div>
                    <p style={{ margin: '0 0 16px', color: '#64748b' }}>
                      Configura los boletos y circuitos disponibles.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {configuracionDemo.servicios.map((servicio, index) => (
                        <div key={servicio.id} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 10, background: '#f8fafc' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <strong style={{ color: '#0f172a' }}>Servicio {index + 1}</strong>
                            <button
                              type="button"
                              aria-label={`Eliminar servicio ${index + 1}`}
                              onClick={() => eliminarElementoDemo('servicios', servicio.id)}
                              style={{ border: 0, background: 'transparent', color: '#dc2626', cursor: 'pointer', fontWeight: 700 }}
                            >
                              Eliminar
                            </button>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
                            <label>
                              <span style={labelDemoStyle}>Tipo de servicio</span>
                              <select required value={servicio.nombre} onChange={(e) => actualizarElementoDemo('servicios', servicio.id, 'nombre', e.target.value)} style={inputDemoStyle}>
                                <option value="" disabled>Selecciona un servicio</option>
                                {!SERVICIOS_OPCIONES.includes(servicio.nombre) && <option value={servicio.nombre}>{servicio.nombre}</option>}
                                {SERVICIOS_OPCIONES.map(nombre => <option key={nombre} value={nombre}>{nombre}</option>)}
                              </select>
                            </label>
                            <label>
                              <span style={labelDemoStyle}>Descripción y vigencia</span>
                              <textarea required rows={2} value={servicio.detalle} onChange={(e) => actualizarElementoDemo('servicios', servicio.id, 'detalle', e.target.value)} style={{ ...inputDemoStyle, resize: 'vertical' }} />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                      <button type="button" onClick={() => agregarElementoDemo('servicios', { nombre: '', detalle: '' })} style={{ padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, background: '#ffffff', color: '#334155', fontWeight: 700, cursor: 'pointer' }}>
                        + Agregar servicio
                      </button>
                      <button type="button" onClick={() => guardarConfiguracionDemo('servicios', ['nombre', 'detalle'])} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', border: 0, borderRadius: 8, background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                        <Save size={15} /> Guardar servicios
                      </button>
                    </div>
                  </div>
                )}
                {sidebarSection === 'descuentos' && (
                  <div>
                    <p style={{ margin: '0 0 16px', color: '#64748b' }}>
                      Define los beneficiarios, requisitos y valores de cada promoción.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {configuracionDemo.descuentos.map((descuento, index) => (
                        <div key={descuento.id} style={{ padding: 14, border: '1px solid #e2e8f0', borderRadius: 10, background: '#f8fafc' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <strong style={{ color: '#0f172a' }}>Promoción {index + 1}</strong>
                            <button
                              type="button"
                              aria-label={`Eliminar promoción ${index + 1}`}
                              onClick={() => eliminarElementoDemo('descuentos', descuento.id)}
                              style={{ border: 0, background: 'transparent', color: '#dc2626', cursor: 'pointer', fontWeight: 700 }}
                            >
                              Eliminar
                            </button>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                            <label>
                              <span style={labelDemoStyle}>Beneficiario</span>
                              <select required value={descuento.nombre} onChange={(e) => actualizarElementoDemo('descuentos', descuento.id, 'nombre', e.target.value)} style={inputDemoStyle}>
                                {!BENEFICIARIOS_DESCUENTO.includes(descuento.nombre) && <option value={descuento.nombre}>{descuento.nombre}</option>}
                                {BENEFICIARIOS_DESCUENTO.map(nombre => <option key={nombre} value={nombre}>{nombre}</option>)}
                              </select>
                            </label>
                            <label>
                              <span style={labelDemoStyle}>Requisito</span>
                              <select required value={descuento.condicion} onChange={(e) => actualizarElementoDemo('descuentos', descuento.id, 'condicion', e.target.value)} style={inputDemoStyle}>
                                {!CONDICIONES_DESCUENTO.includes(descuento.condicion) && <option value={descuento.condicion}>{descuento.condicion}</option>}
                                {CONDICIONES_DESCUENTO.map(condicion => <option key={condicion} value={condicion}>{condicion}</option>)}
                              </select>
                            </label>
                            <label>
                              <span style={labelDemoStyle}>Tipo de beneficio</span>
                              <select required value={descuento.tipoBeneficio} onChange={(e) => actualizarElementoDemo('descuentos', descuento.id, 'tipoBeneficio', e.target.value)} style={inputDemoStyle}>
                                {!TIPOS_BENEFICIO.includes(descuento.tipoBeneficio) && <option value={descuento.tipoBeneficio}>{descuento.tipoBeneficio}</option>}
                                <option value="porcentaje">Descuento porcentual</option>
                                <option value="monto">Descuento fijo (S/)</option>
                                <option value="tarifa">Tarifa preferencial (S/)</option>
                              </select>
                            </label>
                            <label>
                              <span style={labelDemoStyle}>
                                {descuento.tipoBeneficio === 'porcentaje' ? 'Descuento (%)' : (descuento.tipoBeneficio === 'monto' ? 'Monto descontado (S/)' : 'Tarifa final (S/)')}
                              </span>
                              <input
                                required
                                type="number"
                                min="0"
                                max={descuento.tipoBeneficio === 'porcentaje' ? 100 : undefined}
                                step={descuento.tipoBeneficio === 'porcentaje' ? 1 : 0.01}
                                value={descuento.valor}
                                onChange={(e) => actualizarElementoDemo('descuentos', descuento.id, 'valor', e.target.value)}
                                style={inputDemoStyle}
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                      <button type="button" onClick={() => agregarElementoDemo('descuentos', { nombre: 'Estudiantes Universitarios', condicion: 'Carnet vigente / ISIC', tipoBeneficio: 'porcentaje', valor: '' })} style={{ padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, background: '#ffffff', color: '#334155', fontWeight: 700, cursor: 'pointer' }}>
                        + Agregar descuento
                      </button>
                      <button type="button" onClick={() => guardarConfiguracionDemo('descuentos', ['nombre', 'condicion', 'tipoBeneficio', 'valor'])} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', border: 0, borderRadius: 8, background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                        <Save size={15} /> Guardar promociones
                      </button>
                    </div>
                  </div>
                )}
                {sidebarSection === 'ayuda' && (
                  <p style={{ margin: 0 }}>Para actualización oficial de tarifas aprobadas por Directorio COSITUC, adjunte la Resolución Directoral correspondiente en el módulo de Gerencia.</p>
                )}
                {mensajeConfiguracion && (
                  <p role="status" style={{ margin: '14px 0 0', color: mensajeConfiguracion.startsWith('No se pudo') || mensajeConfiguracion.startsWith('Completa') ? '#b91c1c' : '#047857', fontWeight: 700 }}>
                    {mensajeConfiguracion}
                  </p>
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
