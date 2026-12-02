import React, { useState } from 'react';
import { CositucLogo } from './CositucLogo';
import { 
  Users, 
  ShieldCheck, 
  MapPin, 
  KeyRound, 
  Lock, 
  Clock, 
  Search, 
  Filter, 
  Edit2, 
  PauseCircle, 
  Trash2, 
  Plus, 
  X, 
  Camera, 
  ExternalLink,
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  AlertTriangle
} from 'lucide-react';

export function Screen6Usuarios({ onNavigate, usuarios, auditoria, onCrearUsuario, onToggleEstadoUsuario, onEliminarUsuario }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [rolFiltro, setRolFiltro] = useState('Todos');
  const [garitaFiltro, setGaritaFiltro] = useState('Todas');
  const [estadoFiltro, setEstadoFiltro] = useState('Todos');
  const [paginaActual, setPaginaActual] = useState(1);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [activeSection, setActiveSection] = useState('usuarios'); // 'usuarios' | 'roles' | 'garitas' | 'seguridad' | 'politicas' | 'sesiones' | 'bitacora' | 'ayuda'
  const [mfaObligatorio, setMfaObligatorio] = useState(true);
  const [bloqueoIntentos, setBloqueoIntentos] = useState(true);
  const [expiracionMin, setExpiracionMin] = useState('30');
  const [garitasEstado, setGaritasEstado] = useState([
    { id: 'G1', nombre: 'Garita Principal — Sacsayhuamán', operadores: 4, estado: 'En línea' },
    { id: 'G2', nombre: 'Garita Qenqo', operadores: 2, estado: 'En línea' },
    { id: 'G3', nombre: 'Garita Pisac Control', operadores: 3, estado: 'En línea' },
    { id: 'G4', nombre: 'Garita Ollantaytambo', operadores: 3, estado: 'Mantenimiento' }
  ]);

  // Drawer / Modal Nuevo o Editar Usuario
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [formNombre, setFormNombre] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRol, setFormRol] = useState('Operador');
  const [formGarita, setFormGarita] = useState('Garita Principal');
  const [formMfa, setFormMfa] = useState(true);

  // Filtrado de usuarios
  const usuariosFiltrados = usuarios.filter(u => {
    const matchSearch = u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        u.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        u.rol.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRol = rolFiltro === 'Todos' || u.rol === rolFiltro;
    const matchGarita = garitaFiltro === 'Todas' || u.garita === garitaFiltro;
    const matchEstado = estadoFiltro === 'Todos' || u.estado === estadoFiltro;
    return matchSearch && matchRol && matchGarita && matchEstado;
  });

  const abrirNuevoUsuario = () => {
    setUsuarioEditando(null);
    setFormNombre('');
    setFormEmail('');
    setFormRol('Operador');
    setFormGarita('Garita Principal');
    setFormMfa(false);
    setFormErrors({});
    setDrawerOpen(true);
  };

  const abrirEditarUsuario = (user) => {
    setUsuarioEditando(user);
    setFormNombre(user.nombre);
    setFormEmail(user.email);
    setFormRol(user.rol);
    setFormGarita(user.garita);
    setFormMfa(Boolean(user.mfa_requerido));
    setFormErrors({});
    setDrawerOpen(true);
  };

  const guardarUsuario = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formNombre.trim()) errs.nombre = 'El nombre completo es obligatorio.';
    if (!formEmail.trim()) errs.email = 'El correo institucional es obligatorio.';
    else if (!formEmail.includes('@')) errs.email = 'Ingrese un correo electrónico válido.';

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setFormErrors({});
    onCrearUsuario({
      id: usuarioEditando ? usuarioEditando.id : Date.now(),
      nombre: formNombre.trim(),
      email: formEmail.trim(),
      rol: formRol,
      garita: formGarita,
      estado: usuarioEditando ? usuarioEditando.estado : 'Activo',
      mfa_requerido: formMfa
    });

    setDrawerOpen(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a' }}>
      {/* CONTENEDOR EN DOS COLUMNAS (SIDEBAR + MAIN + DRAWER) */}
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
              Gestión de Acceso
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                onClick={() => setActiveSection('usuarios')}
                style={{
                  background: activeSection === 'usuarios' ? '#f1f5f9' : 'none',
                  color: activeSection === 'usuarios' ? '#0f172a' : '#64748b',
                  fontWeight: activeSection === 'usuarios' ? 700 : 500,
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
                <Users size={16} color={activeSection === 'usuarios' ? '#2563eb' : 'currentColor'} />
                Usuarios
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('roles')}
                style={{
                  background: activeSection === 'roles' ? '#f1f5f9' : 'none',
                  color: activeSection === 'roles' ? '#0f172a' : '#64748b',
                  fontWeight: activeSection === 'roles' ? 700 : 500,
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
                <ShieldCheck size={16} color={activeSection === 'roles' ? '#2563eb' : 'currentColor'} />
                Roles y permisos
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('garitas')}
                style={{
                  background: activeSection === 'garitas' ? '#f1f5f9' : 'none',
                  color: activeSection === 'garitas' ? '#0f172a' : '#64748b',
                  fontWeight: activeSection === 'garitas' ? 700 : 500,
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
                <MapPin size={16} color={activeSection === 'garitas' ? '#2563eb' : 'currentColor'} />
                Garitas / Áreas
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('seguridad')}
                style={{
                  background: activeSection === 'seguridad' ? '#f1f5f9' : 'none',
                  color: activeSection === 'seguridad' ? '#0f172a' : '#64748b',
                  fontWeight: activeSection === 'seguridad' ? 700 : 500,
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
                <Lock size={16} color={activeSection === 'seguridad' ? '#2563eb' : 'currentColor'} />
                MFA y seguridad
              </button>
            </div>

            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '24px 0 12px', paddingLeft: 8 }}>
              Configuración
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                onClick={() => setActiveSection('politicas')}
                style={{
                  background: activeSection === 'politicas' ? '#f1f5f9' : 'none',
                  color: activeSection === 'politicas' ? '#0f172a' : '#64748b',
                  fontWeight: activeSection === 'politicas' ? 700 : 500,
                  fontSize: 13,
                  padding: '8px 14px',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer'
                }}
              >
                Políticas de acceso
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('sesiones')}
                style={{
                  background: activeSection === 'sesiones' ? '#f1f5f9' : 'none',
                  color: activeSection === 'sesiones' ? '#0f172a' : '#64748b',
                  fontWeight: activeSection === 'sesiones' ? 700 : 500,
                  fontSize: 13,
                  padding: '8px 14px',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer'
                }}
              >
                Sesiones activas
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('bitacora')}
                style={{
                  background: activeSection === 'bitacora' ? '#f1f5f9' : 'none',
                  color: activeSection === 'bitacora' ? '#0f172a' : '#64748b',
                  fontWeight: activeSection === 'bitacora' ? 700 : 500,
                  fontSize: 13,
                  padding: '8px 14px',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer'
                }}
              >
                Bitácora de eventos
              </button>
            </div>
          </div>

          {/* Tarjeta de ayuda */}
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
            <a href="#soporte" onClick={(e) => { e.preventDefault(); setActiveSection('ayuda'); }} style={{ color: '#2563eb', fontWeight: 600, marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
              Centro de ayuda <ExternalLink size={12} />
            </a>
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main style={{ flex: 1, padding: '24px 28px', overflowY: 'auto' }}>
          {activeSection !== 'usuarios' ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>
                    {activeSection === 'roles' && 'Roles y Permisos (RBAC)'}
                    {activeSection === 'garitas' && 'Garitas y Áreas de Control'}
                    {activeSection === 'seguridad' && 'Autenticación Multifactor (MFA) y Seguridad'}
                    {activeSection === 'politicas' && 'Políticas de Acceso Institucional'}
                    {activeSection === 'sesiones' && 'Sesiones Activas en Tiempo Real'}
                    {activeSection === 'bitacora' && 'Bitácora Completa de Eventos'}
                    {activeSection === 'ayuda' && 'Centro de Ayuda y Soporte Operativo'}
                  </h1>
                  <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>
                    Configuración operativa de control de acceso COSITUC.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('usuarios')}
                  style={{
                    background: '#0f172a',
                    color: '#ffffff',
                    padding: '9px 16px',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Volver a Usuarios
                </button>
              </div>

              {activeSection === 'roles' && (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                        <th style={{ padding: 14 }}>Rol del Sistema</th>
                        <th style={{ padding: 14 }}>Lector Garita</th>
                        <th style={{ padding: 14 }}>Dashboard Aforos</th>
                        <th style={{ padding: 14 }}>Gestión Usuarios</th>
                        <th style={{ padding: 14 }}>Tarifas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { rol: 'Administrador', garita: 'Sí', dash: 'Sí', users: 'Total', tarifas: 'Total' },
                        { rol: 'Supervisor', garita: 'Sí', dash: 'Sí', users: 'Lectura', tarifas: 'Lectura' },
                        { rol: 'Operador', garita: 'Sí', dash: 'No', users: 'No', tarifas: 'No' },
                        { rol: 'Cliente / Turista', garita: 'Bloqueado', dash: 'Bloqueado', users: 'No', tarifas: 'Solo Portal' }
                      ].map(r => (
                        <tr key={r.rol} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: 14, fontWeight: 700 }}>{r.rol}</td>
                          <td style={{ padding: 14 }}>{r.garita}</td>
                          <td style={{ padding: 14 }}>{r.dash}</td>
                          <td style={{ padding: 14 }}>{r.users}</td>
                          <td style={{ padding: 14 }}>{r.tarifas}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeSection === 'garitas' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                  {garitasEstado.map(g => (
                    <div key={g.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 18 }}>
                      <div style={{ fontWeight: 800, fontSize: 15, color: '#0f172a' }}>{g.nombre}</div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Operadores asignados: {g.operadores}</div>
                      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: 9999,
                          fontSize: 12,
                          fontWeight: 700,
                          background: g.estado === 'En línea' ? '#ecfdf5' : '#fffbeb',
                          color: g.estado === 'En línea' ? '#047857' : '#b45309'
                        }}>
                          {g.estado}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGaritasEstado(prev => prev.map(x => x.id === g.id ? { ...x, estado: x.estado === 'En línea' ? 'Mantenimiento' : 'En línea' } : x))}
                          style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 6, padding: '5px 10px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                        >
                          Cambiar estado
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(activeSection === 'seguridad' || activeSection === 'politicas') && (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>Exigir MFA (Verificación de 2 pasos) para Administradores</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>Protege el acceso al panel gerencial y modificación de tarifas</div>
                    </div>
                    <input type="checkbox" checked={mfaObligatorio} onChange={() => setMfaObligatorio(!mfaObligatorio)} />
                  </label>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>Bloqueo automático tras 5 intentos fallidos</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>Previene ataques de fuerza bruta en terminales de garita</div>
                    </div>
                    <input type="checkbox" checked={bloqueoIntentos} onChange={() => setBloqueoIntentos(!bloqueoIntentos)} />
                  </label>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>Tiempo máximo de inactividad de sesión (minutos)</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>Cierra automáticamente sesiones abandonadas en garita</div>
                    </div>
                    <select value={expiracionMin} onChange={(e) => setExpiracionMin(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}>
                      <option value="15">15 minutos</option>
                      <option value="30">30 minutos</option>
                      <option value="60">60 minutos</option>
                    </select>
                  </div>
                </div>
              )}

              {activeSection === 'sesiones' && (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20 }}>
                  {usuarios.filter(u => u.estado === 'Activo').map(u => (
                    <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{u.nombre} ({u.rol})</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{u.garita} • Sesión iniciada hoy</div>
                      </div>
                      <span style={{ color: '#047857', fontWeight: 700, fontSize: 12 }}>● Activa</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 'bitacora' && (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 18 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                        <th style={{ padding: 10 }}>Fecha y hora</th>
                        <th style={{ padding: 10 }}>Acción</th>
                        <th style={{ padding: 10 }}>Detalle</th>
                        <th style={{ padding: 10 }}>Responsable</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditoria.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: 10, color: '#64748b' }}>{item.fecha_hora}</td>
                          <td style={{ padding: 10, fontWeight: 600 }}>{item.accion}</td>
                          <td style={{ padding: 10 }}>{item.detalle}</td>
                          <td style={{ padding: 10, fontWeight: 600 }}>{item.responsable}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeSection === 'ayuda' && (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, fontSize: 13, lineHeight: 1.6, color: '#334155' }}>
                  <strong>Mesa de Ayuda SITRE-COSITUC</strong>
                  <p>Para incidencias con lectores QR en garita, reasignación de turnos o desbloqueo de operadores, comuníquese con la Oficina de Tecnologías de la Información (Anexo 204).</p>
                </div>
              )}
            </div>
          ) : (
            <>
          {/* TÍTULO Y BOTÓN NUEVO USUARIO */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Gestión de Usuarios</h1>
              <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>
                Administra las cuentas de usuario del sistema y credenciales de acceso.
              </p>
            </div>

            <button
              type="button"
              onClick={abrirNuevoUsuario}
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
              Nuevo usuario
            </button>
          </div>

          {/* BARRA DE FILTROS */}
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: '12px 16px',
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            flexWrap: 'wrap',
            marginBottom: 20
          }}>
            {/* Input de Búsqueda */}
            <div style={{
              flex: 1,
              minWidth: 240,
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
                placeholder="Buscar por nombre, correo o rol..."
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: '8px 10px',
                  fontSize: 13,
                  width: '100%'
                }}
              />
            </div>

            {/* Filtro Rol */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Rol:</span>
              <select
                value={rolFiltro}
                onChange={(e) => setRolFiltro(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
              >
                <option value="Todos">Todos</option>
                <option value="Administrador">Administrador</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Operador">Operador</option>
                <option value="Consultor">Consultor</option>
              </select>
            </div>

            {/* Filtro Garita / Área */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Garita / Área:</span>
              <select
                value={garitaFiltro}
                onChange={(e) => setGaritaFiltro(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
              >
                <option value="Todas">Todas</option>
                <option value="Garita Principal">Garita Principal</option>
                <option value="Garita Sur">Garita Sur</option>
                <option value="Garita Norte">Garita Norte</option>
                <option value="Centro de Información">Centro de Información</option>
              </select>
            </div>

            {/* Filtro Estado */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Estado:</span>
              <select
                value={estadoFiltro}
                onChange={(e) => setEstadoFiltro(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
              >
                <option value="Todos">Todos</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          {/* TABLA DE USUARIOS */}
          <div style={{
            background: '#ffffff',
            borderRadius: 14,
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
            marginBottom: 24
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Nombre</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Rol</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Garita / Área</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700 }}>Estado</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    {/* Nombre y Avatar */}
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: '#e2e8f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: 13,
                          color: '#475569'
                        }}>
                          {u.nombre.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>{u.nombre}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Rol */}
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        background: u.rol === 'Administrador' ? '#f3e8ff' : (u.rol === 'Supervisor' ? '#e0f2fe' : '#fef3c7'),
                        color: u.rol === 'Administrador' ? '#7e22ce' : (u.rol === 'Supervisor' ? '#0369a1' : '#b45309'),
                        padding: '3px 8px',
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600
                      }}>
                        {u.rol}
                      </span>
                    </td>

                    {/* Garita / Área */}
                    <td style={{ padding: '12px 16px', color: '#475569' }}>
                      {u.garita}
                    </td>

                    {/* Estado */}
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        background: u.estado === 'Activo' ? '#ecfdf5' : '#f1f5f9',
                        color: u.estado === 'Activo' ? '#047857' : '#64748b',
                        padding: '3px 8px',
                        borderRadius: 9999,
                        fontSize: 11,
                        fontWeight: 700
                      }}>
                        {u.estado}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => abrirEditarUsuario(u)}
                          title="Editar usuario"
                          style={{ background: 'none', border: 'none', padding: 4, color: '#475569', cursor: 'pointer' }}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleEstadoUsuario(u.id)}
                          title={u.estado === 'Activo' ? 'Suspender usuario' : 'Activar usuario'}
                          style={{ background: 'none', border: 'none', padding: 4, color: '#475569', cursor: 'pointer' }}
                        >
                          <PauseCircle size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setUsuarioAEliminar(u)}
                          title="Eliminar usuario"
                          style={{ background: 'none', border: 'none', padding: 4, color: '#ef4444', cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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
              <div>Mostrando 1 a {usuariosFiltrados.length} de {usuarios.length} usuarios</div>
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

          {/* HISTORIAL DE AUDITORÍA */}
          <div style={{
            background: '#ffffff',
            borderRadius: 14,
            border: '1px solid #e2e8f0',
            padding: '20px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} color="#2563eb" />
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                  Historial de auditoría (últimos cambios)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('bitacora')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: 12,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer'
                }}
              >
                Ver historial completo <ExternalLink size={12} />
              </button>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                  <th style={{ padding: '8px 12px', fontWeight: 700 }}>Fecha y hora</th>
                  <th style={{ padding: '8px 12px', fontWeight: 700 }}>Acción</th>
                  <th style={{ padding: '8px 12px', fontWeight: 700 }}>Detalle</th>
                  <th style={{ padding: '8px 12px', fontWeight: 700 }}>Responsable</th>
                </tr>
              </thead>
              <tbody>
                {auditoria.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px 12px', color: '#64748b' }}>{item.fecha_hora}</td>
                    <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0f172a' }}>{item.accion}</td>
                    <td style={{ padding: '8px 12px', color: '#475569' }}>{item.detalle}</td>
                    <td style={{ padding: '8px 12px', fontWeight: 600, color: '#334155' }}>{item.responsable}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            </>
          )}
        </main>

        {/* PANEL LATERAL (DRAWER / MODAL) "NUEVO USUARIO / EDITAR USUARIO" */}
        {drawerOpen && (
          <aside style={{
            width: 360,
            background: '#ffffff',
            borderLeft: '1px solid #e2e8f0',
            padding: '24px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '-4px 0 16px rgba(0,0,0,0.05)',
            animation: 'fadeIn 0.2s ease-out',
            flexShrink: 0
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                  {usuarioEditando ? 'Editar usuario' : 'Nuevo usuario'}
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  style={{ background: 'none', border: 'none', color: '#64748b', padding: 4 }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Avatar placeholder con cámara */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                <div style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: '#f1f5f9',
                  border: '2px dashed #cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  <Users size={32} color="#94a3b8" />
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    background: '#334155',
                    borderRadius: '50%',
                    padding: 5,
                    color: '#ffffff'
                  }}>
                    <Camera size={12} />
                  </div>
                </div>
              </div>

              <form onSubmit={guardarUsuario}>
                {/* Nombre Completo */}
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    value={formNombre}
                    onChange={(e) => setFormNombre(e.target.value)}
                    placeholder="Ej. Juan Pérez"
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13
                    }}
                  />
                </div>

                {/* Correo Electrónico */}
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="ejemplo@dominio.com"
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13
                    }}
                  />
                </div>

                {/* Rol */}
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                    Rol
                  </label>
                  <select
                    value={formRol}
                    onChange={(e) => setFormRol(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      background: '#ffffff'
                    }}
                  >
                    <option value="Administrador">Administrador</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Operador">Operador</option>
                    <option value="Consultor">Consultor</option>
                  </select>
                </div>

                {/* Garita / Área Asignada */}
                <div style={{ marginBottom: 18 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                    Garita / Área asignada
                  </label>
                  <select
                    value={formGarita}
                    onChange={(e) => setFormGarita(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      background: '#ffffff'
                    }}
                  >
                    <option value="Garita Principal">Garita Principal</option>
                    <option value="Garita Sur">Garita Sur</option>
                    <option value="Garita Norte">Garita Norte</option>
                    <option value="Centro de Información">Centro de Información</option>
                    <option value="--">Sin garita fija (--)</option>
                  </select>
                </div>

                {/* SWITCH TOGGLE MFA */}
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: '12px 14px',
                  marginBottom: 20
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                        Requerir autenticación MFA
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                        El usuario deberá configurar MFA al iniciar sesión.
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFormMfa(!formMfa)}
                      style={{
                        width: 44,
                        height: 24,
                        borderRadius: 12,
                        background: formMfa ? '#2563eb' : '#cbd5e1',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                    >
                      <div style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: '#ffffff',
                        position: 'absolute',
                        top: 3,
                        left: formMfa ? 23 : 3,
                        transition: 'left 0.2s',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                      }} />
                    </button>
                  </div>
                </div>

                {/* BOTONES GUARDAR Y CANCELAR */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      padding: '11px',
                      background: '#334155',
                      color: '#ffffff',
                      borderRadius: 8,
                      fontSize: 14,
                      fontWeight: 700
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
                    onMouseOut={(e) => e.currentTarget.style.background = '#334155'}
                  >
                    Guardar
                  </button>

                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#475569'
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </aside>
        )}

        {/* MODAL DE CONFIRMACIÓN VISUAL (Prevención de Errores) */}
        {usuarioAEliminar && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
          }}>
            <div style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              maxWidth: 420,
              width: '90%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  background: '#fef2f2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#dc2626',
                  flexShrink: 0
                }}>
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>
                    ¿Revocar y eliminar usuario?
                  </h3>
                  <span style={{ fontSize: 12, color: '#64748b' }}>Confirmación de seguridad</span>
                </div>
              </div>

              <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, marginBottom: 20 }}>
                Está a punto de deshabilitar la cuenta de <strong>{usuarioAEliminar.nombre}</strong> ({usuarioAEliminar.email}). Sus permisos en la garita asignada se revocarán inmediatamente y quedará registrado en la bitácora de auditoría.
              </p>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setUsuarioAEliminar(null)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onEliminarUsuario(usuarioAEliminar.id);
                    setUsuarioAEliminar(null);
                  }}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#dc2626',
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#ffffff',
                    cursor: 'pointer'
                  }}
                >
                  Confirmar Eliminación
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
