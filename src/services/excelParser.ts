import * as XLSX from 'xlsx';
import type { ReportMetadata, DailyRecord } from '../types';
import {
  parseDateString,
  excelSerialToDate,
  excelTimeToMinutes,
  excelTimeToString,
  getDiaSemana,
  formatDateFull,
} from '../utils/dateUtils';

export interface ParsedData {
  metadata: ReportMetadata;
  records: DailyRecord[];
}

export function parseExcelFile(data: ArrayBuffer): ParsedData {
  const workbook = XLSX.read(data, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const ws = workbook.Sheets[sheetName];
  const rows: (unknown[] | undefined)[] = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    raw: true,
    defval: null,
  });

  // Detect format: raw has "Reporte de Asistencia..." in row 0
  const firstCell = rows[0]?.[0];
  const isRawFormat =
    typeof firstCell === 'string' && firstCell.toLowerCase().includes('reporte');

  if (isRawFormat) {
    return parseRawFormat(rows);
  }
  return parseFilteredFormat(rows);
}

// ---------------------------------------------------------------------------
// Raw format (20 columns, metadata header in rows 0-7, data from row 9)
// ---------------------------------------------------------------------------
function parseRawFormat(rows: (unknown[] | undefined)[]): ParsedData {
  const row = (i: number) => rows[i] ?? [];

  const metadata: ReportMetadata = {
    nombre: String(row(4)[1] ?? 'No disponible'),
    rut: String(row(3)[1] ?? 'No disponible'),
    fechaDesde: String(row(5)[1] ?? ''),
    fechaHasta: String(row(6)[1] ?? ''),
    departamento: String(row(5)[12] ?? row(2)[12] ?? 'No disponible'),
    unidad: String(row(6)[12] ?? 'No disponible'),
  };

  const records: DailyRecord[] = [];
  for (let i = 9; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r[0] == null || r[1] == null) break;

    const fecha = parseDate(r[1]);
    const tipoDia = String(r[4] ?? '');
    const permisoGoceSueldo = isPermiso(r[5]);
    const horarioTurno = String(r[7] ?? '');
    const entrada = parseTime(r[8]);
    const salida = parseTime(r[9]);
    const totalHorasMinutos =
      typeof r[16] === 'number' ? excelTimeToMinutes(r[16]) : 0;
    const totalHorasStr =
      typeof r[16] === 'number' ? excelTimeToString(r[16]) : '00:00:00';

    records.push({
      fecha,
      fechaStr: formatDateFull(fecha),
      diaSemana: getDiaSemana(fecha),
      tipoDia,
      permisoGoceSueldo,
      horarioTurno,
      entrada,
      salida,
      totalHorasMinutos,
      totalHorasStr,
      estado: classifyDay(tipoDia, permisoGoceSueldo, entrada, salida),
    });
  }

  return { metadata, records };
}

// ---------------------------------------------------------------------------
// Filtered format (8 columns, headers in row 0, data from row 1)
// ---------------------------------------------------------------------------
function parseFilteredFormat(rows: (unknown[] | undefined)[]): ParsedData {
  const metadata: ReportMetadata = {
    nombre: 'No disponible',
    rut: 'No disponible',
    fechaDesde: '',
    fechaHasta: '',
    departamento: 'No disponible',
    unidad: 'No disponible',
  };

  const records: DailyRecord[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r[0] == null || r[1] == null) break;

    const fecha = parseDate(r[1]);
    const tipoDia = String(r[2] ?? '');
    const permisoGoceSueldo = isPermiso(r[3]);
    const horarioTurno = String(r[4] ?? '');
    const entrada = parseTime(r[5]);
    const salida = parseTime(r[6]);
    const totalHorasMinutos =
      typeof r[7] === 'number' ? excelTimeToMinutes(r[7]) : 0;
    const totalHorasStr =
      typeof r[7] === 'number' ? excelTimeToString(r[7]) : '00:00:00';

    if (i === 1) metadata.fechaDesde = formatDateFull(fecha);
    metadata.fechaHasta = formatDateFull(fecha);

    records.push({
      fecha,
      fechaStr: formatDateFull(fecha),
      diaSemana: getDiaSemana(fecha),
      tipoDia,
      permisoGoceSueldo,
      horarioTurno,
      entrada,
      salida,
      totalHorasMinutos,
      totalHorasStr,
      estado: classifyDay(tipoDia, permisoGoceSueldo, entrada, salida),
    });
  }

  return { metadata, records };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseDate(value: unknown): Date {
  if (typeof value === 'string') return parseDateString(value);
  if (typeof value === 'number') return excelSerialToDate(value);
  return new Date();
}

function parseTime(value: unknown): string | null {
  if (value == null || value === '') return null;
  if (typeof value === 'number' && value > 0) return excelTimeToString(value);
  if (typeof value === 'string' && value !== '0' && value.trim() !== '')
    return value;
  return null;
}

function isPermiso(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const v = value.toUpperCase().trim();
  return v === 'SI' || v === 'SÍ';
}

function classifyDay(
  tipoDia: string,
  permisoGoceSueldo: boolean,
  entrada: string | null,
  salida: string | null,
): DailyRecord['estado'] {
  const tipo = tipoDia.trim();

  // Free days
  if (tipo === 'Lib' || tipo === 'Lib-Fer') return 'libre';

  // Holiday on a work day
  if (tipo === 'Lab-Fer') return 'feriado';

  // Permission with pay
  if (permisoGoceSueldo || tipo.includes('P.ADM') || tipo.includes('P.MED'))
    return 'permiso';

  // Work day – check markings
  if (tipo.startsWith('Lab')) {
    if (entrada && salida) return 'trabajado';
    if (entrada || salida) return 'marcaje_incompleto';
    return 'inasistencia';
  }

  return 'libre';
}
