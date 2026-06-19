import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

const C = {
  bgDark: 'FF0F2024',
  bgDarker: 'FF0A1718',
  bgRow1: 'FF132B2E',
  bgRow2: 'FF0F2224',
  teal: 'FF028090',
  mint: 'FF02C39A',
  seafoam: 'FF00A896',
  textLight: 'FFE2E8F0',
  textMuted: 'FF8FA8AA',
  white: 'FFFFFFFF',
};

const ESTADO_CHIPS = {
  'Disponible': 'FF16A34A',
  'Entregado': 'FF2563EB',
  'Vacío': 'FF6B7280',
  'En tránsito': 'FFD97706',
  'En mantenimiento': 'FF7C3AED',
  'Perdido': 'FFDC2626',
};

const DEV_CHIPS = {
  'Al día': 'FF16A34A',
  'Con retraso': 'FFDC2626',
};

const RUTA_CHIPS = {
  'En curso': 'FF2563EB',
  'Completada': 'FF16A34A',
  'Pendiente': 'FFD97706',
};

const TENDENCIA_CHIPS = {
  'Alta': 'FF16A34A',
  'Media': 'FFD97706',
  'Baja': 'FFDC2626',
};

function tendenciaFor(consumo) {
  const n = Number(consumo) || 0;
  if (n > 50) return 'Alta';
  if (n >= 20) return 'Media';
  return 'Baja';
}

function colorToARGB(input) {
  if (!input) return null;
  const m = /#([0-9A-Fa-f]{6})/.exec(input);
  return m ? ('FF' + m[1].toUpperCase()) : null;
}

function darkBorder() {
  const side = { style: 'thin', color: { argb: 'FF0A1718' } };
  return { top: side, bottom: side, left: side, right: side };
}

function styleTitle(ws, range, text) {
  ws.mergeCells(range);
  const cell = ws.getCell(range.split(':')[0]);
  cell.value = text;
  cell.font = { bold: true, size: 16, color: { argb: C.mint }, name: 'Arial' };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDarker } };
  cell.alignment = { vertical: 'middle', indent: 1 };
}

function styleSubtitle(ws, range, text) {
  ws.mergeCells(range);
  const cell = ws.getCell(range.split(':')[0]);
  cell.value = text;
  cell.font = { italic: true, size: 9, color: { argb: C.textMuted }, name: 'Arial' };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDarker } };
  cell.alignment = { vertical: 'middle', indent: 1 };
}

function styleHeaderRow(row) {
  row.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.teal } };
    cell.font = { bold: true, color: { argb: C.white }, name: 'Arial', size: 10 };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = darkBorder();
  });
  row.height = 24;
}

function styleDataRow(row, idx) {
  const bg = idx % 2 === 0 ? C.bgRow1 : C.bgRow2;
  row.eachCell((cell) => {
    cell.font = { name: 'Arial', size: 10, color: { argb: C.textLight } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    cell.border = darkBorder();
    cell.alignment = { vertical: 'middle', indent: 1 };
  });
  row.height = 20;
}

function paintChip(cell, colorHex) {
  if (!colorHex) return;
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colorHex } };
  cell.font = { bold: true, size: 9, color: { argb: 'FFFFFFFF' }, name: 'Arial' };
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}

function fillBackground(ws, lastRow, lastCol) {
  for (let r = 1; r <= lastRow; r++) {
    for (let c = 1; c <= lastCol; c++) {
      const cell = ws.getRow(r).getCell(c);
      if (!cell.value && !cell.fill) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } };
      }
    }
  }
}

export async function exportInventarioToExcel(cilindros) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Inventario');
  ws.views = [{ showGridLines: false }];

  styleTitle(ws, 'A1:G1', '⛽ BIOGAS S.A.C. — Inventario de Cilindros');
  ws.getRow(1).height = 32;
  styleSubtitle(ws, 'A2:G2', `Generado: ${new Date().toLocaleDateString('es-PE')}  ·  Parque Industrial Río Seco, Arequipa`);
  ws.getRow(2).height = 18;
  ws.getRow(3).height = 6;
  for (let c = 1; c <= 7; c++) {
    ws.getRow(3).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } };
  }

  const headers = ['Código QR', 'Tipo de Gas', 'Estado', 'Cliente Actual',
    'Distrito', 'Fecha Últ. Movimiento', 'Notas'];
  const headerRow = ws.getRow(4);
  headers.forEach((h, i) => { headerRow.getCell(i + 1).value = h; });
  styleHeaderRow(headerRow);

  cilindros.forEach((c, idx) => {
    const row = ws.getRow(5 + idx);
    const vals = [c.codigo_qr, c.tipo_gas, c.estado, c.cliente_actual || '—',
      c.distrito || '—', c.fecha_ultimo_movimiento || '—', c.notas || ''];
    vals.forEach((v, i) => { row.getCell(i + 1).value = v; });
    styleDataRow(row, idx);
    row.getCell(1).font = { name: 'Consolas', bold: true, size: 10, color: { argb: C.mint } };
    paintChip(row.getCell(3), ESTADO_CHIPS[c.estado]);
  });

  ws.columns = [{ width: 18 }, { width: 12 }, { width: 18 }, { width: 26 },
    { width: 22 }, { width: 20 }, { width: 24 }];

  fillBackground(ws, 5 + cilindros.length + 3, 7);

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `BIOGAS_Inventario_${Date.now()}.xlsx`);
}

export async function exportClientesToExcel(clientes) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Clientes');
  ws.views = [{ showGridLines: false }];

  styleTitle(ws, 'A1:I1', '👥 BIOGAS S.A.C. — Registro de Clientes');
  ws.getRow(1).height = 32;
  styleSubtitle(ws, 'A2:I2', `Generado: ${new Date().toLocaleDateString('es-PE')}`);
  ws.getRow(2).height = 18;
  ws.getRow(3).height = 6;

  const headers = ['Nombre', 'Tipo', 'Distrito', 'Teléfono',
    'Consumo Mensual (m3)', 'Estado Devoluciones', 'Días Retraso',
    'Email', 'Notas'];
  const headerRow = ws.getRow(4);
  headers.forEach((h, i) => { headerRow.getCell(i + 1).value = h; });
  styleHeaderRow(headerRow);

  clientes.forEach((cl, idx) => {
    const row = ws.getRow(5 + idx);
    const vals = [cl.nombre, cl.tipo, cl.distrito, cl.telefono || '—',
      cl.consumo_mensual_estimado || 0, cl.estado_devoluciones,
      cl.dias_retraso || 0, cl.email || '—', cl.notas || ''];
    vals.forEach((v, i) => { row.getCell(i + 1).value = v; });
    styleDataRow(row, idx);
    paintChip(row.getCell(6), DEV_CHIPS[cl.estado_devoluciones]);
    if (cl.dias_retraso > 0) {
      row.getCell(7).font = { bold: true, size: 10, color: { argb: 'FFDC2626' } };
      row.getCell(7).alignment = { horizontal: 'center', vertical: 'middle' };
    }
  });

  ws.columns = [{ width: 32 }, { width: 22 }, { width: 20 }, { width: 14 },
    { width: 20 }, { width: 20 }, { width: 12 }, { width: 26 }, { width: 22 }];

  fillBackground(ws, 5 + clientes.length + 3, 9);

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `BIOGAS_Clientes_${Date.now()}.xlsx`);
}

export async function exportRutasToExcel(rutas) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Rutas');
  ws.views = [{ showGridLines: false }];

  styleTitle(ws, 'A1:G1', '🗺️ BIOGAS S.A.C. — Distribución y Rutas');
  ws.getRow(1).height = 32;
  styleSubtitle(ws, 'A2:G2', 'Origen: Almacén Parque Industrial Río Seco');
  ws.getRow(2).height = 18;
  ws.getRow(3).height = 6;

  const headers = ['Nombre de Ruta', 'Conductor', 'Vehículo',
    'Distritos (en orden)', 'Estado', 'Entregas', 'Fecha'];
  const headerRow = ws.getRow(4);
  headers.forEach((h, i) => { headerRow.getCell(i + 1).value = h; });
  styleHeaderRow(headerRow);

  rutas.forEach((r, idx) => {
    const row = ws.getRow(5 + idx);
    const vals = [r.nombre, r.conductor, r.vehiculo,
      (r.waypoints || []).join(' → '), r.estado, r.entregas || 0, r.fecha || '—'];
    vals.forEach((v, i) => { row.getCell(i + 1).value = v; });
    styleDataRow(row, idx);
    row.getCell(4).alignment = { wrapText: true, vertical: 'middle', indent: 1 };
    paintChip(row.getCell(5), RUTA_CHIPS[r.estado]);
    row.height = 36;
  });

  ws.columns = [{ width: 18 }, { width: 18 }, { width: 14 }, { width: 55 },
    { width: 14 }, { width: 10 }, { width: 14 }];

  fillBackground(ws, 5 + rutas.length + 3, 7);

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `BIOGAS_Rutas_${Date.now()}.xlsx`);
}

export async function exportPronosticoToExcel({ sortedClients = [], districtConsumption = [], recommendations = [] }) {
  const wb = new ExcelJS.Workbook();

  const ws1 = wb.addWorksheet('Clientes por Consumo');
  ws1.views = [{ showGridLines: false }];
  styleTitle(ws1, 'A1:E1', '📈 BIOGAS S.A.C. — Pronóstico de Demanda');
  ws1.getRow(1).height = 32;
  styleSubtitle(ws1, 'A2:E2', `Generado: ${new Date().toLocaleDateString('es-PE')}  ·  Clientes ordenados por consumo mensual`);
  ws1.getRow(2).height = 18;
  ws1.getRow(3).height = 6;

  const headers1 = ['Nombre', 'Tipo', 'Distrito', 'Consumo Mensual (m3)', 'Tendencia'];
  const headerRow1 = ws1.getRow(4);
  headers1.forEach((h, i) => { headerRow1.getCell(i + 1).value = h; });
  styleHeaderRow(headerRow1);

  sortedClients.forEach((cl, idx) => {
    const row = ws1.getRow(5 + idx);
    const tendencia = tendenciaFor(cl.consumo_mensual_estimado);
    const vals = [cl.nombre, cl.tipo, cl.distrito, cl.consumo_mensual_estimado || 0, tendencia];
    vals.forEach((v, i) => { row.getCell(i + 1).value = v; });
    styleDataRow(row, idx);
    paintChip(row.getCell(5), TENDENCIA_CHIPS[tendencia]);
  });
  ws1.columns = [{ width: 30 }, { width: 18 }, { width: 22 }, { width: 22 }, { width: 14 }];
  fillBackground(ws1, 5 + sortedClients.length + 3, 5);

  const ws2 = wb.addWorksheet('Consumo por Distrito');
  ws2.views = [{ showGridLines: false }];
  styleTitle(ws2, 'A1:B1', '📍 Consumo por Distrito');
  ws2.getRow(1).height = 32;
  styleSubtitle(ws2, 'A2:B2', 'Ordenado de mayor a menor demanda estimada');
  ws2.getRow(2).height = 18;
  ws2.getRow(3).height = 6;
  const headers2 = ['Distrito', 'Consumo Total (m3)'];
  const headerRow2 = ws2.getRow(4);
  headers2.forEach((h, i) => { headerRow2.getCell(i + 1).value = h; });
  styleHeaderRow(headerRow2);
  districtConsumption.forEach((d, idx) => {
    const row = ws2.getRow(5 + idx);
    row.getCell(1).value = d.name;
    row.getCell(2).value = d.value;
    styleDataRow(row, idx);
    if (idx === 0) {
      row.getCell(1).font = { bold: true, size: 11, color: { argb: C.mint }, name: 'Arial' };
      row.getCell(2).font = { bold: true, size: 11, color: { argb: C.mint }, name: 'Arial' };
    }
  });
  ws2.columns = [{ width: 28 }, { width: 20 }];
  fillBackground(ws2, 5 + districtConsumption.length + 3, 2);

  const ws3 = wb.addWorksheet('Recomendaciones');
  ws3.views = [{ showGridLines: false }];
  styleTitle(ws3, 'A1:A1', '💡 Recomendaciones Automáticas');
  ws3.getRow(1).height = 32;
  ws3.getRow(2).height = 6;
  recommendations.forEach((rec, idx) => {
    const row = ws3.getRow(3 + idx);
    row.getCell(1).value = rec.text;
    row.getCell(1).font = { name: 'Arial', size: 10, color: { argb: C.textLight } };
    row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? C.bgRow1 : C.bgRow2 } };
    row.getCell(1).alignment = { vertical: 'middle', wrapText: true, indent: 1 };
    const hex = colorToARGB(rec.color) || C.teal;
    row.getCell(1).border = { left: { style: 'thick', color: { argb: hex } } };
    row.height = 30;
  });
  ws3.columns = [{ width: 80 }];
  fillBackground(ws3, 3 + recommendations.length + 2, 1);

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `BIOGAS_Pronostico_${Date.now()}.xlsx`);
}

export async function exportAtencionToExcel({ atenciones = [], totalClientes = 0, avgTime = 0 }) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Atenciones');
  ws.views = [{ showGridLines: false }];

  styleTitle(ws, 'A1:F1', '🎧 BIOGAS S.A.C. — Atención al Cliente');
  ws.getRow(1).height = 32;
  styleSubtitle(ws, 'A2:F2', `Generado: ${new Date().toLocaleDateString('es-PE')}`);
  ws.getRow(2).height = 18;

  ws.mergeCells('A3:B3');
  ws.mergeCells('C3:D3');
  ws.mergeCells('E3:F3');
  const kpiCells = [
    { ref: 'A3', text: `Total atenciones: ${atenciones.length}`, color: C.teal },
    { ref: 'C3', text: `Clientes registrados: ${totalClientes}`, color: C.seafoam },
    { ref: 'E3', text: `Tiempo promedio: ${avgTime} min`, color: C.mint },
  ];
  kpiCells.forEach(k => {
    const cell = ws.getCell(k.ref);
    cell.value = k.text;
    cell.font = { bold: true, size: 10, color: { argb: C.white }, name: 'Arial' };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: k.color } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  ws.getRow(3).height = 26;
  ws.getRow(4).height = 6;

  const headers = ['Cliente', 'Tipo de Consulta', 'Descripción', 'Respuesta', 'Fecha', 'Tiempo Respuesta (min)'];
  const headerRow = ws.getRow(5);
  headers.forEach((h, i) => { headerRow.getCell(i + 1).value = h; });
  styleHeaderRow(headerRow);

  atenciones.forEach((a, idx) => {
    const row = ws.getRow(6 + idx);
    const vals = [a.cliente, a.tipo_consulta, a.descripcion || '', a.respuesta || '', a.fecha || '—', a.tiempo_respuesta_minutos || 0];
    vals.forEach((v, i) => { row.getCell(i + 1).value = v; });
    styleDataRow(row, idx);
    row.getCell(6).alignment = { horizontal: 'center', vertical: 'middle' };
    row.height = 22;
  });
  ws.columns = [{ width: 24 }, { width: 18 }, { width: 36 }, { width: 36 }, { width: 14 }, { width: 18 }];
  fillBackground(ws, 6 + atenciones.length + 3, 6);

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `BIOGAS_Atenciones_${Date.now()}.xlsx`);
}

export async function exportGerenteToExcel({ resumen = '', kpis = [], alertas = [], recommendations = [] }) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Reporte Gerencial');
  ws.views = [{ showGridLines: false }];

  styleTitle(ws, 'A1:F1', '📊 BIOGAS S.A.C. — Reporte Gerencial');
  ws.getRow(1).height = 32;
  styleSubtitle(ws, 'A2:F2', `Generado: ${new Date().toLocaleDateString('es-PE')}`);
  ws.getRow(2).height = 18;
  ws.getRow(3).height = 6;

  ws.mergeCells('A4:F4');
  const sumHeaderCell = ws.getCell('A4');
  sumHeaderCell.value = 'RESUMEN EJECUTIVO';
  sumHeaderCell.font = { bold: true, size: 11, color: { argb: C.mint }, name: 'Arial' };
  sumHeaderCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } };
  ws.getRow(4).height = 20;

  ws.mergeCells('A5:F7');
  const sumCell = ws.getCell('A5');
  sumCell.value = resumen;
  sumCell.font = { size: 11, color: { argb: C.textLight }, name: 'Arial' };
  sumCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgRow1 } };
  sumCell.alignment = { wrapText: true, vertical: 'top', indent: 1 };
  ws.getRow(5).height = 24; ws.getRow(6).height = 24; ws.getRow(7).height = 24;

  ws.getRow(8).height = 6;
  for (let c = 1; c <= 6; c++) { ws.getRow(8).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } }; }

  ws.mergeCells('A9:F9');
  const kpiHeader = ws.getCell('A9');
  kpiHeader.value = 'INDICADORES CLAVE';
  kpiHeader.font = { bold: true, size: 11, color: { argb: C.mint }, name: 'Arial' };
  kpiHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } };
  ws.getRow(9).height = 20;

  let r = 10;
  kpis.forEach((k) => {
    ws.mergeCells(`A${r}:D${r}`);
    ws.mergeCells(`E${r}:F${r}`);
    const nameCell = ws.getCell(`A${r}`);
    nameCell.value = k.nombre;
    nameCell.font = { size: 10, color: { argb: C.textLight }, name: 'Arial' };
    nameCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgRow1 } };
    nameCell.alignment = { vertical: 'middle', indent: 1 };
    const hex = colorToARGB(k.color) || C.teal;
    nameCell.border = { left: { style: 'thick', color: { argb: hex } } };
    const valCell = ws.getCell(`E${r}`);
    valCell.value = k.valor;
    valCell.font = { bold: true, size: 12, color: { argb: C.textLight }, name: 'Arial' };
    valCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgRow1 } };
    valCell.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(r).height = 24;
    r++;
  });

  ws.getRow(r).height = 6;
  for (let c = 1; c <= 6; c++) { ws.getRow(r).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } }; }
  r++;

  ws.mergeCells(`A${r}:F${r}`);
  const alertHeader = ws.getCell(`A${r}`);
  alertHeader.value = 'ALERTAS AUTOMÁTICAS';
  alertHeader.font = { bold: true, size: 11, color: { argb: C.mint }, name: 'Arial' };
  alertHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } };
  ws.getRow(r).height = 20;
  r++;

  alertas.forEach((a, idx) => {
    ws.mergeCells(`B${r}:F${r}`);
    const iconCell = ws.getCell(`A${r}`);
    iconCell.value = a.icon;
    iconCell.font = { size: 14 };
    iconCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? C.bgRow1 : C.bgRow2 } };
    iconCell.alignment = { horizontal: 'center', vertical: 'middle' };
    const hex = colorToARGB(a.color) || C.teal;
    iconCell.border = { left: { style: 'thick', color: { argb: hex } } };
    const textCell = ws.getCell(`B${r}`);
    textCell.value = a.text;
    textCell.font = { size: 10, color: { argb: C.textLight }, name: 'Arial' };
    textCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? C.bgRow1 : C.bgRow2 } };
    textCell.alignment = { vertical: 'middle', indent: 1 };
    ws.getRow(r).height = 22;
    r++;
  });

  ws.getRow(r).height = 6;
  for (let c = 1; c <= 6; c++) { ws.getRow(r).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } }; }
  r++;

  ws.mergeCells(`A${r}:F${r}`);
  const recHeader = ws.getCell(`A${r}`);
  recHeader.value = 'RECOMENDACIONES DEL DÍA';
  recHeader.font = { bold: true, size: 11, color: { argb: C.mint }, name: 'Arial' };
  recHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.bgDark } };
  ws.getRow(r).height = 20;
  r++;

  recommendations.forEach((rec, idx) => {
    ws.mergeCells(`A${r}:F${r}`);
    const cell = ws.getCell(`A${r}`);
    cell.value = rec.text;
    cell.font = { size: 10, color: { argb: C.textLight }, name: 'Arial' };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? C.bgRow1 : C.bgRow2 } };
    cell.alignment = { vertical: 'middle', indent: 1, wrapText: true };
    const hex = colorToARGB(rec.color) || C.teal;
    cell.border = { left: { style: 'thick', color: { argb: hex } } };
    ws.getRow(r).height = 24;
    r++;
  });

  fillBackground(ws, r + 2, 6);
  ws.columns = [{ width: 22 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }];

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `BIOGAS_Reporte_Gerente_${Date.now()}.xlsx`);
}