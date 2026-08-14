import { z } from 'zod';

export const TipoActividadEnum = z.enum([
  'tarea',
  'lectura',
  'exposicion',
  'trabajo_individual',
  'trabajo_grupal',
  'investigacion',
  'participacion',
  'foro',
  'proyecto',
]);

/**
 * Crear actividad (Admin/Profesor)
 */
export const crearActividadSchema = z.object({
  unidadId: z.number().int().positive('unidadId inválido'),
  titulo: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
  descripcion: z.string().optional(),
  tipo: TipoActividadEnum,
  puntuacionMaxima: z.number().positive().optional(),
  fechaInicio: z.string().optional(),
  fechaEntrega: z.string().optional(),
  instrucciones: z.string().optional(),
});

/**
 * Actualizar actividad (todos los campos opcionales)
 */
export const actualizarActividadSchema = z.object({
  titulo: z.string().min(3).optional(),
  descripcion: z.string().optional(),
  tipo: TipoActividadEnum.optional(),
  puntuacionMaxima: z.number().positive().optional(),
  fechaInicio: z.string().optional(),
  fechaEntrega: z.string().optional(),
  instrucciones: z.string().optional(),
  activo: z.boolean().optional(),
});

/**
 * Entrega de un estudiante (archivo se maneja aparte con multer/cloudinary)
 */
export const entregarActividadSchema = z.object({
  contenido: z.string().optional(),
});

/**
 * Calificación del profesor sobre una entrega
 */
export const calificarEntregaSchema = z.object({
  puntuacion: z.number().min(0, 'La puntuación no puede ser negativa'),
  retroalimentacion: z.string().optional(),
});