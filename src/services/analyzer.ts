import type { DailyRecord, WeeklyAnalysis, Warning, AnalysisResult, ReportMetadata } from '../types';
import { getWeekMonday, formatDateShort, minutesToString } from '../utils/dateUtils';

const JORNADA_DIARIA_MINUTOS = 528; // 8 h 48 m

export function analyzeReport(
  metadata: ReportMetadata,
  records: DailyRecord[],
  montoContrato: number,
): AnalysisResult {
  // ---- Count days by status ----
  let diasLaborales = 0;
  let diasTrabajados = 0;
  let diasInasistencia = 0;
  let diasPermiso = 0;
  let diasFeriado = 0;
  let diasMarcajeIncompleto = 0;

  for (const r of records) {
    switch (r.estado) {
      case 'trabajado':
        diasLaborales++;
        diasTrabajados++;
        break;
      case 'inasistencia':
        diasLaborales++;
        diasInasistencia++;
        break;
      case 'marcaje_incompleto':
        diasLaborales++;
        diasMarcajeIncompleto++;
        break;
      case 'permiso':
        diasLaborales++;
        diasPermiso++;
        break;
      case 'feriado':
        diasFeriado++;
        break;
      // 'libre' – not a work day
    }
  }

  // ---- Payment calculation ----
  const valorDia = Math.round(montoContrato / 30);
  const totalDescuento = valorDia * diasInasistencia;
  const totalAPagar = montoContrato - totalDescuento;

  // ---- Weekly analysis ----
  const analisisSemanal = calculateWeeklyAnalysis(records);

  // ---- Warnings ----
  const advertencias = generateWarnings(records);

  return {
    metadata,
    montoContrato,
    valorDia,
    diasLaborales,
    diasTrabajados,
    diasInasistencia,
    diasPermiso,
    diasFeriado,
    diasMarcajeIncompleto,
    totalDescuento,
    totalAPagar,
    registrosDiarios: records,
    analisisSemanal,
    advertencias,
  };
}

// ---------------------------------------------------------------------------
// Weekly analysis
// ---------------------------------------------------------------------------
function calculateWeeklyAnalysis(records: DailyRecord[]): WeeklyAnalysis[] {
  // Group by week (Monday – Sunday)
  const weekMap = new Map<string, DailyRecord[]>();

  for (const record of records) {
    const monday = getWeekMonday(record.fecha);
    const key = monday.toISOString().split('T')[0];
    if (!weekMap.has(key)) weekMap.set(key, []);
    weekMap.get(key)!.push(record);
  }

  const weeks: WeeklyAnalysis[] = [];
  let semanaNum = 1;

  for (const key of Array.from(weekMap.keys()).sort()) {
    const weekRecords = weekMap.get(key)!;

    // Days where work was expected (excludes libre + feriado)
    const diasLaborales = weekRecords.filter(
      (r) =>
        r.estado === 'trabajado' ||
        r.estado === 'inasistencia' ||
        r.estado === 'marcaje_incompleto' ||
        r.estado === 'permiso',
    ).length;

    // Days the person effectively fulfilled (includes permiso)
    const diasTrabajados = weekRecords.filter(
      (r) =>
        r.estado === 'trabajado' ||
        r.estado === 'marcaje_incompleto' ||
        r.estado === 'permiso',
    ).length;

    // Hours: actual worked hours + 8 h 48 m per permiso day
    const horasPermiso =
      weekRecords.filter((r) => r.estado === 'permiso').length *
      JORNADA_DIARIA_MINUTOS;
    const horasTotalesMinutos =
      weekRecords.reduce((sum, r) => sum + r.totalHorasMinutos, 0) +
      horasPermiso;

    // Target based on expected work days
    const metaMinutos = diasLaborales * JORNADA_DIARIA_MINUTOS;
    const diferencia = horasTotalesMinutos - metaMinutos;

    let cumple: WeeklyAnalysis['cumple'];
    if (metaMinutos === 0) {
      cumple = 'cumple';
    } else if (horasTotalesMinutos >= metaMinutos) {
      cumple = 'cumple';
    } else if (horasTotalesMinutos >= metaMinutos * 0.9) {
      cumple = 'alerta';
    } else {
      cumple = 'incumple';
    }

    const monday = new Date(key + 'T00:00:00');
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);

    weeks.push({
      semanaNum,
      fechaInicio: formatDateShort(monday),
      fechaFin: formatDateShort(sunday),
      diasLaborales,
      diasTrabajados,
      horasTotalesMinutos,
      horasTotalesStr: minutesToString(horasTotalesMinutos),
      metaMinutos,
      metaStr: minutesToString(metaMinutos),
      diferencia,
      diferenciaStr:
        (diferencia >= 0 ? '+' : '-') + minutesToString(Math.abs(diferencia)),
      cumple,
    });

    semanaNum++;
  }

  return weeks;
}

// ---------------------------------------------------------------------------
// Warnings
// ---------------------------------------------------------------------------
function generateWarnings(records: DailyRecord[]): Warning[] {
  const warnings: Warning[] = [];

  for (const r of records) {
    if (r.estado === 'inasistencia') {
      warnings.push({
        tipo: 'inasistencia',
        fecha: r.fechaStr,
        diaSemana: r.diaSemana,
        mensaje: `${r.fechaStr} (${r.diaSemana}) — Sin marcaje de entrada ni salida`,
        severidad: 'error',
      });
    }

    if (r.estado === 'marcaje_incompleto') {
      if (r.entrada && !r.salida) {
        warnings.push({
          tipo: 'marcaje_salida',
          fecha: r.fechaStr,
          diaSemana: r.diaSemana,
          mensaje: `${r.fechaStr} (${r.diaSemana}) — Falta marcaje de salida (entrada: ${r.entrada})`,
          severidad: 'warning',
        });
      } else if (!r.entrada && r.salida) {
        warnings.push({
          tipo: 'marcaje_entrada',
          fecha: r.fechaStr,
          diaSemana: r.diaSemana,
          mensaje: `${r.fechaStr} (${r.diaSemana}) — Falta marcaje de entrada (salida: ${r.salida})`,
          severidad: 'warning',
        });
      }
    }

    if (
      r.estado === 'trabajado' &&
      r.totalHorasMinutos > 0 &&
      r.totalHorasMinutos < JORNADA_DIARIA_MINUTOS
    ) {
      const diff = JORNADA_DIARIA_MINUTOS - r.totalHorasMinutos;
      warnings.push({
        tipo: 'horas_insuficientes',
        fecha: r.fechaStr,
        diaSemana: r.diaSemana,
        mensaje: `${r.fechaStr} (${r.diaSemana}) — Horas insuficientes: ${r.totalHorasStr} (faltan ${minutesToString(diff)})`,
        severidad: 'warning',
      });
    }
  }

  return warnings;
}
