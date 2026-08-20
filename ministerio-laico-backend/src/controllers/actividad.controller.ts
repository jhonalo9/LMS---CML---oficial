import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendSuccess, sendError, sendCreated } from '../utils/response.utils';
import {
  crearActividadSchema,
  actualizarActividadSchema,
  entregarActividadSchema,
  calificarEntregaSchema,
} from '../validators/actividad.validator';


import driveStorage from '../config/googleDriveConfig';


// ============================================================
// ADMIN / PROFESOR — Gestión de actividades
// ============================================================

/**
 * Crear actividad dentro de una unidad
 */
export const crearActividad = async (req: Request, res: Response) => {
  try {
    const datosFormulario = {
      unidadId: parseInt(req.body.unidadId),
      titulo: req.body.titulo,
      descripcion: req.body.descripcion || undefined,
      tipo: req.body.tipo,
      puntuacionMaxima: req.body.puntuacionMaxima ? parseFloat(req.body.puntuacionMaxima) : undefined,
      fechaInicio: req.body.fechaInicio || undefined,
      fechaEntrega: req.body.fechaEntrega || undefined,
      instrucciones: req.body.instrucciones || undefined,
    };

    const datosValidados = crearActividadSchema.parse(datosFormulario);

    // Verificar que la unidad exista
    const unidad = await prisma.unidad.findUnique({ where: { id: datosValidados.unidadId } });
    if (!unidad) {
      return sendError(res, 'La unidad indicada no existe', 404);
    }

    const actividad = await prisma.actividad.create({
      data: {
        ...datosValidados,
        fechaInicio: datosValidados.fechaInicio ? new Date(datosValidados.fechaInicio) : undefined,
        fechaEntrega: datosValidados.fechaEntrega ? new Date(datosValidados.fechaEntrega) : undefined,
      },
    });

    return sendCreated(res, actividad, 'Actividad creada exitosamente');
  } catch (error) {
    throw error;
  }
};

/**
 * Listar actividades de una unidad
 */
export const listarActividadesUnidad = async (req: Request, res: Response) => {
  try {
    const { unidadId } = req.params;

    const actividades = await prisma.actividad.findMany({
      where: { unidadId: parseInt(unidadId), activo: true },
      include: {
        _count: { select: { entregas: true } },
      },
      orderBy: { fechaEntrega: 'asc' },
    });

    return sendSuccess(res, actividades);
  } catch (error) {
    throw error;
  }
};

/**
 * Listar todas las actividades de un curso (agrupables por unidad en el frontend)
 */
export const listarActividadesCurso = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.params;

    const actividades = await prisma.actividad.findMany({
      where: {
        activo: true,
        unidad: { cursoId: parseInt(cursoId) },
      },
      include: {
        unidad: { select: { titulo: true, numeroUnidad: true } },
        _count: { select: { entregas: true } },
      },
      orderBy: [{ unidad: { numeroUnidad: 'asc' } }, { fechaEntrega: 'asc' }],
    });

    return sendSuccess(res, actividades);
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener una actividad puntual
 */
export const obtenerActividad = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const actividad = await prisma.actividad.findUnique({
      where: { id: parseInt(id) },
      include: {
        unidad: { select: { titulo: true, numeroUnidad: true, cursoId: true } },
        _count: { select: { entregas: true } },
      },
    });

    if (!actividad) {
      return sendError(res, 'Actividad no encontrada', 404);
    }

    return sendSuccess(res, actividad);
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar actividad
 */
export const actualizarActividad = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const datosFormulario: any = {};
    if (req.body.titulo) datosFormulario.titulo = req.body.titulo;
    if (req.body.descripcion !== undefined) datosFormulario.descripcion = req.body.descripcion;
    if (req.body.tipo) datosFormulario.tipo = req.body.tipo;
    if (req.body.puntuacionMaxima) datosFormulario.puntuacionMaxima = parseFloat(req.body.puntuacionMaxima);
    if (req.body.fechaInicio) datosFormulario.fechaInicio = req.body.fechaInicio;
    if (req.body.fechaEntrega) datosFormulario.fechaEntrega = req.body.fechaEntrega;
    if (req.body.instrucciones !== undefined) datosFormulario.instrucciones = req.body.instrucciones;
    if (req.body.activo !== undefined) {
      datosFormulario.activo = req.body.activo === 'true' || req.body.activo === true;
    }

    const datosValidados = actualizarActividadSchema.parse(datosFormulario);

    const actividad = await prisma.actividad.update({
      where: { id: parseInt(id) },
      data: {
        ...datosValidados,
        fechaInicio: datosValidados.fechaInicio ? new Date(datosValidados.fechaInicio) : undefined,
        fechaEntrega: datosValidados.fechaEntrega ? new Date(datosValidados.fechaEntrega) : undefined,
      },
    });

    return sendSuccess(res, actividad, 'Actividad actualizada exitosamente');
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar actividad (soft delete)
 */
export const eliminarActividad = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.actividad.update({
      where: { id: parseInt(id) },
      data: { activo: false },
    });

    return sendSuccess(res, null, 'Actividad eliminada exitosamente');
  } catch (error) {
    throw error;
  }
};

// ============================================================
// ESTUDIANTE — Entregas
// ============================================================

/**
 * Entregar (o reentregar) una actividad. Soporta archivo (multer -> req.file)
 * y/o contenido de texto.
 */
export const entregarActividad = async (req: Request, res: Response) => {
  try {
    const { actividadId } = req.params;
    const usuarioId = req.user!.id;

    const datosValidados = entregarActividadSchema.parse({ contenido: req.body.contenido });

    const actividad = await prisma.actividad.findUnique({
      where: { id: parseInt(actividadId) },
      include: { unidad: { select: { cursoId: true } } },
    });

    if (!actividad || !actividad.activo) {
      return sendError(res, 'Actividad no encontrada', 404);
    }

    const inscripcion = await prisma.inscripcionCurso.findFirst({
      where: {
        usuarioId,
        cursoId: actividad.unidad.cursoId,
        estadoPago: 'pagado',
      },
    });

    if (!inscripcion) {
      return sendError(res, 'No estás inscrito en este curso', 403);
    }

    if (!req.file && !datosValidados.contenido) {
      return sendError(res, 'Debes adjuntar un archivo o escribir el contenido de tu entrega', 400);
    }

    let archivoUrl: string | undefined;
    let driveFileId: string | undefined;

    if (req.file) {
      try {
        const resultadoUpload = await driveStorage.uploadContenido(req.file.path, 'otro');
        archivoUrl = resultadoUpload.webViewLink;
        driveFileId = resultadoUpload.id;
      } catch (uploadError) {
        console.error('❌ Error subiendo archivo de entrega a Drive:', uploadError);
        return sendError(res, 'Error al subir el archivo de la entrega', 500);
      }
    }

    const ahora = new Date();
    const esTardio = actividad.fechaEntrega ? ahora > actividad.fechaEntrega : false;

    // Un estudiante solo tiene una entrega por actividad (se sobreescribe si reenvía)
    const entrega = await prisma.entregaActividad.upsert({
      where: {
        actividadId_inscripcionCursoId: {
          actividadId: actividad.id,
          inscripcionCursoId: inscripcion.id,
        },
      },
      update: {
        contenido: datosValidados.contenido,
        ...(archivoUrl && { archivoUrl }),
        fechaEntrega: ahora,
        estado: esTardio ? 'tardio' : 'entregado',
        // Si reenvía, se limpia cualquier calificación anterior
        puntuacion: null,
        retroalimentacion: null,
        fechaCalificacion: null,
      },
      create: {
        actividadId: actividad.id,
        inscripcionCursoId: inscripcion.id,
        contenido: datosValidados.contenido,
        archivoUrl,
        fechaEntrega: ahora,
        estado: esTardio ? 'tardio' : 'entregado',
      },
    });

    await prisma.notificacion.create({
      data: {
        usuarioId,
        tipo: 'curso',
        titulo: 'Entrega registrada',
        mensaje: `Tu entrega para "${actividad.titulo}" fue registrada correctamente${
          esTardio ? ' (fuera de plazo)' : ''
        }.`,
        urlAccion: `/actividades/${actividad.id}`,
      },
    });

    return sendCreated(res, entrega, 'Entrega registrada exitosamente');
  } catch (error) {
    throw error;
  }
};

/**
 * Historial de entregas del estudiante en un curso (todas las actividades,
 * con o sin entrega todavía) — útil para una vista tipo "Mis tareas"
 */
export const obtenerMisEntregas = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.params;
    const usuarioId = req.user!.id;

    const inscripcion = await prisma.inscripcionCurso.findFirst({
      where: { usuarioId, cursoId: parseInt(cursoId), estadoPago: 'pagado' },
    });

    if (!inscripcion) {
      return sendError(res, 'No estás inscrito en este curso', 403);
    }

    const actividades = await prisma.actividad.findMany({
      where: { unidad: { cursoId: parseInt(cursoId) }, activo: true },
      include: {
        unidad: { select: { numeroUnidad: true, titulo: true } },
        entregas: { where: { inscripcionCursoId: inscripcion.id } },
      },
      orderBy: [{ unidad: { numeroUnidad: 'asc' } }, { fechaEntrega: 'asc' }],
    });

    const resultado = actividades.map((actividad) => {
      const entrega = actividad.entregas[0];
      return {
        id: actividad.id,
        titulo: actividad.titulo,
        tipo: actividad.tipo,
        unidad: actividad.unidad.titulo,
        numeroUnidad: actividad.unidad.numeroUnidad,
        puntuacionMaxima: actividad.puntuacionMaxima ? Number(actividad.puntuacionMaxima) : null,
        fechaEntregaLimite: actividad.fechaEntrega,
        estado: entrega ? entrega.estado : 'pendiente',
        puntuacion: entrega?.puntuacion ? Number(entrega.puntuacion) : null,
        retroalimentacion: entrega?.retroalimentacion || null,
        fechaEntregada: entrega?.fechaEntrega || null,
        archivoUrl: entrega?.archivoUrl || null,
      };
    });

    return sendSuccess(res, resultado);
  } catch (error) {
    throw error;
  }
};

// ============================================================
// PROFESOR — Revisión y calificación
// ============================================================

/**
 * Listar todas las entregas de una actividad puntual (para el profesor)
 */
export const listarEntregasActividad = async (req: Request, res: Response) => {
  try {
    const { actividadId } = req.params;
    const { estado } = req.query;

    const where: any = { actividadId: parseInt(actividadId) };
    if (estado) {
      where.estado = estado;
    }

    const entregas = await prisma.entregaActividad.findMany({
      where,
      include: {
        inscripcionCurso: {
          include: {
            usuario: {
              select: { id: true, nombres: true, apellidos: true, email: true, fotoPerfil: true },
            },
          },
        },
      },
      orderBy: { fechaEntrega: 'desc' },
    });

    return sendSuccess(res, entregas);
  } catch (error) {
    throw error;
  }
};

/**
 * Dashboard de entregas pendientes de calificar (todas las actividades,
 * opcionalmente filtradas por curso)
 */
export const listarEntregasPendientesCalificar = async (req: Request, res: Response) => {
  try {
    const { cursoId } = req.query;

    const where: any = {
      estado: { in: ['entregado', 'tardio'] },
    };

    if (cursoId) {
      where.actividad = { unidad: { cursoId: parseInt(cursoId as string) } };
    }

    const entregas = await prisma.entregaActividad.findMany({
      where,
      include: {
        actividad: { select: { titulo: true, tipo: true, puntuacionMaxima: true } },
        inscripcionCurso: {
          include: {
            usuario: { select: { nombres: true, apellidos: true, email: true } },
            curso: { select: { nombre: true } },
          },
        },
      },
      orderBy: { fechaEntrega: 'asc' },
    });

    return sendSuccess(res, entregas);
  } catch (error) {
    throw error;
  }
};

/**
 * Calificar una entrega
 */
export const calificarEntrega = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const datosValidados = calificarEntregaSchema.parse({
      puntuacion: parseFloat(req.body.puntuacion),
      retroalimentacion: req.body.retroalimentacion,
    });

    const entrega = await prisma.entregaActividad.findUnique({
      where: { id: parseInt(id) },
      include: {
        actividad: true,
        inscripcionCurso: { include: { usuario: true } },
      },
    });

    if (!entrega) {
      return sendError(res, 'Entrega no encontrada', 404);
    }

    if (
      entrega.actividad.puntuacionMaxima &&
      datosValidados.puntuacion > Number(entrega.actividad.puntuacionMaxima)
    ) {
      return sendError(res, `La puntuación no puede superar ${entrega.actividad.puntuacionMaxima}`, 400);
    }

    const entregaActualizada = await prisma.entregaActividad.update({
      where: { id: parseInt(id) },
      data: {
        puntuacion: datosValidados.puntuacion,
        retroalimentacion: datosValidados.retroalimentacion,
        estado: 'calificado',
        fechaCalificacion: new Date(),
      },
    });

    await prisma.notificacion.create({
      data: {
        usuarioId: entrega.inscripcionCurso.usuario.id,
        tipo: 'curso',
        titulo: 'Actividad calificada',
        mensaje: `Tu entrega para "${entrega.actividad.titulo}" fue calificada con ${datosValidados.puntuacion}${
          entrega.actividad.puntuacionMaxima ? `/${entrega.actividad.puntuacionMaxima}` : ''
        }.`,
        urlAccion: `/actividades/${entrega.actividadId}`,
      },
    });

    return sendSuccess(res, entregaActualizada, 'Entrega calificada exitosamente');
  } catch (error) {
    throw error;
  }
};