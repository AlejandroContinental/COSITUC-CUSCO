import React, { useState } from 'react';
import { CositucLogo } from './CositucLogo';
import { 
  DollarSign, 
  Ticket, 
  ShieldAlert, 
  TrendingUp, 
  AlertTriangle, 
  X, 
  FileText, 
  FileSpreadsheet, 
  ChevronDown, 
  User, 
  ArrowUpRight,
  Download
} from 'lucide-react';

export function Screen5Dashboard({ onNavigate, stats, transacciones }) {
  const [alertaVisible, setAlertaVisible] = useState(true);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [exportNotice, setExportNotice] = useState('');
  const [modalTransacciones, setModalTransacciones] = useState(false);
  const [filtroTrx, setFiltroTrx] = useState('');

  const historico = stats.historico_7_dias || [
    { fecha: '20 May', recaudacion: 20500, boletos: 600 },
    { fecha: '21 May', recaudacion: 13400, boletos: 520 },
    { fecha: '22 May', recaudacion: 18900, boletos: 750 },
    { fecha: '23 May', recaudacion: 14200, boletos: 740 },
    { fecha: '24 May', recaudacion: 26800, boletos: 1200 },
    { fecha: '25 May', recaudacion: 17800, boletos: 900 },
    { fecha: '26 May', recaudacion: 24860, boletos: 1248 }
  ];

  const handleExport = (tipo) => {
    if (tipo === 'Excel') {
      const headers = ['ID Transaccion', 'Fecha y Hora', 'Sitio Arqueologico', 'Boletos', 'Monto (S/)', 'Metodo de Pago', 'Estado'];
      const rows = transacciones.map(t => [
        t.id,
        t.fecha_hora,
        t.sitio,
        t.boletos,
        typeof t.monto === 'number' ? t.monto.toFixed(2) : t.monto,
        t.metodo_pago,
        t.estado
      ]);
      const csvContent = '\uFEFF' + [headers, ...rows]
        .map(row => row.map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `reporte-cosituc-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportNotice('Archivo Excel (.csv) descargado correctamente.');
      setTimeout(() => setExportNotice(''), 3500);
      return;
    }

    if (tipo === 'PDF') {
      const printWin = window.open('', '_blank', 'width=900,height=650');
      if (printWin) {
        const filasHtml = transacciones.map(t => `
          <tr>
            <td>${t.id}</td>
            <td>${t.fecha_hora}</td>
            <td>${t.sitio}</td>
            <td style="text-align:center">${t.boletos}</td>
            <td style="text-align:right">S/ ${typeof t.monto === 'number' ? t.monto.toFixed(2) : t.monto}</td>
            <td>${t.metodo_pago}</td>
            <td>${t.estado}</td>
          </tr>
        `).join('');

        printWin.document.write(`
          <html>
            <head>
              <title>Reporte Oficial COSITUC</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 28px; color: #0f172a; }
                h1 { margin: 0; font-size: 20px; }
                .sub { color: #64748b; font-size: 12px; margin-bottom: 18px; }
                .kpis { display: flex; gap: 16px; margin-bottom: 20px; }
                .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; flex: 1; }
                .kpi strong { font-size: 18px; display: block; margin-top: 4px; }
                table { width: 100%; border-collapse: collapse; font-size: 12px; }
                th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
                th { background: #f1f5f9; }
              </style>
            </head>
            <body>
              <h1>SITRE-COSITUC — Reporte Ejecutivo de Recaudación y Aforos</h1>
              <div class="sub">Emitido el ${new Date().toLocaleString()}</div>
              <div class="kpis">
                <div class="kpi"><span>Recaudación Hoy</span><strong>S/ ${(stats.recaudacion_hoy || 24860).toLocaleString()}</strong></div>
                <div class="kpi"><span>Boletos Emitidos</span><strong>${stats.boletos_vendidos_hoy || 1248}</strong></div>
                <div class="kpi"><span>Aforo Actual Total</span><strong>${stats.aforo_actual_total || 68}</strong></div>
                <div class="kpi"><span>Fraudes Bloqueados</span><strong>${stats.fraudes_detectados || 0}</strong></div>
              </div>
              <table>
                <thead>
                  <tr><th>ID</th><th>Fecha y Hora</th><th>Sitio</th><th>Cant.</th><th>Monto</th><th>Método Pago</th><th>Estado</th></tr>
                </thead>
                <tbody>${filasHtml}</tbody>
              </table>
              <script>window.onload = function() { window.print(); }</script>
            </body>
          </html>
        `);
        printWin.document.close();
        setExportNotice('Vista de impresión / Guardar como PDF generada.');
      } else {
        window.print();
        setExportNotice('Ventana de impresión del navegador abierta.');
      }
      setTimeout(() => setExportNotice(''), 3500);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a' }}>
      {/* CONTENIDO PRINCIPAL */}
      <main style={{ maxWidth: 1240, margin: '24px auto', padding: '0 20px' }}>
        {exportNotice && (
          <div style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#047857',
            padding: '10px 16px',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            <Download size={16} />
            {exportNotice}
          </div>
        )}

        {/* BANNER DISMISSIBLE DE ALERTAS DEL SISTEMA */}
        {alertaVisible && (
          <div style={{
            background: '#fefce8',
            border: '1px solid #fef08a',
            borderRadius: 14,
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24,
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: '#fef08a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#b45309'
              }}>
                <AlertTriangle size={20} />
              </div>
              <div>
                <span style={{ fontWeight: 800, fontSize: 14, color: '#854d0e', marginRight: 8 }}>
                  Alertas del sistema:
                </span>
                <span style={{ fontSize: 14, color: '#713f12' }}>
                  {stats.alerta_sistema || 'Hay 2 validaciones sospechosas en el sitio Machu Picchu.'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                onClick={() => onNavigate(6)}
                style={{
                  background: '#ffffff',
                  border: '1px solid #fef08a',
                  color: '#854d0e',
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600
                }}
              >
                Ver detalles
              </button>
              <button
                type="button"
                onClick={() => setAlertaVisible(false)}
                style={{ background: 'none', border: 'none', color: '#a16207', padding: 4 }}
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        {/* 3 TARJETAS KPI PRINCIPALES */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 26 }}>
          {/* KPI 1: Recaudación del día */}
          <div style={{
            background: '#ffffff',
            borderRadius: 18,
            border: '1px solid #e2e8f0',
            padding: '22px 24px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 18
          }}>
            <div style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              background: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#334155'
            }}>
              <DollarSign size={28} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Recaudación del Día
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginTop: 4 }}>
                S/ {stats.recaudacion_dia?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '24,860.00'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 13, color: '#64748b' }}>
                <span>vs. ayer</span>
                <span style={{ color: '#10b981', fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>
                  ↑ {stats.recaudacion_variacion || '12.5%'}
                </span>
              </div>
            </div>
          </div>

          {/* KPI 2: Boletos Vendidos */}
          <div style={{
            background: '#ffffff',
            borderRadius: 18,
            border: '1px solid #e2e8f0',
            padding: '22px 24px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 18
          }}>
            <div style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              background: '#f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#334155'
            }}>
              <Ticket size={28} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Boletos Vendidos
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginTop: 4 }}>
                {stats.boletos_vendidos?.toLocaleString('en-US') || '1,248'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 13, color: '#64748b' }}>
                <span>vs. ayer</span>
                <span style={{ color: '#10b981', fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>
                  ↑ {stats.boletos_variacion || '8.7%'}
                </span>
              </div>
            </div>
          </div>

          {/* KPI 3: Fraude Detectado */}
          <div style={{
            background: '#ffffff',
            borderRadius: 18,
            border: '1px solid #e2e8f0',
            padding: '22px 24px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 18
          }}>
            <div style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              background: '#fef2f2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ef4444'
            }}>
              <ShieldAlert size={28} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Fraude Detectado
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#b91c1c', marginTop: 4 }}>
                {stats.fraude_detectado || 7}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 13, color: '#64748b' }}>
                <span>vs. ayer</span>
                <span style={{ color: '#ef4444', fontWeight: 700 }}>
                  ↑ {stats.fraude_variacion || '2'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2 GRÁFICOS SVG INTERACTIVOS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: 20, marginBottom: 28 }}>
          {/* Gráfico 1: Barras - Recaudación Diaria */}
          <div style={{
            background: '#ffffff',
            borderRadius: 18,
            border: '1px solid #e2e8f0',
            padding: '20px 24px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', color: '#0f172a' }}>
                Recaudación Diaria (S/)
              </div>
              <div style={{
                fontSize: 12,
                color: '#64748b',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                padding: '4px 10px',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}>
                Últimos 7 días <ChevronDown size={14} />
              </div>
            </div>

            {/* SVG BARCHART */}
            <div style={{ height: 210, position: 'relative' }}>
              <svg viewBox="0 0 500 200" width="100%" height="100%">
                {/* Líneas guía horizontales */}
                <line x1="45" y1="20" x2="490" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                <text x="35" y="24" fontSize="11" fill="#94a3b8" textAnchor="end">30k</text>

                <line x1="45" y1="75" x2="490" y2="75" stroke="#f1f5f9" strokeWidth="1" />
                <text x="35" y="79" fontSize="11" fill="#94a3b8" textAnchor="end">20k</text>

                <line x1="45" y1="130" x2="490" y2="130" stroke="#f1f5f9" strokeWidth="1" />
                <text x="35" y="134" fontSize="11" fill="#94a3b8" textAnchor="end">10k</text>

                <line x1="45" y1="170" x2="490" y2="170" stroke="#e2e8f0" strokeWidth="1.5" />
                <text x="35" y="174" fontSize="11" fill="#94a3b8" textAnchor="end">0</text>

                {/* Barras dinámicas */}
                {historico.map((d, i) => {
                  const x = 70 + (i * 60);
                  const maxVal = 30000;
                  const barHeight = (d.recaudacion / maxVal) * 150;
                  const y = 170 - barHeight;
                  const isHovered = hoveredBar === i;

                  return (
                    <g key={d.fecha} onMouseEnter={() => setHoveredBar(i)} onMouseLeave={() => setHoveredBar(null)} style={{ cursor: 'pointer' }}>
                      <rect
                        x={x}
                        y={y}
                        width="30"
                        height={barHeight}
                        rx="3"
                        fill={isHovered ? '#1e293b' : '#64748b'}
                        transition="all 0.2s"
                      />
                      <text x={x + 15} y="190" fontSize="11" fill="#64748b" textAnchor="middle">
                        {d.fecha}
                      </text>
                      {isHovered && (
                        <g>
                          <rect x={x - 25} y={y - 28} width="80" height="22" rx="4" fill="#0f172a" />
                          <text x={x + 15} y={y - 13} fontSize="11" fill="#ffffff" fontWeight="bold" textAnchor="middle">
                            S/ {d.recaudacion.toLocaleString()}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Gráfico 2: Líneas - Boletos Vendidos */}
          <div style={{
            background: '#ffffff',
            borderRadius: 18,
            border: '1px solid #e2e8f0',
            padding: '20px 24px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', color: '#0f172a' }}>
                Boletos Vendidos (Unidades)
              </div>
              <div style={{
                fontSize: 12,
                color: '#64748b',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                padding: '4px 10px',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}>
                Últimos 7 días <ChevronDown size={14} />
              </div>
            </div>

            {/* SVG LINECHART */}
            <div style={{ height: 210, position: 'relative' }}>
              <svg viewBox="0 0 500 200" width="100%" height="100%">
                <line x1="45" y1="20" x2="490" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                <text x="35" y="24" fontSize="11" fill="#94a3b8" textAnchor="end">1.5k</text>

                <line x1="45" y1="75" x2="490" y2="75" stroke="#f1f5f9" strokeWidth="1" />
                <text x="35" y="79" fontSize="11" fill="#94a3b8" textAnchor="end">1k</text>

                <line x1="45" y1="125" x2="490" y2="125" stroke="#f1f5f9" strokeWidth="1" />
                <text x="35" y="129" fontSize="11" fill="#94a3b8" textAnchor="end">500</text>

                <line x1="45" y1="170" x2="490" y2="170" stroke="#e2e8f0" strokeWidth="1.5" />
                <text x="35" y="174" fontSize="11" fill="#94a3b8" textAnchor="end">0</text>

                {/* Path de la línea continua */}
                <path
                  d="M 85 110 L 145 118 L 205 95 L 265 95 L 325 50 L 385 80 L 445 118"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="2.5"
                />

                {/* Puntos y etiquetas */}
                {historico.map((d, i) => {
                  const coords = [
                    { x: 85, y: 110 },
                    { x: 145, y: 118 },
                    { x: 205, y: 95 },
                    { x: 265, y: 95 },
                    { x: 325, y: 50 },
                    { x: 385, y: 80 },
                    { x: 445, y: 118 }
                  ];
                  const pt = coords[i] || { x: 85, y: 110 };
                  const isHovered = hoveredPoint === i;

                  return (
                    <g key={d.fecha} onMouseEnter={() => setHoveredPoint(i)} onMouseLeave={() => setHoveredPoint(null)} style={{ cursor: 'pointer' }}>
                      <circle cx={pt.x} cy={pt.y} r={isHovered ? 7 : 4.5} fill="#475569" stroke="#ffffff" strokeWidth="2" />
                      <text x={pt.x} y="190" fontSize="11" fill="#64748b" textAnchor="middle">
                        {d.fecha}
                      </text>
                      {isHovered && (
                        <g>
                          <rect x={pt.x - 30} y={pt.y - 28} width="60" height="22" rx="4" fill="#0f172a" />
                          <text x={pt.x} y={pt.y - 13} fontSize="11" fill="#ffffff" fontWeight="bold" textAnchor="middle">
                            {d.boletos} und.
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        {/* TABLA DE TRANSACCIONES RECIENTES */}
        <div style={{
          background: '#ffffff',
          borderRadius: 18,
          border: '1px solid #e2e8f0',
          padding: '22px 24px',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)',
          marginBottom: 36
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h2 style={{ fontSize: 15, fontWeight: 800, textTransform: 'uppercase', color: '#0f172a' }}>
              Transacciones Recientes
            </h2>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => handleExport('PDF')}
                style={{
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: 8,
                  padding: '7px 12px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#334155',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <FileText size={15} color="#ef4444" />
                Exportar PDF
              </button>

              <button
                type="button"
                onClick={() => handleExport('Excel')}
                style={{
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: 8,
                  padding: '7px 12px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#334155',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <FileSpreadsheet size={15} color="#10b981" />
                Exportar Excel
              </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>ID TRANSACCIÓN</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>FECHA Y HORA</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>SITIO</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>BOLETOS</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>MONTO (S/)</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>MÉTODO PAGO</th>
                  <th style={{ padding: '12px 14px', fontWeight: 700 }}>ESTADO</th>
                </tr>
              </thead>
              <tbody>
                {transacciones.map((t) => (
                  <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700, fontFamily: 'monospace', color: '#0f172a' }}>
                      {t.id}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#475569' }}>{t.fecha_hora}</td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: '#0f172a' }}>{t.sitio}</td>
                    <td style={{ padding: '12px 14px', color: '#475569' }}>{t.boletos}</td>
                    <td style={{ padding: '12px 14px', fontWeight: 700, color: '#0f172a' }}>
                      {typeof t.monto === 'number' ? t.monto.toFixed(2) : t.monto}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#475569' }}>{t.metodo_pago}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        background: t.estado === 'Aprobado' ? '#ecfdf5' : '#fffbeb',
                        color: t.estado === 'Aprobado' ? '#047857' : '#b45309',
                        padding: '3px 9px',
                        borderRadius: 9999,
                        fontSize: 12,
                        fontWeight: 700
                      }}>
                        {t.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: 'center', marginTop: 18 }}>
            <button
              type="button"
              onClick={() => {
                setFiltroTrx('');
                setModalTransacciones(true);
              }}
              style={{
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: 8,
                padding: '8px 16px',
                fontSize: 13,
                fontWeight: 600,
                color: '#334155',
                cursor: 'pointer'
              }}
            >
              Ver todas las transacciones ({transacciones.length})
            </button>
          </div>
        </div>
      </main>

      {/* MODAL HISTORIAL COMPLETO DE TRANSACCIONES */}
      {modalTransacciones && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: 16
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: 16,
            width: '100%',
            maxWidth: 900,
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                  Registro Auditado de Transacciones
                </h3>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  Mostrando {transacciones.filter(t => !filtroTrx.trim() || JSON.stringify(t).toLowerCase().includes(filtroTrx.toLowerCase())).length} operaciones registradas
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalTransacciones(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer' }}
              >
                <X size={18} color="#475569" />
              </button>
            </div>

            <div style={{ padding: '12px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
              <input
                type="text"
                value={filtroTrx}
                onChange={(e) => setFiltroTrx(e.target.value)}
                placeholder="Buscar por ID, sitio arqueológico, método de pago o estado..."
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: 13
                }}
              />
            </div>

            <div style={{ overflowY: 'auto', padding: '0 20px 20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginTop: 10 }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                    <th style={{ padding: '10px 12px' }}>ID</th>
                    <th style={{ padding: '10px 12px' }}>Fecha / Hora</th>
                    <th style={{ padding: '10px 12px' }}>Sitio</th>
                    <th style={{ padding: '10px 12px' }}>Boletos</th>
                    <th style={{ padding: '10px 12px' }}>Monto (S/)</th>
                    <th style={{ padding: '10px 12px' }}>Método</th>
                    <th style={{ padding: '10px 12px' }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {transacciones
                    .filter(t => !filtroTrx.trim() || JSON.stringify(t).toLowerCase().includes(filtroTrx.toLowerCase()))
                    .map((t) => (
                      <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700 }}>{t.id}</td>
                        <td style={{ padding: '10px 12px', color: '#475569' }}>{t.fecha_hora}</td>
                        <td style={{ padding: '10px 12px', fontWeight: 600 }}>{t.sitio}</td>
                        <td style={{ padding: '10px 12px' }}>{t.boletos}</td>
                        <td style={{ padding: '10px 12px', fontWeight: 700 }}>{typeof t.monto === 'number' ? t.monto.toFixed(2) : t.monto}</td>
                        <td style={{ padding: '10px 12px', color: '#475569' }}>{t.metodo_pago}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <span style={{
                            background: t.estado === 'Aprobado' ? '#ecfdf5' : '#fffbeb',
                            color: t.estado === 'Aprobado' ? '#047857' : '#b45309',
                            padding: '3px 8px',
                            borderRadius: 9999,
                            fontSize: 11,
                            fontWeight: 700
                          }}>
                            {t.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
