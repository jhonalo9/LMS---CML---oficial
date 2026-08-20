import { Router } from 'express';
import * as actividadController from '../controllers/actividad.controller';

import { authMiddleware, authorizeRoles } from '../middleware/auth.middleware';
// ⚠️ Ajusta esta ruta al archivo real de tu config de multer (no lo has compartido aún).
import { uploadDrive } from '../config/multer';

const router = Router();

// ---------- Admin / Profesor: gestión de actividades ----------
router.post('/', authMiddleware, authorizeRoles('administrador', 'profesor'), actividadController.crearActividad);
router.get('/unidad/:unidadId', authMiddleware, actividadController.listarActividadesUnidad);
router.get('/curso/:cursoId', authMiddleware, actividadController.listarActividadesCurso);
router.get('/:id', authMiddleware, actividadController.obtenerActividad);
router.put(
  '/:id',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  actividadController.actualizarActividad
);
router.delete(
  '/:id',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  actividadController.eliminarActividad
);

// ---------- Estudiante: entregas ----------
router.post(
  '/:actividadId/entregar',
  authMiddleware,
  authorizeRoles('estudiante'),
  uploadDrive.single('archivo'),
  actividadController.entregarActividad
);
router.get(
  '/curso/:cursoId/mis-entregas',
  authMiddleware,
  authorizeRoles('estudiante'),
  actividadController.obtenerMisEntregas
);

// ---------- Profesor: revisión y calificación ----------
router.get(
  '/:actividadId/entregas',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  actividadController.listarEntregasActividad
);
router.get(
  '/entregas/pendientes',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  actividadController.listarEntregasPendientesCalificar
);
router.put(
  '/entregas/:id/calificar',
  authMiddleware,
  authorizeRoles('administrador', 'profesor'),
  actividadController.calificarEntrega
);

export default router;