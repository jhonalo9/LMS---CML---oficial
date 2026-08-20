-- AlterTable
ALTER TABLE "ResultadoEvaluacion" ADD COLUMN     "comentarioEstudiante" TEXT;

-- CreateTable
CREATE TABLE "ArchivoEvaluacion" (
    "id" SERIAL NOT NULL,
    "evaluacionId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "urlArchivo" TEXT NOT NULL,
    "tipoArchivo" TEXT,
    "tamanoMb" DECIMAL(10,2),
    "driveFileId" TEXT,
    "fechaSubida" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ArchivoEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArchivoResultadoEvaluacion" (
    "id" SERIAL NOT NULL,
    "resultadoId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "urlArchivo" TEXT NOT NULL,
    "tipoArchivo" TEXT,
    "tamanoMb" DECIMAL(10,2),
    "driveFileId" TEXT,
    "fechaSubida" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ArchivoResultadoEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ArchivoEvaluacion_evaluacionId_idx" ON "ArchivoEvaluacion"("evaluacionId");

-- CreateIndex
CREATE INDEX "ArchivoResultadoEvaluacion_resultadoId_idx" ON "ArchivoResultadoEvaluacion"("resultadoId");

-- AddForeignKey
ALTER TABLE "ArchivoEvaluacion" ADD CONSTRAINT "ArchivoEvaluacion_evaluacionId_fkey" FOREIGN KEY ("evaluacionId") REFERENCES "Evaluacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArchivoResultadoEvaluacion" ADD CONSTRAINT "ArchivoResultadoEvaluacion_resultadoId_fkey" FOREIGN KEY ("resultadoId") REFERENCES "ResultadoEvaluacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
