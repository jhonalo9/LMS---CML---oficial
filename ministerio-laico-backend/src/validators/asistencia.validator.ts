import { z } from 'zod';

export const EstadoAsistenciaEnum = z.enum(['presente', 'ausente', 'tardanza', 'justificado']);

/**
 * Registrar/actualizar la asistencia de UN estudiante en una fecha
 */
export const registrarAsistenciaSchema = z.object({
  inscripcionCursoId: z.number().int().positive('inscripcionCursoId inválido'),
  fecha: z.string().min(1, 'La fecha es requerida'),
  estado: EstadoAsistenciaEnum,
  minutosTardanza: z.number().int().nonnegative().optional(),
  observacion: z.string().optional(),
});

/**
 * Registro individual dentro de un lote (toma de asistencia de toda la clase)
 */
const registroLoteSchema = z.object({
  inscripcionCursoId: z.number().int().positive(),
  estado: EstadoAsistenciaEnum,
  minutosTardanza: z.number().int().nonnegative().optional(),
  observacion: z.string().optional(),
});

/**
 * Toma de asistencia de toda la clase en una fecha
 */
export const registrarAsistenciaLoteSchema = z.object({
  cursoId: z.number().int().positive('cursoId inválido'),
  fecha: z.string().min(1, 'La fecha es requerida'),
  registros: z.array(registroLoteSchema).min(1, 'Debes incluir al menos un registro'),
});

/**
 * Editar un registro de asistencia ya existente
 */
export const actualizarAsistenciaSchema = z.object({
  estado: EstadoAsistenciaEnum.optional(),
  minutosTardanza: z.number().int().nonnegative().optional(),
  observacion: z.string().optional(),
});