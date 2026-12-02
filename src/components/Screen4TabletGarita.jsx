import React, { useState, useEffect, useRef } from 'react';
import jsQR from 'jsqr';
import { supabase } from '../supabaseClient';
import { 
  Check, 
  X, 
  AlertTriangle, 
  Scan, 
  ShieldAlert, 
  Loader2, 
  Camera, 
  CameraOff, 
  RefreshCw,
  User,
  Calendar,
  Ticket,
  MapPin,
  Clock,
  Sparkles,
  ExternalLink,
  Ban
} from 'lucide-react';
import { playSuccessSound, playErrorSound } from '../utils/audioEffects';

export function Screen4TabletGarita({ onNavigate, boletos, onValidarBoleto, preloadedCode }) {
  const [codigoInput, setCodigoInput] = useState(preloadedCode || '');
  const [escaneando, setEscaneando] = useState(false);
  const [camaraActiva, setCamaraActiva] = useState(false);
  const [iniciandoCamara, setIniciandoCamara] = useState(false);
  const [fotoCapturada, setFotoCapturada] = useState(null);
  const [faseEscaneo, setFaseEscaneo] = useState('Consultando base de datos central...');
  const [errorInput, setErrorInput] = useState('');
  const [resultado, setResultado] = useState(null);
  const [historialValidaciones, setHistorialValidaciones] = useState([]);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [colaOffline, setColaOffline] = useState(() => {
    try {
      const saved = localStorage.getItem('sitre_cola_offline');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [syncNotice, setSyncNotice] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafIdRef = useRef(null);
  const scanningLockedRef = useRef(false);
  const sincronizacionEnCursoRef = useRef(false);

  // Limpieza al desmontar el componente y carga inicial del historial desde BD
  useEffect(() => {
    const cargarHistorialBD = async () => {
      try {
        const { data, error } = await supabase
          .from('validaciones')
          .select('*')
          .order('id', { ascending: false })
          .limit(10);
        if (!error && data && data.length > 0) {
          setHistorialValidaciones(data.map(v => ({
            hora: v.fecha_validacion ? new Date(v.fecha_validacion).toLocaleTimeString() : 'Reciente',
            codigo: v.codigo,
            sitio: v.garita || 'Garita Central',
            estado: v.resultado === 'PERMITIDO' ? 'PERMITIDO' : (v.resultado === 'DENEGADO_DUPLICADO' ? 'DUPLICADO' : 'NO_EXISTE'),
            titular: v.motivo || 'Registro BD'
          })));
        }
      } catch (e) {}
    };
    cargarHistorialBD();

    const sincronizarCola = async () => {
      if (sincronizacionEnCursoRef.current || !navigator.onLine) return;

      sincronizacionEnCursoRef.current = true;
      try {
        const saved = localStorage.getItem('sitre_cola_offline');
        const pendientes = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(pendientes) || pendientes.length === 0) return;

        const restantes = [];
        let sincronizados = 0;
        for (const item of pendientes) {
          if (!navigator.onLine) {
            restantes.push(item);
            continue;
          }

          try {
            const resultado = await onValidarBoleto(item.codigo);
            if (
              resultado.offline ||
              (!resultado.valido && resultado.estado_validacion !== 'ACCESO_DENEGADO_DUPLICADO')
            ) {
              restantes.push(item);
            } else {
              sincronizados += 1;
            }
          } catch (err) {
            console.warn(`No se pudo sincronizar la validación offline ${item.codigo}:`, err);
            restantes.push(item);
          }
        }

        try {
          localStorage.setItem('sitre_cola_offline', JSON.stringify(restantes));
        } catch (err) {
          console.error('No se pudo actualizar la cola de validaciones offline:', err);
          return;
        }
        setColaOffline(restantes);
        if (sincronizados > 0 && restantes.length === 0) {
          setSyncNotice(`Se sincronizaron ${sincronizados} validaciones offline con la base central.`);
          setTimeout(() => setSyncNotice(''), 4000);
        }
      } catch (err) {
        console.error('No se pudo procesar la cola de validaciones offline:', err);
      } finally {
        sincronizacionEnCursoRef.current = false;
      }
    };

    const handleOnline = () => {
      setIsOnline(true);
      sincronizarCola();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    if (navigator.onLine) sincronizarCola();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      detenerCamaraDirecto();
    };
  }, []);

  const detenerCamaraDirecto = () => {
    scanningLockedRef.current = true;
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach(track => track.stop());
      } catch (e) {
        console.warn('Error deteniendo tracks:', e);
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCamaraActiva(false);
    setIniciandoCamara(false);
  };

  const detenerCamara = () => {
    detenerCamaraDirecto();
  };

  // Iniciar el escáner nativo con getUserMedia + jsQR
  const iniciarCamara = async () => {
    detenerCamaraDirecto();
    setErrorInput('');
    setResultado(null);
    setFotoCapturada(null);
    setIniciandoCamara(true);
    scanningLockedRef.current = false;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Tu navegador o dispositivo no soporta acceso directo a la cámara.');
      }

      // Restricciones para usar la cámara trasera en alta definición
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
      }

      setCamaraActiva(true);
      setIniciandoCamara(false);

      // Iniciar el ciclo continuo de detección de fotogramas
      iniciarLoopEscaneo();

    } catch (err) {
      console.error('Error al encender cámara:', err);
      setErrorInput(
        err.name === 'NotAllowedError' 
          ? 'Permiso de cámara denegado. Habilita los permisos en la barra de direcciones de tu navegador.'
          : 'No se pudo activar la cámara. Verifica que otra app no la esté usando.'
      );
      detenerCamaraDirecto();
    }
  };

  // Ciclo continuo de análisis de frames con jsQR
  const iniciarLoopEscaneo = () => {
    const scanFrame = () => {
      if (scanningLockedRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && video.readyState === video.HAVE_ENOUGH_DATA && canvas) {
        const width = video.videoWidth;
        const height = video.videoHeight;

        if (width > 0 && height > 0) {
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(video, 0, 0, width, height);

          // Extraer los datos de píxeles
          const imageData = ctx.getImageData(0, 0, width, height);

          // Probar decodificación con jsQR (modo estándar y con inversión para fondos oscuros)
          let code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert'
          });

          if (!code) {
            code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'attemptBoth'
            });
          }

          if (code && code.data && code.data.trim().length > 0) {
            // ¡QR DETECTADO CON ÉXITO!
            scanningLockedRef.current = true;

            // 1. Tomar foto congelada del fotograma exacto (efecto WhatsApp)
            try {
              const snapshot = canvas.toDataURL('image/jpeg', 0.92);
              setFotoCapturada(snapshot);
            } catch (e) {
              console.warn('Error al generar snapshot:', e);
            }

            // 2. Apagar el sensor de la cámara inmediatamente
            if (streamRef.current) {
              streamRef.current.getTracks().forEach(track => track.stop());
              streamRef.current = null;
            }
            if (videoRef.current) {
              videoRef.current.srcObject = null;
            }
            setCamaraActiva(false);

            // 3. Ejecutar la validación del código obtenido
            ejecutarValidacion(code.data);
            return;
          }
        }
      }

      rafIdRef.current = requestAnimationFrame(scanFrame);
    };

    rafIdRef.current = requestAnimationFrame(scanFrame);
  };

  const ejecutarValidacion = async (codigoAProbar) => {
    if (!codigoAProbar || !codigoAProbar.trim()) {
      setErrorInput('Por favor ingrese o escanee un código de boleto.');
      return;
    }

    const textoEscaneadoOriginal = codigoAProbar.trim();
    let cod = textoEscaneadoOriginal;

    // Si viene en formato con pipe COSITUC|BT-...|...
    if (cod.includes('COSITUC|')) {
      const parts = cod.split('|');
      if (parts[1]) cod = parts[1].trim();
    }

    setErrorInput('');
    setEscaneando(true);
    const puedeConsultarServidor = isOnline && (typeof navigator === 'undefined' || navigator.onLine);
    setFaseEscaneo(puedeConsultarServidor ? 'Verificando boleto en la base de datos central...' : 'Modo Offline: validando en caché local y encolando...');

    if (!puedeConsultarServidor) {
      // Operación Híbrida Offline (RF-04): validar contra caché local y encolar para sincronización
      let colaActual = colaOffline;
      let listaLocal = [];
      try {
        const savedQueue = localStorage.getItem('sitre_cola_offline');
        const parsedQueue = savedQueue ? JSON.parse(savedQueue) : [];
        if (Array.isArray(parsedQueue)) colaActual = parsedQueue;
      } catch (err) {
        console.warn('No se pudo leer la cola offline:', err);
      }
      try {
        const cached = localStorage.getItem('sitre_cache_boletos');
        const parsed = cached ? JSON.parse(cached) : [];
        if (Array.isArray(parsed)) listaLocal = parsed;
      } catch (err) {
        console.warn('No se pudo leer la caché offline de boletos:', err);
      }

      const yaEnCola = colaActual.some(item => item.codigo === cod);
      const boletoLocal = listaLocal.find(b => b.codigo === cod);
      setEscaneando(false);

      if (!boletoLocal) {
        playErrorSound();
        setResultado({
          tipo: 'NO_EXISTE',
          titulo: 'CÓDIGO QR NO VÁLIDO (OFFLINE)',
          subtitulo: 'No encontrado en caché local de COSITUC',
          sitio: 'Caché Local Garita',
          codigo: textoEscaneadoOriginal.length > 35 ? textoEscaneadoOriginal.slice(0, 32) + '...' : textoEscaneadoOriginal,
          titular: 'No Registrado',
          fecha_hora: new Date().toLocaleString(),
          mensaje: 'Sin conexión a internet. El código escaneado no figura en la base local sincronizada.'
        });
        setHistorialValidaciones(prev => [{
          hora: new Date().toLocaleTimeString(),
          codigo: textoEscaneadoOriginal.length > 20 ? textoEscaneadoOriginal.slice(0, 18) + '..' : textoEscaneadoOriginal,
          sitio: 'Offline / Externo',
          estado: 'NO_EXISTE',
          titular: 'Desconocido'
        }, ...prev]);
        return;
      }

      const estadoLocal = (boletoLocal.estado || '').trim().toLowerCase();
      if (yaEnCola || ['utilizado', 'usado', 'canjeado'].includes(estadoLocal)) {
        playErrorSound();
        setResultado({
          tipo: 'DUPLICADO',
          titulo: 'ACCESO RECHAZADO — YA UTILIZADO',
          subtitulo: 'Validado en Modo Offline',
          sitio: boletoLocal.sitio || 'Sacsayhuamán',
          codigo: boletoLocal.codigo,
          titular: boletoLocal.titular || 'Turista',
          fecha_hora: new Date().toLocaleString(),
          mensaje: 'Este boleto ya fue marcado como utilizado previamente (registro local/cola offline).'
        });
        setHistorialValidaciones(prev => [{
          hora: new Date().toLocaleTimeString(),
          codigo: boletoLocal.codigo,
          sitio: boletoLocal.sitio || 'Offline',
          estado: 'DUPLICADO',
          titular: boletoLocal.titular || 'Turista'
        }, ...prev]);
        return;
      }

      const nuevaCola = [...colaActual, { codigo: cod, fecha: new Date().toISOString() }];
      try {
        localStorage.setItem('sitre_cola_offline', JSON.stringify(nuevaCola));
      } catch (err) {
        console.error('No se pudo guardar la validación offline:', err);
        setErrorInput('No se pudo guardar la validación localmente. No se autorizó el ingreso.');
        return;
      }
      setColaOffline(nuevaCola);
      playSuccessSound();
      setResultado({
        tipo: 'PERMITIDO',
        titulo: 'ACCESO AUTORIZADO (MODO OFFLINE)',
        subtitulo: 'Guardado en cola local para sincronización automática',
        sitio: boletoLocal.sitio || 'Sacsayhuamán',
        codigo: boletoLocal.codigo,
        titular: boletoLocal.titular || 'Turista Registrado',
        fecha_hora: new Date().toLocaleString(),
        mensaje: 'Ingreso permitido sin conexión. Se sincronizará automáticamente con el servidor al recuperar la red.'
      });
      setHistorialValidaciones(prev => [{
        hora: new Date().toLocaleTimeString(),
        codigo: boletoLocal.codigo,
        sitio: 'Offline (Pendiente)',
        estado: 'PERMITIDO',
        titular: boletoLocal.titular || 'Turista'
      }, ...prev]);
      return;
    }

    try {
      const res = await onValidarBoleto(cod);
      setEscaneando(false);

      if (res.estado_validacion === 'ERROR_GUARDADO_OFFLINE') {
        playErrorSound();
        setErrorInput('No se pudo guardar la validación localmente. No se autorizó el ingreso.');
        return;
      }

      if (res.offline) {
        try {
          const savedCola = localStorage.getItem('sitre_cola_offline');
          const parsed = savedCola ? JSON.parse(savedCola) : [];
          if (Array.isArray(parsed)) setColaOffline(parsed);
        } catch (err) {
          console.warn('No se pudo actualizar el estado de la cola offline:', err);
        }
      }

      if (res.valido) {
        // CASO 1: BOLETO VÁLIDO (PRIMER INGRESO AUTORIZADO)
        playSuccessSound();
        setResultado({
          tipo: 'PERMITIDO',
          titulo: res.offline ? 'ACCESO AUTORIZADO (MODO OFFLINE)' : 'ACCESO AUTORIZADO',
          subtitulo: res.offline ? 'Guardado en cola local para sincronizar' : 'Boleto Vigente y Válido',
          sitio: res.sitio || 'Sacsayhuamán',
          codigo: res.codigo,
          titular: res.titular || 'Turista Registrado',
          documento: res.documento || 'No especificado',
          tipo_visitante: res.tipo_visitante || 'Adulto General',
          cantidad: res.cantidad || 1,
          fecha_hora: res.fecha_hora || new Date().toLocaleString(),
          mensaje: 'Ingreso confirmado. El boleto ha sido marcado como utilizado en el sistema.'
        });

        // Registro de sesión
        setHistorialValidaciones(prev => [{
          hora: new Date().toLocaleTimeString(),
          codigo: res.codigo,
          sitio: res.sitio || 'Garita Central',
          estado: 'PERMITIDO',
          titular: res.titular || 'Turista'
        }, ...prev]);

      } else if (res.estado_validacion === 'ACCESO_DENEGADO_DUPLICADO') {
        // CASO 2: BOLETO YA UTILIZADO (INTENTO DE REINGRESO O FRAUDE)
        playErrorSound();
        setResultado({
          tipo: 'DUPLICADO',
          titulo: 'ACCESO RECHAZADO — YA UTILIZADO',
          subtitulo: 'Intento de Reingreso o Duplicación de Boleto',
          sitio: res.sitio || 'Sacsayhuamán',
          codigo: res.codigo,
          titular: res.titular || 'Desconocido',
          documento: res.documento || '',
          fecha_hora: res.fecha_hora || new Date().toLocaleString(),
          mensaje: 'Este boleto ya registró su ingreso previamente en garita de control. Por normativa del parque arqueológico no se permite el reingreso.'
        });

        // Registro de sesión
        setHistorialValidaciones(prev => [{
          hora: new Date().toLocaleTimeString(),
          codigo: res.codigo,
          sitio: res.sitio || 'Garita Central',
          estado: 'DUPLICADO',
          titular: res.titular || 'Desconocido'
        }, ...prev]);

      } else {
        // CASO 3: QR RANDOM / NO VÁLIDO / DESCONOCIDO
        playErrorSound();
        setResultado({
          tipo: 'NO_EXISTE',
          titulo: 'CÓDIGO QR NO VÁLIDO',
          subtitulo: 'Código Desconocido / No es un Boleto Oficial',
          sitio: 'Padrón Oficial COSITUC',
          codigo: textoEscaneadoOriginal.length > 35 ? textoEscaneadoOriginal.slice(0, 32) + '...' : textoEscaneadoOriginal,
          codigoCompleto: textoEscaneadoOriginal,
          titular: 'No Registrado',
          fecha_hora: new Date().toLocaleString(),
          mensaje: 'El código QR escaneado no corresponde a ningún Boleto Turístico emitido por el sistema COSITUC. Acceso totalmente denegado.'
        });

        // Registro de sesión
        setHistorialValidaciones(prev => [{
          hora: new Date().toLocaleTimeString(),
          codigo: textoEscaneadoOriginal.length > 20 ? textoEscaneadoOriginal.slice(0, 18) + '..' : textoEscaneadoOriginal,
          sitio: 'Código Externo',
          estado: 'NO_EXISTE',
          titular: 'Desconocido'
        }, ...prev]);
      }

    } catch (err) {
      console.error('Error al validar:', err);
      setEscaneando(false);
      playErrorSound();
      setResultado({
        tipo: 'NO_EXISTE',
        titulo: 'CÓDIGO QR NO VÁLIDO',
        subtitulo: 'Código no reconocido en el sistema',
        sitio: 'Padrón COSITUC',
        codigo: textoEscaneadoOriginal.length > 35 ? textoEscaneadoOriginal.slice(0, 32) + '...' : textoEscaneadoOriginal,
        titular: 'Desconocido',
        fecha_hora: new Date().toLocaleString(),
        mensaje: 'El código QR escaneado no coincide con ningún registro activo o histórico de boletos turísticos.'
      });
    }
  };

  const handleEscanearSiguiente = () => {
    setFotoCapturada(null);
    setResultado(null);
    setCodigoInput('');
    iniciarCamara();
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 65px)',
      background: '#0f172a',
      padding: '16px 12px 32px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start'
    }}>
      {/* CANVAS OCULTO PARA PROCESAMIENTO DE IMAGEN */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* TERMINAL DE CONTROL OPERATIVO */}
      <div style={{
        width: '100%',
        maxWidth: 540,
        background: '#ffffff',
        borderRadius: 22,
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
        overflow: 'hidden',
        border: '1px solid #334155'
      }}>
        {/* ENCABEZADO DE LA GARITA */}
        <div style={{
          background: 'linear-gradient(135deg, #0b1120 0%, #1e293b 100%)',
          color: '#ffffff',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #334155'
        }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 900, letterSpacing: '0.04em', color: '#f8fafc', textTransform: 'uppercase' }}>
              Garita de Control — Sacsayhuamán
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
              Puesto de Acceso N° 01 • Modo Operador
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: isOnline ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.18)',
            border: isOnline ? '1px solid #10b981' : '1px solid #f59e0b',
            borderRadius: 20,
            padding: '4px 10px',
            fontSize: 10,
            color: isOnline ? '#34d399' : '#fbbf24',
            fontWeight: 800
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: isOnline ? '#10b981' : '#f59e0b', animation: 'pulse 1.5s infinite' }} />
            <span>{isOnline ? 'EN LÍNEA' : 'MODO OFFLINE'}</span>
          </div>
        </div>

        {/* AVISO DE SINCRONIZACIÓN O COLA OFFLINE */}
        {(colaOffline.length > 0 || syncNotice) && (
          <div style={{
            background: syncNotice ? '#ecfdf5' : '#fffbeb',
            borderBottom: syncNotice ? '1px solid #a7f3d0' : '1px solid #fde68a',
            color: syncNotice ? '#047857' : '#b45309',
            padding: '8px 16px',
            fontSize: 11,
            fontWeight: 700,
            textAlign: 'center'
          }}>
            {syncNotice || `Cola Offline activa: ${colaOffline.length} validación(es) pendiente(s) de sincronizar al recuperar red.`}
          </div>
        )}

        {/* CUERPO DEL TERMINAL */}
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          
          {/* VISOR DE CÁMARA QR (CON SOPORTE DE CONGELADO / FOTO TIPO WHATSAPP) */}
          <div style={{
            position: 'relative',
            width: '100%',
            height: 340,
            background: '#020617',
            borderRadius: 18,
            overflow: 'hidden',
            border: fotoCapturada 
              ? (resultado?.tipo === 'PERMITIDO' ? '3px solid #10b981' : '3px solid #ef4444')
              : (camaraActiva ? '2px solid #3b82f6' : '2px solid #1e293b'),
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.6)'
          }}>
            {/* ELEMENTO VIDEO NATIVO DE CÁMARA EN VIVO */}
            <video 
              ref={videoRef}
              muted
              playsInline
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
                position: 'absolute', 
                top: 0, 
                left: 0,
                zIndex: 1,
                display: (camaraActiva && !fotoCapturada) ? 'block' : 'none'
              }} 
            />

            {/* FOTO CONGELADA TRAS DETECTAR QR (EFECTO WHATSAPP) */}
            {fotoCapturada && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 5,
                background: '#000000'
              }}>
                <img 
                  src={fotoCapturada} 
                  alt="Captura de QR escaneado" 
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: resultado?.tipo === 'PERMITIDO' ? 'contrast(1.05)' : 'grayscale(0.3) contrast(1.1)'
                  }} 
                />

                {/* Sello o Veredicto sobre la Foto Congelada */}
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  background: resultado?.tipo === 'PERMITIDO' ? 'rgba(4, 120, 87, 0.92)' : 'rgba(185, 28, 28, 0.92)',
                  backdropFilter: 'blur(6px)',
                  color: '#ffffff',
                  padding: '12px 20px',
                  borderRadius: 14,
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  textAlign: 'center',
                  minWidth: 220
                }}>
                  <div style={{ fontSize: 26, marginBottom: 4 }}>
                    {resultado?.tipo === 'PERMITIDO' ? '✅' : (resultado?.tipo === 'DUPLICADO' ? '⚠️' : '❌')}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: '0.04em' }}>
                    {resultado?.tipo === 'PERMITIDO' 
                      ? 'ACCESO AUTORIZADO' 
                      : (resultado?.tipo === 'DUPLICADO' ? 'YA UTILIZADO' : 'QR INVÁLIDO')}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.9, marginTop: 2 }}>
                    {resultado?.tipo === 'PERMITIDO' ? 'Ingreso Registrado' : 'Acceso Denegado'}
                  </div>
                </div>
              </div>
            )}

            {/* OVERLAY DE ESCANEO ACTIVO (LÁSER Y GUÍAS) */}
            {camaraActiva && !fotoCapturada && (
              <>
                <div className="scanner-laser-animated" />
                
                {/* Cuadro guía de escaneo con esquinas */}
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 240,
                  height: 240,
                  pointerEvents: 'none',
                  zIndex: 10,
                  border: '1px solid rgba(255, 255, 255, 0.25)'
                }}>
                  {/* Esquinas guía */}
                  <div style={{ position: 'absolute', top: -2, left: -2, width: 24, height: 24, borderTop: '4px solid #38bdf8', borderLeft: '4px solid #38bdf8' }} />
                  <div style={{ position: 'absolute', top: -2, right: -2, width: 24, height: 24, borderTop: '4px solid #38bdf8', borderRight: '4px solid #38bdf8' }} />
                  <div style={{ position: 'absolute', bottom: -2, left: -2, width: 24, height: 24, borderBottom: '4px solid #38bdf8', borderLeft: '4px solid #38bdf8' }} />
                  <div style={{ position: 'absolute', bottom: -2, right: -2, width: 24, height: 24, borderBottom: '4px solid #38bdf8', borderRight: '4px solid #38bdf8' }} />
                </div>

                {/* Badge flotante de estado superior */}
                <div style={{
                  position: 'absolute',
                  top: 12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(15, 23, 42, 0.88)',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid #38bdf8',
                  borderRadius: 20,
                  padding: '4px 14px',
                  color: '#38bdf8',
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: '0.05em',
                  zIndex: 20,
                  whiteSpace: 'nowrap'
                }}>
                  ● APUNTE LA CÁMARA A CUALQUIER CÓDIGO QR
                </div>
              </>
            )}

            {/* PANTALLA DE REPOSO (STANDBY CUANDO LA CÁMARA NO ESTÁ ENCENDIDA Y NO HAY FOTO) */}
            {!camaraActiva && !fotoCapturada && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                background: 'radial-gradient(circle at center, #1e293b 0%, #020617 100%)',
                color: '#ffffff',
                zIndex: 2
              }}>
                <div style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'rgba(37, 99, 235, 0.15)',
                  border: '2px solid #2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#60a5fa',
                  marginBottom: 14
                }}>
                  <Camera size={34} />
                </div>

                <div style={{ fontSize: 16, fontWeight: 900, color: '#f8fafc', textAlign: 'center' }}>
                  Lector de Garita Listo
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', marginTop: 4, maxWidth: 280 }}>
                  Escanea boletos de clientes, boletos usados o cualquier código QR externo
                </div>

                <button
                  type="button"
                  disabled={iniciandoCamara}
                  onClick={iniciarCamara}
                  style={{
                    marginTop: 18,
                    background: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 10,
                    padding: '12px 24px',
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: iniciandoCamara ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)'
                  }}
                >
                  {iniciandoCamara ? (
                    <>
                      <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                      <span>Iniciando sensor...</span>
                    </>
                  ) : (
                    <>
                      <Camera size={16} />
                      <span>Activar Cámara de Control</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* BOTÓN DESACTIVAR CÁMARA (CUANDO ESTÁ ENCENDIDA Y NO HAY FOTO) */}
          {camaraActiva && !fotoCapturada && (
            <button
              type="button"
              onClick={detenerCamara}
              style={{
                width: '100%',
                background: '#ef4444',
                color: '#ffffff',
                border: 'none',
                borderRadius: 10,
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
              <CameraOff size={16} />
              <span>Desactivar Cámara</span>
            </button>
          )}

          {/* ESTADO DE VALIDACIÓN (SPINNER) */}
          {escaneando && (
            <div style={{
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 12,
              padding: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              color: '#2563eb',
              fontWeight: 700,
              fontSize: 13
            }}>
              <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              <span>{faseEscaneo}</span>
            </div>
          )}

          {/* TARJETA DETALLADA DE RESULTADO DE ACCESO */}
          {resultado && (
            <div style={{
              background: resultado.tipo === 'PERMITIDO' ? '#ecfdf5' : '#fef2f2',
              border: resultado.tipo === 'PERMITIDO' ? '3px solid #10b981' : '3px solid #ef4444',
              borderRadius: 16,
              padding: '16px 18px',
              animation: 'fadeIn 0.2s ease-out'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 50,
                  height: 50,
                  borderRadius: '50%',
                  background: resultado.tipo === 'PERMITIDO' ? '#10b981' : '#ef4444',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {resultado.tipo === 'PERMITIDO' ? (
                    <Check size={30} strokeWidth={3} />
                  ) : (
                    <Ban size={28} strokeWidth={2.5} />
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: resultado.tipo === 'PERMITIDO' ? '#047857' : '#991b1b',
                    lineHeight: 1.2
                  }}>
                    {resultado.titulo}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginTop: 2 }}>
                    {resultado.subtitulo}
                  </div>
                </div>
              </div>

              {/* Mensaje descriptivo */}
              <div style={{
                marginTop: 12,
                fontSize: 12,
                color: resultado.tipo === 'PERMITIDO' ? '#065f46' : '#7f1d1d',
                fontWeight: 600,
                background: 'rgba(255,255,255,0.85)',
                padding: '9px 12px',
                borderRadius: 8,
                lineHeight: 1.5
              }}>
                {resultado.mensaje}
              </div>

              {/* Datos del Escaneo */}
              <div style={{
                marginTop: 10,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                gap: 8,
                fontSize: 11,
                borderTop: '1px solid rgba(0,0,0,0.06)',
                paddingTop: 8
              }}>
                <div>
                  <span style={{ color: '#64748b' }}>Titular: </span>
                  <strong style={{ color: '#0f172a' }}>{resultado.titular}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Código QR: </span>
                  <strong style={{ fontFamily: 'monospace', color: '#0f172a' }}>{resultado.codigo}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Hora Escaneo: </span>
                  <strong style={{ color: '#0f172a' }}>{resultado.fecha_hora}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Ubicación: </span>
                  <strong style={{ color: '#0f172a' }}>{resultado.sitio}</strong>
                </div>
              </div>

              {/* BOTÓN PARA ESCANEAR EL SIGUIENTE BOLETO */}
              <button
                type="button"
                onClick={handleEscanearSiguiente}
                style={{
                  marginTop: 14,
                  width: '100%',
                  background: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '12px',
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8
                }}
              >
                <RefreshCw size={15} />
                <span>Escanear Siguiente Boleto</span>
              </button>
            </div>
          )}

          {/* INGRESO MANUAL DE RESPALDO (POR TECLADO) */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: '12px'
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 6 }}>
              Ingreso Manual de Código (Alternativa por teclado)
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                value={codigoInput}
                onChange={(e) => {
                  setCodigoInput(e.target.value);
                  if (errorInput) setErrorInput('');
                }}
                placeholder="Ejemplo: BT-SAC-2489102-ACT1"
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: 12,
                  fontFamily: 'monospace'
                }}
              />
              <button
                type="button"
                disabled={escaneando}
                onClick={() => ejecutarValidacion(codigoInput)}
                style={{
                  background: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  padding: '9px 16px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                Validar
              </button>
            </div>
            {errorInput && (
              <div style={{ marginTop: 6, fontSize: 11, color: '#dc2626', fontWeight: 600 }}>
                ⚠ {errorInput}
              </div>
            )}
          </div>

          {/* HISTORIAL RECIENTE DE LA SESIÓN EN GARITA */}
          {historialValidaciones.length > 0 && (
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', marginBottom: 6, textTransform: 'uppercase' }}>
                Historial de la Sesión de Control
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 120, overflowY: 'auto' }}>
                {historialValidaciones.map((h, i) => (
                  <div key={i} style={{
                    padding: '7px 10px',
                    borderRadius: 8,
                    background: h.estado === 'PERMITIDO' ? '#ecfdf5' : '#fef2f2',
                    fontSize: 11,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{h.codigo}</span>
                    <span style={{
                      fontWeight: 800,
                      color: h.estado === 'PERMITIDO' ? '#047857' : '#b91c1c'
                    }}>
                      {h.estado === 'PERMITIDO' ? 'PERMITIDO' : (h.estado === 'DUPLICADO' ? 'DUPLICADO' : 'INVÁLIDO')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
