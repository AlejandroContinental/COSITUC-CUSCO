# SITRE-COSITUC — Frontend Web Application

Aplicación web desarrollada con **React 19** y **Vite** para el sistema **SITRE-COSITUC** (Sistema Integral de Transformación Digital y Gestión de Recaudación E-commerce del Comité de Servicios Integrados Turístico Culturales del Cusco).

---

## 1. Cobertura de las 7 Pantallas y Wireframes

La aplicación implementa fielmente los wireframes ubicados en `requerimiento/imagenes/`:

1. **Pantalla 1: Login Multi-Rol (`wf_login.png`)**
   - Branding con paisaje estilizado de Machu Picchu y eslogan *"Conectamos cultura, turismo y tecnología"*.
   - Pestañas `Cliente` y `Personal COSITUC`.
   - Autenticación multifactor (MFA) de 6 dígitos para administradores.
   - Opción *"Continuar como invitado / comprar sin cuenta"*.
   - Botonera rápida de demostración (1 clic) para evaluadores.

2. **Pantalla 2: Portal Web E-Commerce (`wf_portal.png`)**
   - Hero banner institucional de compra.
   - Catálogo interactivo con ilustraciones SVG de Sacsayhuamán, Ollantaytambo, Moray y Pisac.
   - Formulario de datos del visitante (DNI/Pasaporte, Nacionalidad, Tipo de visitante, Contador `+/-`, Fecha).
   - Resumen lateral de compra con desglose, total en Soles (`S/.`) y botón *"Pagar y generar QR"*.

3. **Pantalla 3: Mis Boletos (`wf_misboletos.png`)**
   - Diseño estilo tarjeta/móvil con navegación inferior (`Inicio`, `Boletos`, `Perfil`).
   - Listado de boletos con badges de estado: `Activo` (verde), `Usado` (gris), `Expirado` (rojo).
   - Detalle del boleto con **código QR generado dinámicamente** (`qrcode`), código alfanumérico copiable al portapapeles y botón para probarlo directamente en la Garita.

4. **Pantalla 4: Tablet de Garita / Validación (`wf_tablet.png`)**
   - Marco de tablet vertical realista con muesca de cámara e indicador de conectividad `Online`.
   - Visor de escaneo con retícula y animación de barrido láser.
   - Copia paginada de todos los boletos desde Supabase cada 2.5 segundos para validación offline, con cola local que se conserva hasta confirmar la sincronización al recuperar conexión.
   - Botones de simulación para pruebas académicas: *Boleto Activo*, *Boleto Duplicado (Fraude)* y *Boleto Falso*.
   - Tarjeta de resultado inmediato: `ACCESO PERMITIDO` (verde) y `ACCESO DENEGADO / DUPLICADO` (rojo).
   - Historial de validaciones, estado de sincronización local y batería.

5. **Pantalla 5: Dashboard Gerencial (`wf_dashboard.png`)**
   - Alerta dismissible del sistema por validaciones sospechosas en Machu Picchu.
   - Tarjetas KPI: Recaudación del día (+12.5%), Boletos vendidos (+8.7%) y Fraude detectado.
   - Gráficos interactivos SVG: Barras de recaudación diaria (7 días) y línea de tendencia de boletos.
   - Tabla de transacciones recientes con botones para exportar en PDF y Excel.

6. **Pantalla 6: Gestión de Usuarios (`wf_usuarios.png`)**
   - Menú lateral de gestión de acceso y seguridad.
   - Filtros dinámicos por término de búsqueda, Rol, Garita/Área y Estado.
   - Tabla de usuarios con acciones de edición, suspensión y eliminación.
   - Bitácora de auditoría reciente.
   - Drawer lateral (*Slide-in*) para crear/editar usuarios con switch toggle de requerimiento MFA.

7. **Pantalla 7: Sitios y Tarifas (`wf_tarifas.png`)**
   - Pestañas: *Sitios arqueológicos*, *Garitas de control*, *Tarifas vigentes*.
   - Tabla de tarifas vigentes por sitio (Machu Picchu, Ollantaytambo, Pisac, Moray, etc.) y categoría (Nacional, Extranjero, Estudiante) con modal de edición.
   - Sección de aforo máximo configurado por sitio (Machu Picchu 4,500, Ollantaytambo 3,000, etc.).
   - Configuración visual de horarios, servicios/circuitos y descuentos; se conserva en `localStorage` del navegador y no se envía a la base de datos.

8. **Barra Global de Demostración (Header Switcher):**
   - Permite al docente o evaluador saltar instantáneamente a cualquiera de las 7 pantallas con un solo clic.

---

## 2. Cómo Ejecutar el Frontend Localmente

```bash
# Ingresar a la carpeta frontend/
cd frontend

# Iniciar servidor de desarrollo con Vite:
npm run dev
```

La aplicación estará accesible en: `http://localhost:5173/`

Para compilar el bundle de producción:
```bash
npm run build
```
