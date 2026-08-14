import { Router } from 'express';
import * as asistenciaController from '../controllers/asistencia.controller';
import { authMiddleware, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

// ---------- Profesor / Admin: toma y gestión de asistencia ----------
router.get(
  '/curso/:cursoId/fecha',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.listarAsistenciaPorFecha
); // ?fecha=YYYY-MM-DD

router.post(
  '/',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.registrarAsistencia
);

router.post(
  '/lote',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.registrarAsistenciaLote
);

router.put(
  '/:id',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.actualizarAsistencia
);

router.delete(
  '/:id',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.eliminarAsistencia
);

router.get(
  '/curso/:cursoId/fechas',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.listarFechasConAsistencia
);

router.get(
  '/curso/:cursoId/historial',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.listarAsistenciaCurso
); // ?fechaInicio=YYYY-MM-DD&fechaFin=YYYY-MM-DD

router.get(
  '/curso/:cursoId/resumen',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  asistenciaController.obtenerResumenAsistenciaCurso
);

// ---------- Estudiante: consulta propia ----------
router.get(
  '/curso/:cursoId/mi-asistencia',
  authMiddleware,
  authorizeRoles('estudiante'),
  asistenciaController.obtenerMiAsistencia
);

export default router;