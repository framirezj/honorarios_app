export interface ReportMetadata {
  nombre: string;
  rut: string;
  fechaDesde: string;
  fechaHasta: string;
  departamento: string;
  unidad: string;
}

export interface DailyRecord {
  fecha: Date;
  fechaStr: string;
  diaSemana: string;
  tipoDia: string;
  permisoGoceSueldo: boolean;
  horarioTurno: string;
  entrada: string | null;
  salida: string | null;
  totalHorasMinutos: number;
  totalHorasStr: string;
  estado: 'trabajado' | 'inasistencia' | 'libre' | 'feriado' | 'permiso' | 'marcaje_incompleto';
}

export interface WeeklyAnalysis {
  semanaNum: number;
  fechaInicio: string;
  fechaFin: string;
  diasLaborales: number;
  diasTrabajados: number;
  horasTotalesMinutos: number;
  horasTotalesStr: string;
  metaMinutos: number;
  metaStr: string;
  diferencia: number;
  diferenciaStr: string;
  cumple: 'cumple' | 'alerta' | 'incumple';
}

export interface Warning {
  tipo: 'inasistencia' | 'marcaje_entrada' | 'marcaje_salida' | 'horas_insuficientes';
  fecha: string;
  diaSemana: string;
  mensaje: string;
  severidad: 'error' | 'warning';
}

export interface AnalysisResult {
  metadata: ReportMetadata;
  montoContrato: number;
  valorDia: number;
  diasLaborales: number;
  diasTrabajados: number;
  diasInasistencia: number;
  diasPermiso: number;
  diasFeriado: number;
  diasMarcajeIncompleto: number;
  totalDescuento: number;
  totalAPagar: number;
  registrosDiarios: DailyRecord[];
  analisisSemanal: WeeklyAnalysis[];
  advertencias: Warning[];
}
