import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendSuccess, sendError, sendCreated } from '../utils/response.utils';
import {
  registrarAsistenciaSchema,
  registrarAsistenciaLoteSchema,
  actualizarAsistenciaSchema,
} from '../validators/asistencia.validator';

// Reglas del sílabo: 3 inasistencias o 6 tardanzas injustificadas afectan
// el derecho al examen final. Se usan para marcar "alertas" en los resúmenes.
const LIMITE_INASISTENCIAS = 3;
const LIMITE_TARDANZAS = 6;

/**
 * Normaliza una fecha a medianoche (00:00:00) para que la asistencia
 * se registre por día, sin importar la hora con la que llegue del frontend.
 */
const normalizarFecha = (fecha: string): Date => {
  const [year, month, day] = fecha.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

// ============================================================
// PROFESOR / ADMIN — Toma de asistencia
// ============================================================

/**
 * Devuelve la lista de estudiantes inscritos en un curso junto con su
 * asistencia (si ya fue tomada) para una fecha dada. Pensado para pintar
 * la pantalla de "tomar asistencia": si un estudiante no tiene registro,
 * el frontend puede asumir estado por defecto (ej. "presente") y enviarlo
 * luego en el lote.
 */
export const listarAsistenciaPorFecha = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.params;
    const { fecha } = req.query;

    if (!fecha) {
      return sendError(res, 'Debes indicar la fecha (?fecha=YYYY-MM-DD)', 400);
    }

    const fechaNormalizada = normalizarFecha(fecha as string);

    const inscripciones = await prisma.inscripcionCurso.findMany({
      where: { cursoId: parseInt(cursoId), estadoPago: 'pagado' },
      include: {
        usuario: {
          select: { id: true, nombres: true, apellidos: true, email: true, fotoPerfil: true },
        },
        asistencias: {
          where: { fecha: fechaNormalizada },
        },
      },
      orderBy: { usuario: { apellidos: 'asc' } },
    });

    const resultado = inscripciones.map((inscripcion) => {
      const asistencia = inscripcion.asistencias[0];
      return {
        inscripcionCursoId: inscripcion.id,
        estudiante: inscripcion.usuario,
        asistenciaId: asistencia?.id || null,
        estado: asistencia?.estado || null,
        minutosTardanza: asistencia?.minutosTardanza || null,
        observacion: asistencia?.observacion || null,
      };
    });

    //return sendSuccess(res, { fecha: fechaNormalizada, estudiantes: resultado });
    return sendSuccess(res, resultado);
  } catch (error) {
    throw error;
  }
};

/**
 * Registra/actualiza la asistencia de UN estudiante en una fecha.
 */
export const registrarAsistencia = async (req: Request, res: Response) => {
  try {
    const datosFormulario = {
      inscripcionCursoId: parseInt(req.body.inscripcionCursoId),
      fecha: req.body.fecha,
      estado: req.body.estado,
      minutosTardanza: req.body.minutosTardanza !== undefined ? parseInt(req.body.minutosTardanza) : undefined,
      observacion: req.body.observacion || undefined,
    };

    const datosValidados = registrarAsistenciaSchema.parse(datosFormulario);
    const fechaNormalizada = normalizarFecha(datosValidados.fecha);

    const inscripcion = await prisma.inscripcionCurso.findUnique({
      where: { id: datosValidados.inscripcionCursoId },
    });

    if (!inscripcion) {
      return sendError(res, 'La inscripción indicada no existe', 404);
    }

    const asistencia = await prisma.asistencia.upsert({
      where: {
        inscripcionCursoId_fecha: {
          inscripcionCursoId: datosValidados.inscripcionCursoId,
          fecha: fechaNormalizada,
        },
      },
      update: {
        estado: datosValidados.estado,
        minutosTardanza: datosValidados.minutosTardanza,
        observacion: datosValidados.observacion,
      },
      create: {
        inscripcionCursoId: datosValidados.inscripcionCursoId,
        fecha: fechaNormalizada,
        estado: datosValidados.estado,
        minutosTardanza: datosValidados.minutosTardanza,
        observacion: datosValidados.observacion,
      },
    });

    return sendCreated(res, asistencia, 'Asistencia registrada exitosamente');
  } catch (error) {
    throw error;
  }
};

/**
 * Toma de asistencia de toda la clase en una sola llamada (lote).
 * Cada registro se guarda/actualiza según [inscripcionCursoId, fecha].
 */
export const registrarAsistenciaLote = async (req: Request, res: Response) => {
  try {
    const datosValidados = registrarAsistenciaLoteSchema.parse(req.body);
    const fechaNormalizada = normalizarFecha(datosValidados.fecha);

    // Verificar que todas las inscripciones pertenezcan al curso indicado
    const inscripcionesIds = datosValidados.registros.map((r) => r.inscripcionCursoId);
    const inscripcionesValidas = await prisma.inscripcionCurso.findMany({
      where: { id: { in: inscripcionesIds }, cursoId: datosValidados.cursoId },
      select: { id: true },
    });

    if (inscripcionesValidas.length !== inscripcionesIds.length) {
      return sendError(res, 'Uno o más estudiantes no pertenecen a este curso', 400);
    }

    const operaciones = datosValidados.registros.map((registro) =>
      prisma.asistencia.upsert({
        where: {
          inscripcionCursoId_fecha: {
            inscripcionCursoId: registro.inscripcionCursoId,
            fecha: fechaNormalizada,
          },
        },
        update: {
          estado: registro.estado,
          minutosTardanza: registro.minutosTardanza,
          observacion: registro.observacion,
        },
        create: {
          inscripcionCursoId: registro.inscripcionCursoId,
          fecha: fechaNormalizada,
          estado: registro.estado,
          minutosTardanza: registro.minutosTardanza,
          observacion: registro.observacion,
        },
      })
    );

    const resultados = await prisma.$transaction(operaciones);

    return sendCreated(
      res,
      { fecha: fechaNormalizada, total: resultados.length, registros: resultados },
      'Asistencia de la clase registrada exitosamente'
    );
  } catch (error) {
    throw error;
  }
};

/**
 * Editar un registro de asistencia puntual (corrección)
 */
export const actualizarAsistencia = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const datosFormulario: any = {};
    if (req.body.estado) datosFormulario.estado = req.body.estado;
    if (req.body.minutosTardanza !== undefined) datosFormulario.minutosTardanza = parseInt(req.body.minutosTardanza);
    if (req.body.observacion !== undefined) datosFormulario.observacion = req.body.observacion;

    const datosValidados = actualizarAsistenciaSchema.parse(datosFormulario);

    const asistencia = await prisma.asistencia.update({
      where: { id: parseInt(id) },
      data: datosValidados,
    });

    return sendSuccess(res, asistencia, 'Asistencia actualizada exitosamente');
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar un registro de asistencia (corrección de un error de registro)
 */
export const eliminarAsistencia = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.asistencia.delete({ where: { id: parseInt(id) } });

    return sendSuccess(res, null, 'Registro de asistencia eliminado');
  } catch (error) {
    throw error;
  }
};

// ============================================================
// Historial y resúmenes
// ============================================================

/**
 * Historial de asistencia de un curso, opcionalmente filtrado por rango
 * de fechas. Útil para exportar o para una vista tipo "libro de asistencia".
 */
export const listarAsistenciaCurso = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.params;
    const { fechaInicio, fechaFin } = req.query;

    const where: any = {
      inscripcionCurso: { cursoId: parseInt(cursoId) },
    };

    if (fechaInicio || fechaFin) {
      where.fecha = {};
      if (fechaInicio) where.fecha.gte = normalizarFecha(fechaInicio as string);
      if (fechaFin) where.fecha.lte = normalizarFecha(fechaFin as string);
    }

    const asistencias = await prisma.asistencia.findMany({
      where,
      include: {
        inscripcionCurso: {
          include: {
            usuario: { select: { id: true, nombres: true, apellidos: true } },
          },
        },
      },
      orderBy: [{ fecha: 'desc' }, { inscripcionCurso: { usuario: { apellidos: 'asc' } } }],
    });

    return sendSuccess(res, asistencias);
  } catch (error) {
    throw error;
  }
};

/**
 * Lista de fechas en las que ya se tomó asistencia en el curso
 * (útil para pintar un calendario o dropdown de sesiones)
 */
export const listarFechasConAsistencia = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.params;

    const fechas = await prisma.asistencia.findMany({
      where: { inscripcionCurso: { cursoId: parseInt(cursoId) } },
      select: { fecha: true },
      distinct: ['fecha'],
      orderBy: { fecha: 'desc' },
    });

    return sendSuccess(res, fechas.map((f) => f.fecha));
  } catch (error) {
    throw error;
  }
};

/**
 * Resumen de asistencia por estudiante para un curso (Profesor/Admin).
 * Marca "alerta" según las reglas del sílabo: >= 3 inasistencias o
 * >= 6 tardanzas (no justificadas, ya que 'justificado' es un estado aparte).
 */
export const obtenerResumenAsistenciaCurso = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.params;

    const inscripciones = await prisma.inscripcionCurso.findMany({
      where: { cursoId: parseInt(cursoId), estadoPago: 'pagado' },
      include: {
        usuario: { select: { id: true, nombres: true, apellidos: true } },
        asistencias: true,
      },
      orderBy: { usuario: { apellidos: 'asc' } },
    });

    const resumen = inscripciones.map((inscripcion) => {
      const total = inscripcion.asistencias.length;
      const presentes = inscripcion.asistencias.filter((a) => a.estado === 'presente').length;
      const ausencias = inscripcion.asistencias.filter((a) => a.estado === 'ausente').length;
      const tardanzas = inscripcion.asistencias.filter((a) => a.estado === 'tardanza').length;
      const justificadas = inscripcion.asistencias.filter((a) => a.estado === 'justificado').length;

      return {
        inscripcionCursoId: inscripcion.id,
        estudiante: inscripcion.usuario,
        totalSesiones: total,
        presentes,
        ausencias,
        tardanzas,
        justificadas,
        porcentajeAsistencia: total > 0 ? Math.round(((presentes + justificadas) / total) * 100) : 0,
        alertaInasistencias: ausencias >= LIMITE_INASISTENCIAS,
        alertaTardanzas: tardanzas >= LIMITE_TARDANZAS,
        pierdeDerechoExamen: ausencias >= LIMITE_INASISTENCIAS || tardanzas >= LIMITE_TARDANZAS,
      };
    });

    return sendSuccess(res, resumen);
  } catch (error) {
    throw error;
  }
};

/**
 * Un estudiante consulta su propia asistencia en un curso.
 */
export const obtenerMiAsistencia = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.params;
    const usuarioId = req.user!.id;

    const inscripcion = await prisma.inscripcionCurso.findFirst({
      where: { usuarioId, cursoId: parseInt(cursoId), estadoPago: 'pagado' },
      include: { asistencias: { orderBy: { fecha: 'desc' } } },
    });

    if (!inscripcion) {
      return sendError(res, 'No estás inscrito en este curso', 403);
    }

    const total = inscripcion.asistencias.length;
    const presentes = inscripcion.asistencias.filter((a) => a.estado === 'presente').length;
    const ausencias = inscripcion.asistencias.filter((a) => a.estado === 'ausente').length;
    const tardanzas = inscripcion.asistencias.filter((a) => a.estado === 'tardanza').length;
    const justificadas = inscripcion.asistencias.filter((a) => a.estado === 'justificado').length;

    return sendSuccess(res, {
      registros: inscripcion.asistencias,
      resumen: {
        totalSesiones: total,
        presentes,
        ausencias,
        tardanzas,
        justificadas,
        porcentajeAsistencia: total > 0 ? Math.round(((presentes + justificadas) / total) * 100) : 0,
        alertaInasistencias: ausencias >= LIMITE_INASISTENCIAS,
        alertaTardanzas: tardanzas >= LIMITE_TARDANZAS,
        pierdeDerechoExamen: ausencias >= LIMITE_INASISTENCIAS || tardanzas >= LIMITE_TARDANZAS,
      },
    });
  } catch (error) {
    throw error;
  }
};