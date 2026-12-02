import React, { useState } from 'react';
import { CositucLogo } from './CositucLogo';
import { 
  ShoppingCart, 
  QrCode, 
  Tablet, 
  LayoutDashboard, 
  Users, 
  Tag, 
  LogOut, 
  ShieldCheck, 
  User, 
  CreditCard,
  Menu,
  X
} from 'lucide-react';

export function InstitutionalNavbar({ currentPath, onNavigate, userRole }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isCliente = userRole?.rol === 'Cliente';
  const isOperador = userRole?.rol === 'Operador';
  const isAdmin = userRole?.rol === 'Administrador';

  // Opciones de navegación según rol (RBAC)
  const navItems = isCliente
    ? [
        { path: '/mis-boletos', label: 'Mis Boletos (QR)', icon: QrCode, highlight: true },
        { path: '/portal', label: 'Comprar Boletos', icon: ShoppingCart },
        { path: '/perfil', label: 'Mi Perfil y Pagos', icon: CreditCard }
      ]
    : isOperador
      ? [
          { path: '/garita', label: 'Control de Garita (Lector)', icon: Tablet, highlight: true },
          { path: '/perfil', label: 'Mi Perfil y Atenciones', icon: User }
        ]
      : [
          { path: '/dashboard', label: 'Dashboard Aforos', icon: LayoutDashboard, highlight: true },
          { path: '/usuarios', label: 'Usuarios y Auditoría', icon: Users },
          { path: '/tarifas', label: 'Sitios y Tarifas', icon: Tag },
          { path: '/perfil', label: 'Mi Perfil', icon: User }
        ];

  const handleLogout = () => {
    localStorage.removeItem('sitre_user');
    onNavigate('/login');
  };

  const handleNavClick = (path) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header style={{
      background: '#0f172a',
      color: '#ffffff',
      borderBottom: '2px solid #1e293b',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    }}>
      <div style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
      }}>
        {/* LOGO E IDENTIDAD INSTITUCIONAL */}
        <div 
          onClick={() => handleNavClick(isCliente ? '/mis-boletos' : (isOperador ? '/garita' : '/dashboard'))}
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
        >
          <CositucLogo size={30} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: '0.04em', color: '#f8fafc', lineHeight: 1.1 }}>
              SITRE-COSITUC
            </div>
            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>
              {isCliente ? 'Portal Turista' : 'Control y Garitas'}
            </div>
          </div>
        </div>

        {/* NAVEGACIÓN EN ESCRITORIO (OCULTA EN MÓVIL POR CSS) */}
        <nav className="desktop-navbar" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: isActive ? 800 : 600,
                  border: item.highlight && !isActive ? '1px solid #3b82f6' : '1px solid transparent',
                  background: isActive 
                    ? '#2563eb' 
                    : item.highlight 
                      ? 'rgba(37, 99, 235, 0.18)' 
                      : 'transparent',
                  color: isActive ? '#ffffff' : (item.highlight ? '#60a5fa' : '#cbd5e1'),
                  cursor: 'pointer',
                  transition: 'all 0.15s ease-in-out'
                }}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* INFORMACIÓN DEL USUARIO ACTIVO Y BOTONES DERECHA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Badge del Usuario Conectado */}
          <div 
            onClick={() => handleNavClick('/perfil')}
            title={isCliente ? 'Ver mi perfil y medios de pago' : 'Ver mi perfil institucional y atenciones'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: isCliente ? 'rgba(37, 99, 235, 0.12)' : 'rgba(16, 185, 129, 0.12)',
              border: isCliente ? '1px solid #3b82f6' : '1px solid #10b981',
              borderRadius: 20,
              padding: '4px 10px',
              fontSize: 11,
              color: isCliente ? '#93c5fd' : '#6ee7b7',
              fontWeight: 700,
              cursor: 'pointer',
              maxWidth: 160,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {isCliente ? <User size={13} style={{ flexShrink: 0 }} /> : <ShieldCheck size={13} style={{ flexShrink: 0 }} />}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {userRole?.nombre ? userRole.nombre.split(' ')[0] : (isCliente ? 'Cliente' : 'Admin')}
            </span>
          </div>

          {/* Botón Salir en Desktop */}
          <button
            type="button"
            className="desktop-navbar"
            onClick={handleLogout}
            title="Cerrar sesión"
            style={{
              background: 'transparent',
              border: '1px solid #334155',
              borderRadius: 8,
              padding: '6px 10px',
              fontSize: 11,
              fontWeight: 700,
              color: '#94a3b8',
              cursor: 'pointer',
              alignItems: 'center',
              gap: 5
            }}
          >
            <LogOut size={13} />
            <span>Salir</span>
          </button>

          {/* BOTÓN HAMBURGUESA PARA MÓVIL */}
          <button
            type="button"
            className="mobile-nav-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: 8,
              padding: '7px 10px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* MENÚ DESPLEGABLE MÓVIL */}
      {mobileMenuOpen && (
        <div style={{
          background: '#0b1120',
          borderTop: '1px solid #1e293b',
          padding: '12px 16px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6
        }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNavClick(item.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: isActive ? 800 : 600,
                  background: isActive ? '#2563eb' : 'rgba(255, 255, 255, 0.04)',
                  color: isActive ? '#ffffff' : '#cbd5e1',
                  textAlign: 'left',
                  width: '100%',
                  cursor: 'pointer'
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div style={{ borderTop: '1px solid #1e293b', marginTop: 8, paddingTop: 10 }}>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                color: '#f87171',
                background: 'rgba(239, 68, 68, 0.1)',
                width: '100%',
                cursor: 'pointer'
              }}
            >
              <LogOut size={16} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
