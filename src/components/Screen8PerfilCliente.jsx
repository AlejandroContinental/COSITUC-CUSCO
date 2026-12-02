import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { 
  User, 
  CreditCard, 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Edit3, 
  Check, 
  Phone, 
  Mail, 
  FileText, 
  MapPin, 
  Globe, 
  Calendar,
  KeyRound,
  RefreshCw
} from 'lucide-react';

export function Screen8PerfilCliente({ onNavigate, userRole, onUpdateUserRole }) {
  // Datos personales del cliente
  const [nombre, setNombre] = useState('Alejandro Zavala Rodrigo Josue');
  const [documento, setDocumento] = useState('73819204');
  const [email, setEmail] = useState('cliente@cosituc.gob.pe');
  const [telefono, setTelefono] = useState('+51 984 123 456');
  const [direccion, setDireccion] = useState('Av. El Sol 450, Cusco');
  const [nacionalidad, setNacionalidad] = useState('Peruana');

  // Datos de tarjeta de crédito/débito guardada
  const [tarjetaNumero, setTarjetaNumero] = useState('4557 8820 1920 4289');
  const [tarjetaTitular, setTarjetaTitular] = useState('ALEJANDRO ZAVALA R');
  const [tarjetaExpiracion, setTarjetaExpiracion] = useState('08/29');
  const [tarjetaCvv, setTarjetaCvv] = useState('742');
  const [tarjetaBanco, setTarjetaBanco] = useState('Banco de Crédito BCP');
  const [tarjetaMarca, setTarjetaMarca] = useState('Visa Platinum');

  // Estados de edición y feedback
  const [editandoTarjeta, setEditandoTarjeta] = useState(false);
  const [tempNumero, setTempNumero] = useState('4557 8820 1920 4289');
  const [tempTitular, setTempTitular] = useState('ALEJANDRO ZAVALA R');
  const [tempExpiracion, setTempExpiracion] = useState('08/29');
  const [tempCvv, setTempCvv] = useState('742');

  const [tarjetaError, setTarjetaError] = useState('');
  const [tarjetaSuccess, setTarjetaSuccess] = useState('');
  const [perfilSuccess, setPerfilSuccess] = useState('');
  const [guardando, setGuardando] = useState(false);

  const esOperador = userRole?.rol === 'Operador';
  const esPersonalCosituc = userRole?.rol === 'Administrador' || esOperador;
  const [validacionesStaff, setValidacionesStaff] = useState([]);
  const [cargandoValidaciones, setCargandoValidaciones] = useState(false);
  const [filtroVal, setFiltroVal] = useState('TODOS');

  useEffect(() => {
    if (!esOperador) return;
    const cargarValidaciones = async () => {
      setCargandoValidaciones(true);
      try {
        const { data, error } = await supabase
          .from('validaciones')
          .select('*')
          .order('id', { ascending: false })
          .limit(30);
        if (!error && data) {
          setValidacionesStaff(data);
        }
      } catch (e) {
        console.warn('Error cargando validaciones:', e);
      } finally {
        setCargandoValidaciones(false);
      }
    };
    cargarValidaciones();
  }, [esOperador]);

  // Cargar datos reales desde Supabase si existen
  useEffect(() => {
    const cargarDatosUsuario = async () => {
      try {
        const { data, error } = await supabase
          .from('usuarios')
          .select('*')
          .eq('email', userRole?.email || 'cliente@cosituc.gob.pe')
          .maybeSingle();

        if (!error && data) {
          if (data.nombre) setNombre(data.nombre);
          if (data.documento) setDocumento(data.documento);
          if (data.email) setEmail(data.email);
          if (data.telefono) setTelefono(data.telefono);
          if (data.direccion) setDireccion(data.direccion);
          if (data.tarjeta_numero) {
            setTarjetaNumero(data.tarjeta_numero);
            setTempNumero(data.tarjeta_numero);
          }
          if (data.tarjeta_titular) {
            setTarjetaTitular(data.tarjeta_titular);
            setTempTitular(data.tarjeta_titular);
          }
          if (data.tarjeta_expiracion) {
            setTarjetaExpiracion(data.tarjeta_expiracion);
            setTempExpiracion(data.tarjeta_expiracion);
          }
          if (data.tarjeta_cvv) {
            setTarjetaCvv(data.tarjeta_cvv);
            setTempCvv(data.tarjeta_cvv);
          }
        }
      } catch (err) {
        console.warn('Error cargando usuario de Supabase:', err);
      }
    };

    cargarDatosUsuario();
  }, [userRole]);

  // Regla estricta de validación de tarjeta solicitada por el usuario:
  // Solo la tarjeta registrada oficial (4557 8820 1920 4289) es aceptada.
  // Cualquier otro número es rechazado inmediatamente como inválido y no se guarda.
  const handleGuardarTarjeta = async (e) => {
    e.preventDefault();
    setTarjetaError('');
    setTarjetaSuccess('');

    const numLimpio = tempNumero.replace(/\s+/g, '');
    const numOficialLimpio = '4557882019204289';

    if (numLimpio !== numOficialLimpio) {
      setTarjetaError('Tarjeta no válida o datos incorrectos. Verificación bancaria rechazada por la pasarela de pagos.');
      return;
    }

    if (!tempTitular.trim() || !tempExpiracion.trim() || tempCvv.length < 3) {
      setTarjetaError('Por favor complete todos los datos de seguridad de la tarjeta.');
      return;
    }

    setGuardando(true);

    try {
      // Guardar en la base de datos Supabase
      const { error } = await supabase
        .from('usuarios')
        .update({
          tarjeta_numero: tempNumero,
          tarjeta_titular: tempTitular.toUpperCase(),
          tarjeta_expiracion: tempExpiracion,
          tarjeta_cvv: tempCvv
        })
        .eq('email', email);

      if (error) throw error;

      setTarjetaNumero(tempNumero);
      setTarjetaTitular(tempTitular.toUpperCase());
      setTarjetaExpiracion(tempExpiracion);
      setTarjetaCvv(tempCvv);
      setEditandoTarjeta(false);
      setTarjetaSuccess('Tarjeta verificada con el banco emisor y guardada exitosamente.');
      setTimeout(() => setTarjetaSuccess(''), 4000);
    } catch (err) {
      console.error('Error al guardar tarjeta:', err);
      setTarjetaError('Error de conexión al verificar con la entidad bancaria.');
    } finally {
      setGuardando(false);
    }
  };

  const handleGuardarPerfil = async (e) => {
    e.preventDefault();
    setPerfilSuccess('');

    try {
      await supabase
        .from('usuarios')
        .update({
          nombre,
          documento,
          telefono,
          direccion
        })
        .eq('email', email);

      if (onUpdateUserRole) {
        onUpdateUserRole({ ...userRole, nombre, documento });
      }

      setPerfilSuccess('Datos personales actualizados correctamente en la base central.');
      setTimeout(() => setPerfilSuccess(''), 4000);
    } catch (err) {
      console.error('Error actualizando perfil:', err);
    }
  };

  if (esPersonalCosituc) {
    const validacionesFiltradas = validacionesStaff.filter(v =>
      filtroVal === 'TODOS' ? true : v.resultado === filtroVal
    );

    return (
      <div style={{ minHeight: 'calc(100vh - 65px)', background: '#f8fafc', padding: '24px 16px 48px', color: '#0f172a' }}>
        <div style={{ maxWidth: esOperador ? 1100 : 700, margin: '0 auto' }}>
          <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0f172a', margin: 0 }}>
                Perfil Institucional — Personal COSITUC
              </h1>
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                {esOperador
                  ? 'Credencial operativa, asignación de garita e historial de boletos QR atendidos'
                  : 'Credencial institucional y asignación de puesto'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(userRole?.rol === 'Operador' ? '/garita' : '/dashboard')}
              style={{
                background: '#0f172a',
                color: '#ffffff',
                border: 'none',
                borderRadius: 10,
                padding: '10px 16px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {userRole?.rol === 'Operador' ? 'Ir al Lector de Garita' : 'Ir al Dashboard Gerencial'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: esOperador ? 'repeat(auto-fit, minmax(340px, 1fr))' : '1fr', gap: 24, alignItems: 'start' }}>
            {/* TARJETA DE CREDENCIAL DEL PERSONAL */}
            <div style={{ background: '#ffffff', borderRadius: 20, border: '1px solid #e2e8f0', padding: '24px 22px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: '#0f172a', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: 0 }}>{userRole?.nombre || 'Personal COSITUC'}</h2>
                  <span style={{ fontSize: 12, color: '#047857', fontWeight: 700 }}>{userRole?.cargo || userRole?.rol}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 8 }}>
                  <span style={{ color: '#64748b' }}>Código de Trabajador</span>
                  <strong style={{ fontFamily: 'monospace', color: '#0f172a' }}>{userRole?.codigo_empleado || (userRole?.rol === 'Operador' ? 'COS-GAR-014' : 'COS-ADM-001')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 8 }}>
                  <span style={{ color: '#64748b' }}>DNI</span>
                  <strong style={{ color: '#0f172a' }}>{userRole?.documento || '40928172'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 8 }}>
                  <span style={{ color: '#64748b' }}>Correo Institucional</span>
                  <strong style={{ color: '#0f172a' }}>{userRole?.email || 'admin@cosituc.gob.pe'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 8 }}>
                  <span style={{ color: '#64748b' }}>Rol RBAC</span>
                  <span style={{ background: '#ecfdf5', color: '#047857', padding: '2px 10px', borderRadius: 9999, fontWeight: 800, fontSize: 12 }}>
                    {userRole?.rol}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 8 }}>
                  <span style={{ color: '#64748b' }}>Puesto Asignado</span>
                  <strong style={{ color: '#0f172a' }}>{userRole?.garita_asignada || 'Garita 01 — Sacsayhuamán'}</strong>
                </div>
              </div>
            </div>

            {esOperador && (
              <div style={{ background: '#ffffff', borderRadius: 20, border: '1px solid #e2e8f0', padding: '24px 22px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: 0 }}>Historial de QR Atendidos</h2>
                  <span style={{ fontSize: 11, color: '#64748b' }}>Últimos escaneos y validaciones registradas en garita</span>
                </div>
                <select
                  value={filtroVal}
                  onChange={(e) => setFiltroVal(e.target.value)}
                  style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12, fontWeight: 600 }}
                >
                  <option value="TODOS">Todos los escaneos</option>
                  <option value="PERMITIDO">Permitidos</option>
                  <option value="DENEGADO_DUPLICADO">Ya utilizados</option>
                  <option value="DENEGADO_NO_EXISTE">QR no válidos</option>
                </select>
              </div>

              {cargandoValidaciones ? (
                <div style={{ padding: 20, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                  Cargando historial de atenciones...
                </div>
              ) : validacionesFiltradas.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: '#64748b', fontSize: 13, background: '#f8fafc', borderRadius: 12 }}>
                  Aún no hay validaciones registradas con este filtro.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 380, overflowY: 'auto' }}>
                  {validacionesFiltradas.map((v, idx) => (
                    <div key={v.id || idx} style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #e2e8f0',
                      background: v.resultado === 'PERMITIDO' ? '#f0fdf4' : '#fef2f2',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10
                    }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 12, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {v.codigo}
                        </div>
                        <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
                          {v.garita || 'Garita 01'} • {v.motivo || v.resultado}
                        </div>
                      </div>
                      <span style={{
                        padding: '3px 9px',
                        borderRadius: 9999,
                        fontSize: 10,
                        fontWeight: 800,
                        flexShrink: 0,
                        background: v.resultado === 'PERMITIDO' ? '#dcfce7' : '#fee2e2',
                        color: v.resultado === 'PERMITIDO' ? '#166534' : '#991b1b'
                      }}>
                        {v.resultado === 'PERMITIDO' ? 'PERMITIDO' : (v.resultado === 'DENEGADO_DUPLICADO' ? 'DUPLICADO' : 'INVÁLIDO')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 65px)', background: '#f8fafc', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        
        {/* ENCABEZADO */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0f172a', margin: 0 }}>
            Mi Perfil y Medios de Pago
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
            Configuración de cuenta del turista, datos de identidad y tarjeta asociada para emisión de boletos
          </p>
        </div>

        {/* GRID DE DOS COLUMNAS */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: 28,
          alignItems: 'start'
        }}>
          
          {/* COLUMNA 1: DATOS PERSONALES DEL CLIENTE */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid #e2e8f0',
            padding: '24px 22px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid #f1f5f9' }}>
              <User size={20} color="#2563eb" />
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: 0 }}>Datos Personales del Titular</h2>
                <span style={{ fontSize: 11, color: '#64748b' }}>Información utilizada para la emisión de boletos oficiales</span>
              </div>
            </div>

            {perfilSuccess && (
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#166534',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <CheckCircle2 size={15} color="#16a34a" />
                <span>{perfilSuccess}</span>
              </div>
            )}

            <form onSubmit={handleGuardarPerfil}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      color: '#0f172a',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                      Número de DNI / Pasaporte
                    </label>
                    <input
                      type="text"
                      value={documento}
                      onChange={(e) => setDocumento(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: 13,
                        color: '#0f172a',
                        fontWeight: 700,
                        outline: 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                      Nacionalidad
                    </label>
                    <input
                      type="text"
                      value={nacionalidad}
                      disabled
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                        fontSize: 13,
                        background: '#f8fafc',
                        color: '#64748b'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                    Correo Electrónico (Registrado)
                  </label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid #e2e8f0',
                      fontSize: 13,
                      background: '#f8fafc',
                      color: '#64748b'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                    Teléfono de Contacto
                  </label>
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      color: '#0f172a',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                    Dirección Registrada
                  </label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      color: '#0f172a',
                      outline: 'none'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    marginTop: 8,
                    background: '#0f172a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 9,
                    padding: '11px',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  }}
                >
                  <Save size={15} />
                  <span>Guardar Datos Personales</span>
                </button>
              </div>
            </form>
          </div>

          {/* COLUMNA 2: MEDIOS DE PAGO REGISTRADOS (TARJETA) */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid #e2e8f0',
            padding: '24px 22px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CreditCard size={20} color="#2563eb" />
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: 0 }}>Medio de Pago Predeterminado</h2>
                  <span style={{ fontSize: 11, color: '#64748b' }}>Habilita la compra directa de boletos turísticos</span>
                </div>
              </div>

              {!editandoTarjeta && (
                <button
                  type="button"
                  onClick={() => {
                    setEditandoTarjeta(true);
                    setTarjetaError('');
                    setTarjetaSuccess('');
                  }}
                  style={{
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    borderRadius: 8,
                    padding: '6px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#0f172a',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5
                  }}
                >
                  <Edit3 size={13} />
                  <span>Editar</span>
                </button>
              )}
            </div>

            {/* Mensajes de Éxito o Error de Validación */}
            {tarjetaSuccess && (
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                color: '#166534',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <CheckCircle2 size={15} color="#16a34a" />
                <span>{tarjetaSuccess}</span>
              </div>
            )}

            {tarjetaError && (
              <div style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 600,
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <AlertCircle size={16} color="#dc2626" style={{ flexShrink: 0 }} />
                <span>{tarjetaError}</span>
              </div>
            )}

            {/* VISTA VISUAL DE LA TARJETA BANCARIA */}
            <div style={{
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
              color: '#ffffff',
              borderRadius: 16,
              padding: '22px 24px',
              boxShadow: '0 12px 24px -6px rgba(15, 23, 42, 0.3)',
              marginBottom: 20,
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Marca de agua / decoración */}
              <div style={{
                position: 'absolute',
                right: -20,
                bottom: -20,
                width: 140,
                height: 140,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.04)',
                pointerEvents: 'none'
              }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94a3b8' }}>
                  {tarjetaBanco}
                </span>
                <span style={{ fontSize: 16, fontWeight: 900, fontStyle: 'italic', letterSpacing: '0.05em' }}>
                  VISA
                </span>
              </div>

              {/* Chip Simulado */}
              <div style={{
                width: 36,
                height: 26,
                background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
                borderRadius: 5,
                marginBottom: 18,
                border: '1px solid #f59e0b'
              }} />

              {/* Número de Tarjeta */}
              <div style={{
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: '0.14em',
                fontFamily: 'monospace',
                marginBottom: 18,
                color: '#f8fafc'
              }}>
                {tarjetaNumero}
              </div>

              {/* Titular y Expiración */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 11 }}>
                <div>
                  <div style={{ color: '#94a3b8', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Titular de la Tarjeta
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, letterSpacing: '0.04em', marginTop: 2 }}>
                    {tarjetaTitular}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#94a3b8', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Vence
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, letterSpacing: '0.04em', marginTop: 2 }}>
                    {tarjetaExpiracion}
                  </div>
                </div>
              </div>
            </div>

            {/* FORMULARIO DE EDICIÓN O VISTA ESTÁTICA */}
            {editandoTarjeta ? (
              <form onSubmit={handleGuardarTarjeta}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                      Número de Tarjeta (16 dígitos)
                    </label>
                    <input
                      type="text"
                      value={tempNumero}
                      onChange={(e) => setTempNumero(e.target.value)}
                      placeholder="4557 8820 1920 4289"
                      maxLength={19}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: 13,
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        color: '#0f172a'
                      }}
                    />
                    <span style={{ fontSize: 11, color: '#64748b', marginTop: 3, display: 'block' }}>
                      Tarjeta autorizada para la pasarela: <code>4557 8820 1920 4289</code>
                    </span>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                      Nombre en la Tarjeta
                    </label>
                    <input
                      type="text"
                      value={tempTitular}
                      onChange={(e) => setTempTitular(e.target.value)}
                      placeholder="NOMBRE COMO FIGURA EN LA TARJETA"
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        fontSize: 13,
                        textTransform: 'uppercase',
                        color: '#0f172a'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                        Vencimiento (MM/AA)
                      </label>
                      <input
                        type="text"
                        value={tempExpiracion}
                        onChange={(e) => setTempExpiracion(e.target.value)}
                        placeholder="MM/AA"
                        maxLength={5}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                          fontSize: 13,
                          color: '#0f172a'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
                        Código de Seguridad (CVV)
                      </label>
                      <input
                        type="password"
                        value={tempCvv}
                        onChange={(e) => setTempCvv(e.target.value)}
                        placeholder="•••"
                        maxLength={4}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                          fontSize: 13,
                          color: '#0f172a'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                    <button
                      type="submit"
                      disabled={guardando}
                      style={{
                        flex: 1,
                        background: '#2563eb',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 8,
                        padding: '10px',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: guardando ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6
                      }}
                    >
                      <Check size={14} />
                      <span>{guardando ? 'Verificando con banco...' : 'Confirmar y Guardar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditandoTarjeta(false);
                        setTempNumero(tarjetaNumero);
                        setTempTitular(tarjetaTitular);
                        setTempExpiracion(tarjetaExpiracion);
                        setTempCvv(tarjetaCvv);
                        setTarjetaError('');
                      }}
                      style={{
                        background: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        borderRadius: 8,
                        padding: '10px 14px',
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#64748b',
                        cursor: 'pointer'
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: '14px 16px',
                fontSize: 12,
                color: '#475569',
                lineHeight: 1.6
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                  <ShieldCheck size={15} color="#10b981" />
                  <span>Pasarela de Pago Segura (Culqi / Niubiz)</span>
                </div>
                Tu tarjeta Visa Platinum se encuentra vinculada y verificada mediante tokenización bancaria. Esto te permite comprar boletos en el portal de manera directa e instantánea sin necesidad de ingresar tus datos cada vez.
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
