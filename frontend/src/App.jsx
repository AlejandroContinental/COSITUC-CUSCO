import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { InstitutionalNavbar } from './components/InstitutionalNavbar';
import { Screen1Login } from './components/Screen1Login';
import { Screen2Portal } from './components/Screen2Portal';
import { Screen3MisBoletos } from './components/Screen3MisBoletos';
import { Screen4TabletGarita } from './components/Screen4TabletGarita';
import { Screen5Dashboard } from './components/Screen5Dashboard';
import { Screen6Usuarios } from './components/Screen6Usuarios';
import { Screen7Tarifas } from './components/Screen7Tarifas';
import { Screen8PerfilCliente } from './components/Screen8PerfilCliente';

import { 
  BOLETOS_INICIALES, 
  TRANSACCIONES_INICIALES, 
  USUARIOS_INICIALES, 
  AUDITORIA_INICIAL 
} from './data/mockData';

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const cargaBoletosEnCurso = useRef(false);

  const [userRole, setUserRole] = useState(() => {
    try {
      const saved = localStorage.getItem('sitre_user');
      return saved ? JSON.parse(saved) : { rol: 'Invitado', nombre: 'Turista Registrado' };
    } catch (e) {
      return { rol: 'Invitado', nombre: 'Turista Registrado' };
    }
  });

  const [boletos, setBoletos] = useState(() => {
    try {
      const cached = localStorage.getItem('sitre_cache_boletos');
      return cached ? JSON.parse(cached) : BOLETOS_INICIALES;
    } catch (e) {
      return BOLETOS_INICIALES;
    }
  });
  const [transacciones, setTransacciones] = useState(TRANSACCIONES_INICIALES);
  const [usuarios, setUsuarios] = useState(USUARIOS_INICIALES);
  const [auditoria, setAuditoria] = useState(AUDITORIA_INICIAL);
  const [preloadedCode, setPreloadedCode] = useState('');
  const [fraudCount, setFraudCount] = useState(0);

  // Adaptador universal para onNavigate (acepta rutas '/portal' o números legados 1, 2, 3...)
  const handleNavigate = (destination) => {
    if (typeof destination === 'number') {
      const routeMap = {
        1: '/login',
        2: '/portal',
        3: '/mis-boletos',
        4: '/garita',
        5: '/dashboard',
        6: '/usuarios',
        7: '/tarifas'
      };
      navigate(routeMap[destination] || '/portal');
    } else {
      navigate(destination);
    }
  };

  // 1. CARGA INICIAL Y TIEMPO REAL CON SUPABASE
  const cargarBoletosDesdeSupabase = async () => {
    if (cargaBoletosEnCurso.current || (typeof navigator !== 'undefined' && !navigator.onLine)) return;

    cargaBoletosEnCurso.current = true;
    try {
      const todosLosBoletos = [];
      const tamanoPagina = 1000;
      let desde = 0;

      while (true) {
        const { data, error } = await supabase
          .from('boletos')
          .select('*')
          .order('fecha_emision', { ascending: false })
          .order('id', { ascending: true })
          .range(desde, desde + tamanoPagina - 1);

        if (error) throw error;

        const pagina = data || [];
        todosLosBoletos.push(...pagina);
        if (pagina.length < tamanoPagina) break;
        desde += tamanoPagina;
      }

      setBoletos(todosLosBoletos);
      try {
        localStorage.setItem('sitre_cache_boletos', JSON.stringify(todosLosBoletos));
      } catch (err) {
        console.warn('No se pudo guardar la caché local de boletos:', err);
      }
    } catch (err) {
      console.warn('Error al sincronizar boletos desde Supabase:', err);
    } finally {
      cargaBoletosEnCurso.current = false;
    }
  };

  useEffect(() => {
    cargarBoletosDesdeSupabase();

    // 1. Suscripción a cambios en tiempo real vía WebSockets
    const channel = supabase
      .channel('boletos-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'boletos' },
        () => {
          cargarBoletosDesdeSupabase();
        }
      )
      .subscribe();

    // 2. Respaldo de sincronización continua rápida (cada 2.5s)
    const interval = setInterval(() => {
      cargarBoletosDesdeSupabase();
    }, 2500);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  // 2. EMISIÓN DE BOLETO (DESDE EL PORTAL WEB DE COMPRA)
  const handleEmitirBoleto = async (datosCompra) => {
    const prefix = (datosCompra.sitio || 'SAC').slice(0, 3).toUpperCase();
    const hex = Math.random().toString(16).substring(2, 6).toUpperCase();
    const codigo = `BT-${prefix}-2489102-${hex}`;
    const payload = `COSITUC|${codigo}|${datosCompra.sitio}|${datosCompra.titular}|${datosCompra.cantidad}|ACTIVO`;

    const nuevoBoletoObj = {
      codigo,
      sitio: datosCompra.sitio,
      circuito: 'Circuito I - Integral',
      tipo_visitante: datosCompra.tipo_visitante || 'Adulto General',
      cantidad: datosCompra.cantidad || 1,
      titular: datosCompra.titular,
      documento: datosCompra.documento,
      nacionalidad: datosCompra.nacionalidad || 'Peruana',
      fecha_visita: new Date().toISOString().split('T')[0],
      monto_total: datosCompra.monto_total || 70.00,
      metodo_pago: datosCompra.metodo_pago || 'Tarjeta Visa Débito (**** 4289)',
      estado: 'Activo',
      qr_payload: payload
    };

    try {
      const { data, error } = await supabase
        .from('boletos')
        .insert([nuevoBoletoObj])
        .select()
        .single();

      if (!error && data) {
        setBoletos([data, ...boletos]);
      } else {
        setBoletos([nuevoBoletoObj, ...boletos]);
      }
    } catch (e) {
      console.warn('Guardado local por fallo en cloud:', e);
      setBoletos([nuevoBoletoObj, ...boletos]);
    }

    // Registrar transacción
    const nuevaTrx = {
      id: `TRX-${Math.floor(10000 + Math.random() * 90000)}`,
      fecha_hora: new Date().toLocaleTimeString(),
      sitio: datosCompra.sitio,
      boletos: datosCompra.cantidad || 1,
      monto: datosCompra.monto_total || 70.00,
      metodo_pago: 'Tarjeta - Culqi',
      estado: 'Aprobado'
    };
    setTransacciones([nuevaTrx, ...transacciones]);

    return nuevoBoletoObj;
  };

  // 3. VALIDACIÓN DE BOLETO (DESDE EL CELULAR O MODO GARITA)
  const handleValidarBoleto = async (codigoOInput) => {
    let codigo = codigoOInput.trim();
    if (codigo.includes('COSITUC|')) {
      const parts = codigo.split('|');
      if (parts[1]) codigo = parts[1].trim();
    }

    const timestamp = new Date().toLocaleString();

    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Dispositivo sin conexión');
      }

      const { data: boleto, error } = await supabase
        .from('boletos')
        .select('*')
        .eq('codigo', codigo)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!boleto) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          throw new Error('La conexión se perdió durante la consulta');
        }

        setFraudCount(prev => prev + 1);
        try {
          await supabase.from('validaciones').insert([{
            codigo,
            resultado: 'DENEGADO_NO_EXISTE',
            motivo: 'Código no registrado',
            garita: 'Garita Sacsayhuamán 01'
          }]);
        } catch (e) {}

        return {
          valido: false,
          estado_validacion: 'ACCESO_DENEGADO_NO_EXISTE',
          codigo,
          fecha_hora: timestamp
        };
      }

      const estadoNorm = (boleto.estado || '').trim().toLowerCase();
      if (estadoNorm === 'utilizado' || estadoNorm === 'usado' || estadoNorm === 'canjeado') {
        setFraudCount(prev => prev + 1);
        try {
          await supabase.from('validaciones').insert([{
            boleto_id: boleto.id,
            codigo: boleto.codigo,
            resultado: 'DENEGADO_DUPLICADO',
            motivo: 'Boleto ya utilizado previamente',
            garita: 'Garita Sacsayhuamán 01'
          }]);
        } catch (e) {}

        return {
          valido: false,
          estado_validacion: 'ACCESO_DENEGADO_DUPLICADO',
          codigo: boleto.codigo,
          sitio: boleto.sitio,
          titular: boleto.titular,
          documento: boleto.documento,
          fecha_hora: timestamp
        };
      }

      // Boleto Activo -> Validar
      const { error: actualizarError } = await supabase
        .from('boletos')
        .update({
          estado: 'Utilizado',
          fecha_validacion: new Date().toISOString(),
          garita_validacion: 'Garita Sacsayhuamán 01'
        })
        .eq('id', boleto.id);
      if (actualizarError) throw actualizarError;

      try {
        const { error: registroError } = await supabase.from('validaciones').insert([{
          boleto_id: boleto.id,
          codigo: boleto.codigo,
          resultado: 'PERMITIDO',
          motivo: 'Primer ingreso autorizado',
          garita: 'Garita Sacsayhuamán 01'
        }]);
        if (registroError) console.error('No se pudo registrar la validación en auditoría:', registroError);
      } catch (registroError) {
        console.error('No se pudo registrar la validación en auditoría:', registroError);
      }

      setBoletos(prev => prev.map(b => b.codigo === codigo ? { ...b, estado: 'Utilizado' } : b));
      try {
        const cached = localStorage.getItem('sitre_cache_boletos');
        const cachedBoletos = cached ? JSON.parse(cached) : boletos;
        if (Array.isArray(cachedBoletos)) {
          const actualizados = cachedBoletos.map(b => b.codigo === codigo ? { ...b, estado: 'Utilizado' } : b);
          localStorage.setItem('sitre_cache_boletos', JSON.stringify(actualizados));
        }
      } catch (cacheError) {
        console.warn('No se pudo actualizar la caché local de boletos:', cacheError);
      }

      return {
        valido: true,
        estado_validacion: 'ACCESO_PERMITIDO',
        codigo: boleto.codigo,
        sitio: boleto.sitio,
        titular: boleto.titular,
        documento: boleto.documento,
        tipo_visitante: boleto.tipo_visitante,
        cantidad: boleto.cantidad,
        fecha_hora: timestamp
      };

    } catch (err) {
      console.warn('Error de red al validar en Supabase, usando caché offline:', err);
      let listaLocal = [];
      try {
        const cached = localStorage.getItem('sitre_cache_boletos');
        const parsed = cached ? JSON.parse(cached) : [];
        if (Array.isArray(parsed)) listaLocal = parsed;
      } catch (cacheError) {
        console.warn('No se pudo leer la caché offline de boletos:', cacheError);
      }

      let cola = [];
      try {
        const savedCola = localStorage.getItem('sitre_cola_offline');
        const parsed = savedCola ? JSON.parse(savedCola) : [];
        if (Array.isArray(parsed)) cola = parsed;
      } catch (queueError) {
        console.warn('No se pudo leer la cola offline:', queueError);
      }

      const local = listaLocal.find(b => b.codigo === codigo);
      if (!local) {
        return { valido: false, offline: true, estado_validacion: 'ACCESO_DENEGADO_NO_EXISTE', codigo, fecha_hora: timestamp };
      }

      const yaEnCola = cola.some(c => c.codigo === codigo);
      const estadoLocal = (local.estado || '').trim().toLowerCase();
      if (yaEnCola || estadoLocal === 'utilizado' || estadoLocal === 'usado' || estadoLocal === 'canjeado') {
        return { valido: false, offline: true, estado_validacion: 'ACCESO_DENEGADO_DUPLICADO', codigo, sitio: local.sitio, titular: local.titular, fecha_hora: timestamp };
      }

      const nuevaCola = [...cola, { codigo, fecha: new Date().toISOString() }];
      try {
        localStorage.setItem('sitre_cola_offline', JSON.stringify(nuevaCola));
      } catch (storageError) {
        console.error('No se pudo guardar la validación offline:', storageError);
        return {
          valido: false,
          offline: true,
          estado_validacion: 'ERROR_GUARDADO_OFFLINE',
          codigo,
          fecha_hora: timestamp
        };
      }

      const actualizados = listaLocal.map(b => b.codigo === codigo ? { ...b, estado: 'Utilizado' } : b);
      setBoletos(actualizados);
      try {
        localStorage.setItem('sitre_cache_boletos', JSON.stringify(actualizados));
      } catch (e) {}

      return {
        valido: true,
        offline: true,
        estado_validacion: 'ACCESO_PERMITIDO',
        codigo,
        sitio: local.sitio,
        titular: local.titular,
        documento: local.documento,
        tipo_visitante: local.tipo_visitante,
        cantidad: local.cantidad,
        fecha_hora: timestamp
      };
    }
  };

  const boletosValidadosHoy = boletos.filter(b => b.estado === 'Utilizado').length;
  const recaudacionTotal = boletos.reduce((acc, b) => acc + (parseFloat(b.monto_total) || 0), 0);

  const statsDashboard = {
    recaudacion_total: recaudacionTotal || 24860,
    recaudacion_hoy: recaudacionTotal > 24860 ? recaudacionTotal : 24860,
    boletos_vendidos_hoy: boletos.length || 1248,
    aforo_actual_total: 68 + boletosValidadosHoy,
    fraudes_detectados: fraudCount,
    historico_7_dias: [
      { fecha: '24 May', recaudacion: 18900, boletos: 620 },
      { fecha: '25 May', recaudacion: 21400, boletos: 780 },
      { fecha: '26 May', recaudacion: 24860, boletos: 890 },
      { fecha: '27 May', recaudacion: 22100, boletos: 810 },
      { fecha: '28 May', recaudacion: recaudacionTotal > 24860 ? recaudacionTotal : 25900, boletos: boletos.length }
    ]
  };

  const handleCrearUsuario = (u) => setUsuarios([...usuarios, { ...u, id: Date.now() }]);
  const handleToggleEstadoUsuario = (id) => setUsuarios(usuarios.map(u => u.id === id ? { ...u, estado: u.estado === 'Activo' ? 'Inactivo' : 'Activo' } : u));
  const handleEliminarUsuario = (id) => setUsuarios(usuarios.filter(u => u.id !== id));

  // Ocultar Navbar en la pantalla de Login para que sea limpia e institucional
  const isLoginPage = location.pathname === '/' || location.pathname === '/login';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      {!isLoginPage && (
        <InstitutionalNavbar
          currentPath={location.pathname}
          onNavigate={handleNavigate}
          userRole={userRole}
        />
      )}

      <main style={{ flex: 1 }}>
        <Routes>
          {/* Ruta principal: Login institucional obligatorio */}
          <Route path="/" element={
            <Screen1Login
              onNavigate={handleNavigate}
              onSetUserRole={(rolData) => setUserRole(rolData)}
            />
          } />
          <Route path="/login" element={
            <Screen1Login
              onNavigate={handleNavigate}
              onSetUserRole={(rolData) => setUserRole(rolData)}
            />
          } />

          {/* Rutas de la aplicación con separación estricta de roles (RBAC) */}
          <Route path="/portal" element={
            (userRole.rol === 'Operador' || userRole.rol === 'Administrador') ? (
              <Navigate to={userRole.rol === 'Operador' ? '/garita' : '/dashboard'} replace />
            ) : (
              <Screen2Portal
                onNavigate={handleNavigate}
                userRole={userRole}
                onEmitirBoleto={handleEmitirBoleto}
              />
            )
          } />

          <Route path="/mis-boletos" element={
            (userRole.rol === 'Operador' || userRole.rol === 'Administrador') ? (
              <Navigate to={userRole.rol === 'Operador' ? '/garita' : '/dashboard'} replace />
            ) : (
              <Screen3MisBoletos
                onNavigate={handleNavigate}
                boletos={boletos}
              />
            )
          } />

          <Route path="/garita" element={
            (userRole.rol === 'Cliente' || userRole.rol === 'Administrador') ? (
              <Navigate to={userRole.rol === 'Cliente' ? '/mis-boletos' : '/dashboard'} replace />
            ) : (
              <Screen4TabletGarita
                onNavigate={handleNavigate}
                boletos={boletos}
                onValidarBoleto={handleValidarBoleto}
                preloadedCode={preloadedCode}
              />
            )
          } />

          <Route path="/dashboard" element={
            (userRole.rol === 'Cliente' || userRole.rol === 'Operador') ? (
              <Navigate to={userRole.rol === 'Cliente' ? '/mis-boletos' : '/garita'} replace />
            ) : (
              <Screen5Dashboard
                onNavigate={handleNavigate}
                stats={statsDashboard}
                transacciones={transacciones}
              />
            )
          } />

          <Route path="/usuarios" element={
            (userRole.rol === 'Cliente' || userRole.rol === 'Operador') ? (
              <Navigate to={userRole.rol === 'Cliente' ? '/mis-boletos' : '/garita'} replace />
            ) : (
              <Screen6Usuarios
                onNavigate={handleNavigate}
                usuarios={usuarios}
                auditoria={auditoria}
                onCrearUsuario={handleCrearUsuario}
                onToggleEstadoUsuario={handleToggleEstadoUsuario}
                onEliminarUsuario={handleEliminarUsuario}
              />
            )
          } />

          <Route path="/tarifas" element={
            (userRole.rol === 'Cliente' || userRole.rol === 'Operador') ? (
              <Navigate to={userRole.rol === 'Cliente' ? '/mis-boletos' : '/garita'} replace />
            ) : (
              <Screen7Tarifas
                onNavigate={handleNavigate}
              />
            )
          } />

          <Route path="/perfil" element={
            <Screen8PerfilCliente
              onNavigate={handleNavigate}
              userRole={userRole}
              onUpdateUserRole={(nuevoRol) => setUserRole(nuevoRol)}
            />
          } />

          {/* Redirección por defecto ante rutas desconocidas */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
