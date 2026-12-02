import React, { useState } from 'react';
import { CositucLogo } from './CositucLogo';
import { User, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';

export function Screen1Login({ onNavigate, onSetUserRole }) {
  const [tab, setTab] = useState('turista'); // 'turista' | 'institucional'
  const [email, setEmail] = useState('cliente@cosituc.gob.pe');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [cargando, setCargando] = useState(false);
  const [modalRecuperar, setModalRecuperar] = useState(false);
  const [emailRecuperar, setEmailRecuperar] = useState('');
  const [enviadoRecuperar, setEnviadoRecuperar] = useState(false);

  const handleTabChange = (selectedTab) => {
    setTab(selectedTab);
    setErrorMsg('');
    if (selectedTab === 'turista') {
      setEmail('cliente@cosituc.gob.pe');
      setPassword('123456');
    } else {
      setEmail('admin@cosituc.gob.pe');
      setPassword('admin123');
    }
  };

  const handleLogin = (e) => {
    e?.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanEmail || !cleanPass) {
      setErrorMsg('Por favor ingrese su usuario y contraseña.');
      return;
    }

    setCargando(true);

    setTimeout(() => {
      setCargando(false);

      // Verificación de credenciales
      if (tab === 'turista' || cleanEmail.includes('cliente') || cleanEmail.includes('turista')) {
        if (cleanPass !== '123456' && cleanPass !== 'password123') {
          setErrorMsg('Contraseña incorrecta para el usuario turista.');
          return;
        }
        const userData = {
          rol: 'Cliente',
          nombre: 'Alejandro Zavala',
          email: cleanEmail,
          documento: '73819204'
        };
        localStorage.setItem('sitre_user', JSON.stringify(userData));
        onSetUserRole(userData);
        onNavigate('/mis-boletos');
        return;
      }

      if (tab === 'institucional' || cleanEmail.includes('admin') || cleanEmail.includes('operador') || cleanEmail.includes('cosituc')) {
        if (cleanEmail.includes('operador')) {
          if (cleanPass !== '123456' && cleanPass !== 'operador123' && cleanPass !== 'admin123') {
            setErrorMsg('Credenciales no válidas para Operador de Garita.');
            return;
          }
          const userData = {
            rol: 'Operador',
            nombre: 'Luis Quispe Mamani',
            email: cleanEmail,
            documento: '44519823',
            codigo_empleado: 'COS-GAR-014',
            garita_asignada: 'Garita 01 — Sacsayhuamán',
            cargo: 'Operador de Control y Garita'
          };
          localStorage.setItem('sitre_user', JSON.stringify(userData));
          onSetUserRole(userData);
          onNavigate('/garita');
          return;
        }

        if (cleanPass !== 'admin123' && cleanPass !== '123456') {
          setErrorMsg('Credenciales institucionales no válidas.');
          return;
        }
        const userData = {
          rol: 'Administrador',
          nombre: 'Ing. Carlos Mendoza',
          email: cleanEmail,
          documento: '40928172',
          codigo_empleado: 'COS-ADM-001',
          garita_asignada: 'Todas las Garitas (Supervisión)',
          cargo: 'Administrador General de Operaciones y Garitas'
        };
        localStorage.setItem('sitre_user', JSON.stringify(userData));
        onSetUserRole(userData);
        onNavigate('/dashboard');
        return;
      }

      setErrorMsg('Usuario o contraseña no reconocidos en el sistema.');
    }, 400);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      background: 'linear-gradient(135deg, #0b1120 0%, #1e293b 100%)'
    }}>
      <div style={{
        maxWidth: 1000,
        width: '100%',
        background: '#ffffff',
        borderRadius: 24,
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.1)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))'
      }}>
        {/* LADO IZQUIERDO: Branding Institucional */}
        <div style={{
          background: 'linear-gradient(180deg, #f8fafc 0%, #edf2f7 100%)',
          padding: '48px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: '1px solid #e2e8f0'
        }}>
          <div>
            <CositucLogo size={46} />
            <div style={{ marginTop: 36 }}>
              <span style={{
                background: '#e2e8f0',
                color: '#334155',
                padding: '4px 12px',
                borderRadius: 9999,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase'
              }}>
                Portal Oficial COSITUC
              </span>
              <h1 style={{
                fontSize: 27,
                fontWeight: 900,
                color: '#0f172a',
                marginTop: 14,
                lineHeight: 1.25
              }}>
                Sistema Integrado de Ticketing y Registro de Entradas
              </h1>
              <p style={{
                color: '#475569',
                marginTop: 12,
                fontSize: 13,
                lineHeight: 1.6
              }}>
                Emisión oficial de boletos turísticos, verificación criptográfica en puestos de control de acceso y monitoreo de aforos en los 16 parques arqueológicos del Cusco.
              </p>
            </div>
          </div>

          {/* Sello institucional inferior */}
          <div style={{
            marginTop: 32,
            paddingTop: 20,
            borderTop: '1px solid #e2e8f0',
            fontSize: 11,
            color: '#64748b',
            lineHeight: 1.5
          }}>
            <div style={{ fontWeight: 700, color: '#1e293b' }}>
              Comité de Servicios Integrados Turístico Culturales del Cusco
            </div>
            <div>DDC Cusco • Municipalidad Provincial del Cusco • DIRCETUR</div>
          </div>
        </div>

        {/* LADO DERECHO: Formulario de Autenticación */}
        <div style={{ padding: '44px 38px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Acceso al Sistema
            </h2>
            <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
              Ingresa tus credenciales para acceder a tus boletos o funciones de control
            </p>
          </div>

          {/* Selector de Pestañas Formal */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: '#f1f5f9',
            padding: 4,
            borderRadius: 12,
            marginBottom: 20
          }}>
            <button
              type="button"
              onClick={() => handleTabChange('turista')}
              style={{
                padding: '10px 12px',
                borderRadius: 9,
                fontWeight: 700,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                background: tab === 'turista' ? '#ffffff' : 'transparent',
                color: tab === 'turista' ? '#0f172a' : '#64748b',
                boxShadow: tab === 'turista' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <User size={15} color={tab === 'turista' ? '#2563eb' : '#94a3b8'} />
              <span>Portal Turista</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('institucional')}
              style={{
                padding: '10px 12px',
                borderRadius: 9,
                fontWeight: 700,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                background: tab === 'institucional' ? '#ffffff' : 'transparent',
                color: tab === 'institucional' ? '#0f172a' : '#64748b',
                boxShadow: tab === 'institucional' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <ShieldCheck size={15} color={tab === 'institucional' ? '#10b981' : '#94a3b8'} />
              <span>Personal COSITUC</span>
            </button>
          </div>

          {errorMsg && (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '10px 14px',
              borderRadius: 10,
              fontSize: 13,
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* Campo Usuario o Correo */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 6 }}>
                {tab === 'turista' ? 'Correo electrónico registrado' : 'Usuario o correo institucional'}
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid #cbd5e1',
                borderRadius: 10,
                padding: '0 12px',
                background: '#ffffff'
              }}>
                <User size={17} color="#94a3b8" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={tab === 'turista' ? 'ejemplo@gmail.com' : 'usuario@cosituc.gob.pe'}
                  style={{
                    border: 'none',
                    padding: '11px 10px',
                    width: '100%',
                    fontSize: 14,
                    color: '#0f172a',
                    outline: 'none',
                    background: 'transparent'
                  }}
                />
              </div>
            </div>

            {/* Campo Contraseña */}
            <div style={{ marginBottom: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                  Contraseña de acceso
                </label>
                <a
                  href="#recuperar"
                  onClick={(e) => {
                    e.preventDefault();
                    setEmailRecuperar(email);
                    setEnviadoRecuperar(false);
                    setModalRecuperar(true);
                  }}
                  style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid #cbd5e1',
                borderRadius: 10,
                padding: '0 12px',
                background: '#ffffff'
              }}>
                <Lock size={17} color="#94a3b8" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    border: 'none',
                    padding: '11px 10px',
                    width: '100%',
                    fontSize: 14,
                    color: '#0f172a',
                    outline: 'none',
                    background: 'transparent'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ background: 'none', border: 'none', color: '#64748b', padding: 4, cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Botón Principal Iniciar Sesión */}
            <button
              type="submit"
              disabled={cargando}
              style={{
                width: '100%',
                background: tab === 'turista' ? '#2563eb' : '#0f172a',
                color: '#ffffff',
                border: 'none',
                padding: '13px',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 700,
                cursor: cargando ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                transition: 'background 0.2s'
              }}
            >
              {cargando ? (
                <>
                  <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Validando credenciales...</span>
                </>
              ) : (
                <>
                  <span>Ingresar</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: 'center', fontSize: 12, color: '#64748b' }}>
            {tab === 'turista' ? (
              <span>¿No tienes una cuenta? <a href="#registro" onClick={(e) => { e.preventDefault(); onNavigate('/portal'); }} style={{ color: '#2563eb', fontWeight: 600 }}>Comprar boleto directamente</a></span>
            ) : (
              <span>Acceso restringido para personal operativo y gerencial de COSITUC</span>
            )}
          </div>
        </div>
      </div>

      {/* MODAL RECUPERAR CONTRASEÑA */}
      {modalRecuperar && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: 16
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: 24,
            maxWidth: 420,
            width: '100%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Recuperación de Acceso
            </h3>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 6, lineHeight: 1.5 }}>
              Ingresa tu correo registrado para recibir un enlace de restablecimiento de contraseña.
            </p>

            {enviadoRecuperar ? (
              <div style={{
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#047857',
                padding: 14,
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                marginTop: 14
              }}>
                Se han enviado las instrucciones de recuperación a <strong>{emailRecuperar}</strong>. Si es personal de garita, contacte también a Soporte TI COSITUC.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (emailRecuperar.trim()) setEnviadoRecuperar(true);
                }}
                style={{ marginTop: 14 }}
              >
                <input
                  type="email"
                  required
                  value={emailRecuperar}
                  onChange={(e) => setEmailRecuperar(e.target.value)}
                  placeholder="correo@cosituc.gob.pe"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    fontSize: 14,
                    marginBottom: 14
                  }}
                />
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setModalRecuperar(false)}
                    style={{
                      background: '#f1f5f9',
                      color: '#475569',
                      border: 'none',
                      borderRadius: 8,
                      padding: '9px 14px',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    style={{
                      background: '#2563eb',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: 8,
                      padding: '9px 16px',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    Enviar enlace
                  </button>
                </div>
              </form>
            )}

            {enviadoRecuperar && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
                <button
                  type="button"
                  onClick={() => setModalRecuperar(false)}
                  style={{
                    background: '#0f172a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 8,
                    padding: '9px 16px',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Entendido
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
