import React, { useState } from 'react';
import { 
  Compass, 
  X, 
  ChevronRight, 
  User, 
  Shield, 
  Laptop, 
  Ticket, 
  ShoppingCart, 
  LayoutDashboard, 
  Users, 
  Settings, 
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';

export function FloatingNavMenu({ 
  currentScreen, 
  onNavigate, 
  userRole, 
  onSetUserRole 
}) {
  const [isOpen, setIsOpen] = useState(false);

  const screens = [
    { num: 1, name: '1. Iniciar Sesión', desc: 'Login multi-rol y validación MFA', icon: <User size={16} />, role: 'Todos' },
    { num: 2, name: '2. Portal E-Commerce', desc: 'Catálogo de sitios y compra de boletos', icon: <ShoppingCart size={16} />, role: 'Turista' },
    { num: 3, name: '3. Mis Boletos y QR', desc: 'Boleto digital con QR interactivo', icon: <Ticket size={16} />, role: 'Turista' },
    { num: 4, name: '4. Tablet de Garita', desc: 'Control de acceso y escáner en sitio', icon: <Laptop size={16} />, role: 'Operador' },
    { num: 5, name: '5. Dashboard Gerencial', desc: 'KPIs, gráficos y transacciones', icon: <LayoutDashboard size={16} />, role: 'Gerente' },
    { num: 6, name: '6. Gestión de Usuarios', desc: 'Cuentas, permisos y auditoría', icon: <Users size={16} />, role: 'Gerente' },
    { num: 7, name: '7. Sitios y Tarifas', desc: 'Precios por categoría y aforos', icon: <Settings size={16} />, role: 'Gerente' },
  ];

  const handleSelectScreen = (screenNum) => {
    onNavigate(screenNum);
    setIsOpen(false);
  };

  const handleSwitchRole = (rolNombre, rolType) => {
    onSetUserRole({ rol: rolType, nombre: rolNombre });
  };

  return (
    <>
      {/* BOTÓN FLOTANTE DISCRETO (Esquina inferior derecha) */}
      <div style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: 8
      }}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          style={{
            background: '#0f172a',
            color: '#ffffff',
            border: '1px solid #334155',
            borderRadius: 9999,
            padding: '10px 18px',
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            backdropFilter: 'blur(8px)'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <SlidersHorizontal size={16} color="#60a5fa" />
          <span>Vistas & Roles</span>
          <span style={{
            background: '#1e293b',
            color: '#94a3b8',
            fontSize: 11,
            padding: '2px 8px',
            borderRadius: 9999,
            border: '1px solid #334155'
          }}>
            {userRole.rol}
          </span>
        </button>
      </div>

      {/* DRAWER / POPUP MODAL DESPLEGABLE */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(4px)',
          zIndex: 10000,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'stretch',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {/* Panel Lateral */}
          <div style={{
            width: 380,
            maxWidth: '100%',
            background: '#ffffff',
            boxShadow: '-10px 0 30px rgba(0,0,0,0.2)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 24,
            overflowY: 'auto'
          }}>
            <div>
              {/* Encabezado del Menú */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                    Navegación de Pantallas
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                    Flujo de arquitectura SITRE-COSITUC
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', padding: 6, display: 'flex', color: '#64748b', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Selector de Perfil / Rol Activo */}
              <div style={{ marginBottom: 20, background: '#f8fafc', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.04em', marginBottom: 8 }}>
                  Cambiar Rol de Usuario
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => handleSwitchRole('Turista Visitante', 'Turista')}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 700,
                      border: userRole.rol === 'Turista' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                      background: userRole.rol === 'Turista' ? '#eff6ff' : '#ffffff',
                      color: userRole.rol === 'Turista' ? '#1d4ed8' : '#475569'
                    }}
                  >
                    👤 Turista
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchRole('Carlos Ramírez (Garita)', 'Operador')}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 700,
                      border: userRole.rol === 'Operador' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                      background: userRole.rol === 'Operador' ? '#eff6ff' : '#ffffff',
                      color: userRole.rol === 'Operador' ? '#1d4ed8' : '#475569'
                    }}
                  >
                    📱 Operador
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchRole('Juan Pérez (Admin)', 'Gerente')}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 700,
                      border: userRole.rol === 'Gerente' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                      background: userRole.rol === 'Gerente' ? '#eff6ff' : '#ffffff',
                      color: userRole.rol === 'Gerente' ? '#1d4ed8' : '#475569'
                    }}
                  >
                    📊 Gerente
                  </button>
                </div>
              </div>

              {/* Lista de las 7 Pantallas */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.04em', marginBottom: 2 }}>
                  Seleccionar Pantalla Directa
                </div>

                {screens.map((s) => {
                  const isActive = currentScreen === s.num;
                  return (
                    <div
                      key={s.num}
                      onClick={() => handleSelectScreen(s.num)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        border: isActive ? '2px solid #2563eb' : '1px solid #e2e8f0',
                        background: isActive ? '#eff6ff' : '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseOver={(e) => {
                        if (!isActive) e.currentTarget.style.background = '#f8fafc';
                      }}
                      onMouseOut={(e) => {
                        if (!isActive) e.currentTarget.style.background = '#ffffff';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          background: isActive ? '#2563eb' : '#f1f5f9',
                          color: isActive ? '#ffffff' : '#475569',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {s.icon}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: isActive ? '#1d4ed8' : '#0f172a' }}>
                            {s.name}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>
                            {s.desc}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 4,
                          background: '#f1f5f9',
                          color: '#475569'
                        }}>
                          {s.role}
                        </span>
                        <ChevronRight size={16} color={isActive ? '#2563eb' : '#cbd5e1'} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pie del menú */}
            <div style={{ paddingTop: 16, borderTop: '1px solid #e2e8f0', textAlign: 'center', fontSize: 11, color: '#94a3b8' }}>
              COSITUC · Cusco, Perú — Plataforma Oficial
            </div>
          </div>
        </div>
      )}
    </>
  );
}
