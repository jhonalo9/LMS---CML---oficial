-- CreateEnum
CREATE TYPE "TipoActividad" AS ENUM ('tarea', 'lectura', 'exposicion', 'trabajo_individual', 'trabajo_grupal', 'investigacion', 'participacion', 'foro', 'proyecto');

-- CreateEnum
CREATE TYPE "EstadoEntrega" AS ENUM ('pendiente', 'entregado', 'tardio', 'calificado');

-- CreateEnum
CREATE TYPE "EstadoAsistencia" AS ENUM ('presente', 'ausente', 'tardanza', 'justificado');

-- CreateEnum
CREATE TYPE "TipoComponenteNota" AS ENUM ('asistencia', 'participacion', 'lectura', 'tarea', 'trabajo', 'exposicion', 'evaluacion', 'examen_final');

-- AlterEnum
ALTER TYPE "TipoEvaluacion" ADD VALUE 'test';

-- AlterTable
ALTER TABLE "Evaluacion" ADD COLUMN     "instrumentoId" INTEGER;

-- CreateTable
CREATE TABLE "IndicadorLogro" (
    "id" SERIAL NOT NULL,
    "unidadId" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "orden" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "IndicadorLogro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Actividad" (
    "id" SERIAL NOT NULL,
    "unidadId" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipo" "TipoActividad" NOT NULL,
    "puntuacionMaxima" DECIMAL(5,2),
    "fechaInicio" TIMESTAMP(3),
    "fechaEntrega" TIMESTAMP(3),
    "instrucciones" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Actividad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntregaActividad" (
    "id" SERIAL NOT NULL,
    "actividadId" INTEGER NOT NULL,
    "inscripcionCursoId" INTEGER NOT NULL,
    "contenido" TEXT,
    "archivoUrl" TEXT,
    "fechaEntrega" TIMESTAMP(3),
    "estado" "EstadoEntrega" NOT NULL DEFAULT 'pendiente',
    "puntuacion" DECIMAL(5,2),
    "retroalimentacion" TEXT,
    "fechaCalificacion" TIMESTAMP(3),

    CONSTRAINT "EntregaActividad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asistencia" (
    "id" SERIAL NOT NULL,
    "inscripcionCursoId" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "estado" "EstadoAsistencia" NOT NULL,
    "minutosTardanza" INTEGER,
    "observacion" TEXT,

    CONSTRAINT "Asistencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstrumentoEvaluacion" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "criterios" JSONB,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "InstrumentoEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Participacion" (
    "id" SERIAL NOT NULL,
    "inscripcionCursoId" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "descripcion" TEXT,
    "puntuacion" DECIMAL(5,2),

    CONSTRAINT "Participacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComponenteNota" (
    "id" SERIAL NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" "TipoComponenteNota" NOT NULL,
    "porcentaje" DECIMAL(5,2) NOT NULL,
    "orden" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ComponenteNota_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IndicadorLogro_unidadId_idx" ON "IndicadorLogro"("unidadId");

-- CreateIndex
CREATE INDEX "Actividad_unidadId_idx" ON "Actividad"("unidadId");

-- CreateIndex
CREATE INDEX "EntregaActividad_inscripcionCursoId_idx" ON "EntregaActividad"("inscripcionCursoId");

-- CreateIndex
CREATE UNIQUE INDEX "EntregaActividad_actividadId_inscripcionCursoId_key" ON "EntregaActividad"("actividadId", "inscripcionCursoId");

-- CreateIndex
CREATE INDEX "Asistencia_inscripcionCursoId_idx" ON "Asistencia"("inscripcionCursoId");

-- CreateIndex
CREATE UNIQUE INDEX "Asistencia_inscripcionCursoId_fecha_key" ON "Asistencia"("inscripcionCursoId", "fecha");

-- CreateIndex
CREATE INDEX "Participacion_inscripcionCursoId_idx" ON "Participacion"("inscripcionCursoId");

-- CreateIndex
CREATE INDEX "ComponenteNota_cursoId_idx" ON "ComponenteNota"("cursoId");

-- AddForeignKey
ALTER TABLE "IndicadorLogro" ADD CONSTRAINT "IndicadorLogro_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "Unidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluacion" ADD CONSTRAINT "Evaluacion_instrumentoId_fkey" FOREIGN KEY ("instrumentoId") REFERENCES "InstrumentoEvaluacion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Actividad" ADD CONSTRAINT "Actividad_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "Unidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntregaActividad" ADD CONSTRAINT "EntregaActividad_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntregaActividad" ADD CONSTRAINT "EntregaActividad_inscripcionCursoId_fkey" FOREIGN KEY ("inscripcionCursoId") REFERENCES "InscripcionCurso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asistencia" ADD CONSTRAINT "Asistencia_inscripcionCursoId_fkey" FOREIGN KEY ("inscripcionCursoId") REFERENCES "InscripcionCurso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Participacion" ADD CONSTRAINT "Participacion_inscripcionCursoId_fkey" FOREIGN KEY ("inscripcionCursoId") REFERENCES "InscripcionCurso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComponenteNota" ADD CONSTRAINT "ComponenteNota_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;
