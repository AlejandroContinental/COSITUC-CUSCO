// Datos iniciales de demostración para SITRE-COSITUC

export const SITIOS_CATALOGO = [
  {
    id: "sacsayhuaman",
    nombre: "Sacsayhuamán",
    descripcion: "Impresionante fortaleza inca con vista panorámica y ciclópeas murallas líticas.",
    horario: "07:00 - 17:30",
    icono: "fortaleza",
    precios: { Nacional: 40.00, Extranjero: 70.00, Estudiante: 20.00 },
    aforo: 3500,
    tags: ["Circuito 1", "Arqueología", "Cusco"]
  },
  {
    id: "ollantaytambo",
    nombre: "Ollantaytambo",
    descripcion: "Centro arqueológico y pueblo inca vivo con andenerías monumentales en el Valle Sagrado.",
    horario: "07:00 - 17:00",
    icono: "andenes",
    precios: { Nacional: 10.00, Extranjero: 70.00, Estudiante: 5.00 },
    aforo: 3000,
    tags: ["Valle Sagrado", "Templo del Sol"]
  },
  {
    id: "moray",
    nombre: "Moray",
    descripcion: "Laboratorio agrícola inca con terrazas circulares concéntricas y microclimas.",
    horario: "08:00 - 17:00",
    icono: "circulos",
    precios: { Nacional: 10.00, Extranjero: 50.00, Estudiante: 5.00 },
    aforo: 800,
    tags: ["Agronomía Inca", "Maras"]
  },
  {
    id: "pisac",
    nombre: "Pisac",
    descripcion: "Ciudadela inca en la cima de la montaña y pintoresco mercado artesanal tradicional.",
    horario: "07:30 - 17:00",
    icono: "montana",
    precios: { Nacional: 10.00, Extranjero: 60.00, Estudiante: 5.00 },
    aforo: 2500,
    tags: ["Intihuatana", "Valle Sagrado"]
  }
];

export const BOLETOS_INICIALES = [
  {
    codigo: "BT-SAC-2489102-ACT1",
    sitio: "Sacsayhuamán",
    tipo_visitante: "Adulto General",
    cantidad: 1,
    titular: "Alejandro Zavala",
    documento: "73819204",
    nacionalidad: "Peruana",
    fecha_visita: "2026-11-29",
    vigencia_desde: "2026-11-29",
    vigencia_hasta: "2026-11-29",
    monto_total: 70.00,
    estado: "Activo",
    fecha_emision: "2026-11-29 09:30:00",
    qr_payload: "COSITUC|BT-SAC-2489102-ACT1|Sacsayhuamán|Alejandro Zavala|1|ACTIVO",
    historial_validaciones: []
  },
  {
    codigo: "BT-OLL-2489102-PAS1",
    sitio: "Ollantaytambo",
    tipo_visitante: "Adulto General",
    cantidad: 1,
    titular: "Alejandro Zavala",
    documento: "73819204",
    nacionalidad: "Peruana",
    fecha_visita: "2026-11-26",
    vigencia_desde: "2026-11-26",
    vigencia_hasta: "2026-11-26",
    monto_total: 70.00,
    estado: "Utilizado",
    fecha_emision: "2026-11-26 10:15:00",
    qr_payload: "COSITUC|BT-OLL-2489102-PAS1|Ollantaytambo|Alejandro Zavala|1|UTILIZADO",
    historial_validaciones: [
      {
        fecha_hora: "2026-11-26 11:45:00",
        garita: "Garita Ollantaytambo Sur",
        operador: "Carlos Ramírez",
        resultado: "ACCESO_PERMITIDO"
      }
    ]
  },
  {
    codigo: "BT-PIS-2489102-PAS2",
    sitio: "Písac",
    tipo_visitante: "Adulto General",
    cantidad: 2,
    titular: "Alejandro Zavala",
    documento: "73819204",
    nacionalidad: "Peruana",
    fecha_visita: "2026-11-22",
    vigencia_desde: "2026-11-22",
    vigencia_hasta: "2026-11-22",
    monto_total: 140.00,
    estado: "Utilizado",
    fecha_emision: "2026-11-22 08:30:00",
    qr_payload: "COSITUC|BT-PIS-2489102-PAS2|Písac|Alejandro Zavala|2|UTILIZADO",
    historial_validaciones: [
      {
        fecha_hora: "2026-11-22 09:10:00",
        garita: "Garita Písac Principal",
        operador: "Lucía Fernández",
        resultado: "ACCESO_PERMITIDO"
      }
    ]
  }
];

export const TRANSACCIONES_INICIALES = [
  { id: "TRX-0001258", fecha_hora: "26/05/2026 10:45:23", sitio: "Machu Picchu", boletos: 2, monto: 240.00, metodo_pago: "Tarjeta - Culqi", estado: "Aprobado" },
  { id: "TRX-0001257", fecha_hora: "26/05/2026 10:30:11", sitio: "Sacsayhuamán", boletos: 1, monto: 70.00, metodo_pago: "Yape", estado: "Aprobado" },
  { id: "TRX-0001256", fecha_hora: "26/05/2026 10:18:05", sitio: "Ollantaytambo", boletos: 2, monto: 160.00, metodo_pago: "Efectivo", estado: "Aprobado" },
  { id: "TRX-0001255", fecha_hora: "26/05/2026 09:58:47", sitio: "Machu Picchu", boletos: 4, monto: 480.00, metodo_pago: "Tarjeta - Culqi", estado: "Aprobado" },
  { id: "TRX-0001254", fecha_hora: "26/05/2026 09:41:22", sitio: "Pisac", boletos: 1, monto: 60.00, metodo_pago: "Yape", estado: "Pendiente" }
];

export const USUARIOS_INICIALES = [
  { id: 1, nombre: "Juan Pérez", email: "juan.perez@turismoandino.pe", rol: "Administrador", garita: "Garita Principal", estado: "Activo", mfa_requerido: true },
  { id: 2, nombre: "María López", email: "maria.lopez@turismoandino.pe", rol: "Supervisor", garita: "Garita Sur", estado: "Activo", mfa_requerido: true },
  { id: 3, nombre: "Carlos Ramírez", email: "carlos.ramirez@turismoandino.pe", rol: "Operador", garita: "Garita Norte", estado: "Activo", mfa_requerido: false },
  { id: 4, nombre: "Lucía Fernández", email: "lucia.fernandez@turismoandino.pe", rol: "Operador", garita: "Centro de Información", estado: "Activo", mfa_requerido: false },
  { id: 5, nombre: "Diego Torres", email: "diego.torres@turismoandino.pe", rol: "Supervisor", garita: "Garita Principal", estado: "Inactivo", mfa_requerido: true },
  { id: 6, nombre: "Ana Gómez", email: "ana.gomez@turismoandino.pe", rol: "Consultor", garita: "--", estado: "Inactivo", mfa_requerido: false }
];

export const AUDITORIA_INICIAL = [
  { fecha_hora: "24/05/2026 10:15:32", accion: "Creación de usuario", detalle: 'Usuario "Laura Sánchez" fue creado con rol Operador en Garita Sur.', responsable: "Admin Gerencial" },
  { fecha_hora: "24/05/2026 09:47:18", accion: "Actualización de usuario", detalle: 'Usuario "Carlos Ramírez" actualizó su garita a Garita Norte.', responsable: "María López" },
  { fecha_hora: "24/05/2026 09:15:09", accion: "Suspensión de usuario", detalle: 'Usuario "Diego Torres" fue suspendido.', responsable: "Admin Gerencial" },
  { fecha_hora: "23/05/2026 16:22:41", accion: "Cambio de rol", detalle: 'Usuario "Lucía Fernández" cambió su rol de Consultor a Operador.', responsable: "Admin Gerencial" },
  { fecha_hora: "23/05/2026 11:03:55", accion: "Eliminación de usuario", detalle: 'Usuario "Pedro Valdez" fue dado de baja del sistema.', responsable: "Admin Gerencial" }
];

export const TARIFAS_VIGENTES = [
  { id: 1, sitio: "Machu Picchu", tipo_visitante: "Nacional", precio: 64.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 2, sitio: "Machu Picchu", tipo_visitante: "Extranjero", precio: 152.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 3, sitio: "Machu Picchu", tipo_visitante: "Estudiante", precio: 32.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 4, sitio: "Ollantaytambo", tipo_visitante: "Nacional", precio: 10.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 5, sitio: "Ollantaytambo", tipo_visitante: "Extranjero", precio: 70.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 6, sitio: "Ollantaytambo", tipo_visitante: "Estudiante", precio: 5.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 7, sitio: "Pisac", tipo_visitante: "Nacional", precio: 10.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 8, sitio: "Pisac", tipo_visitante: "Extranjero", precio: 60.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 9, sitio: "Pisac", tipo_visitante: "Estudiante", precio: 5.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 10, sitio: "Moray", tipo_visitante: "Nacional", precio: 10.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 11, sitio: "Moray", tipo_visitante: "Extranjero", precio: 50.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" },
  { id: 12, sitio: "Moray", tipo_visitante: "Estudiante", precio: 5.00, vigencia_desde: "01/01/2026", vigencia_hasta: "31/12/2026" }
];

export const AFOROS_SITIOS = [
  { sitio: "Machu Picchu", aforo: 4500, icono: "temple" },
  { sitio: "Ollantaytambo", aforo: 3000, icono: "temple" },
  { sitio: "Pisac", aforo: 2500, icono: "temple" },
  { sitio: "Chinchero", aforo: 1200, icono: "temple" },
  { sitio: "Moray", aforo: 800, icono: "temple" },
  { sitio: "Salineras", aforo: 1000, icono: "temple" }
];
