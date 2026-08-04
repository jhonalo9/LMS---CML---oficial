-- CreateEnum
CREATE TYPE "TipoUsuario" AS ENUM ('estudiante', 'profesor', 'administrador');

-- CreateEnum
CREATE TYPE "EstadoUsuario" AS ENUM ('activo', 'inactivo', 'suspendido');

-- CreateEnum
CREATE TYPE "Sexo" AS ENUM ('Masculino', 'Femenino');

-- CreateEnum
CREATE TYPE "NivelEstudios" AS ENUM ('Primaria', 'Secundaria', 'Superior');

-- CreateEnum
CREATE TYPE "EstadoPago" AS ENUM ('pendiente', 'pagado', 'cancelado');

-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('yape', 'transferencia_bancaria', 'mercado_pago', 'stripe', 'paypal');

-- CreateEnum
CREATE TYPE "TipoContenido" AS ENUM ('pdf', 'video_zoom', 'diapositiva', 'otro');

-- CreateEnum
CREATE TYPE "TipoEvaluacion" AS ENUM ('evaluacion_unidad', 'examen_final');

-- CreateEnum
CREATE TYPE "TipoPregunta" AS ENUM ('multiple_choice', 'verdadero_falso', 'desarrollo', 'completar');

-- CreateEnum
CREATE TYPE "EstadoCurso" AS ENUM ('no_iniciado', 'en_progreso', 'completado', 'reprobado');

-- CreateEnum
CREATE TYPE "TipoPago" AS ENUM ('matricula', 'curso', 'curso_adicional');

-- CreateEnum
CREATE TYPE "EstadoPagoTransaccion" AS ENUM ('pendiente', 'pendiente_validacion', 'procesando', 'completado', 'fallido', 'reembolsado');

-- CreateEnum
CREATE TYPE "TipoNotificacion" AS ENUM ('pago', 'curso', 'evaluacion', 'clase_zoom', 'sistema');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "sexo" "Sexo" NOT NULL,
    "dni" TEXT NOT NULL,
    "edad" INTEGER NOT NULL,
    "fechaNacimiento" TIMESTAMP(3) NOT NULL,
    "direccion" TEXT NOT NULL,
    "ciudad" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "distritoPertenece" TEXT NOT NULL,
    "ocupacion" TEXT,
    "profesion" TEXT,
    "nivelEstudios" "NivelEstudios" NOT NULL,
    "esMiembroPlenaComunion" BOOLEAN NOT NULL,
    "nombreIglesia" TEXT NOT NULL,
    "nombrePastor" TEXT NOT NULL,
    "telefono" TEXT,
    "fotoPerfil" TEXT,
    "tipoUsuario" "TipoUsuario" NOT NULL DEFAULT 'estudiante',
    "estado" "EstadoUsuario" NOT NULL DEFAULT 'activo',
    "verificado" BOOLEAN NOT NULL DEFAULT false,
    "tokenVerificacion" TEXT,
    "tokenRecuperacion" TEXT,
    "tokenExpiracion" TIMESTAMP(3),
    "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimoAcceso" TIMESTAMP(3),

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Matricula" (
    "id" SERIAL NOT NULL,
    "codigoMatricula" TEXT NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "fechaMatricula" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "montoMatricula" DECIMAL(10,2) NOT NULL DEFAULT 50.00,
    "estadoPago" "EstadoPago" NOT NULL DEFAULT 'pendiente',
    "metodoPago" "MetodoPago",
    "referenciaPago" TEXT,
    "fechaPago" TIMESTAMP(3),
    "respuestasAdicionales" JSONB,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Matricula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Curso" (
    "id" SERIAL NOT NULL,
    "codigoCurso" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "objetivos" TEXT,
    "numeroOrden" INTEGER NOT NULL,
    "precio" DECIMAL(10,2) NOT NULL DEFAULT 80.00,
    "esCurricular" BOOLEAN NOT NULL DEFAULT true,
    "totalUnidades" INTEGER NOT NULL DEFAULT 4,
    "totalEvaluaciones" INTEGER NOT NULL DEFAULT 4,
    "tieneExamenFinal" BOOLEAN NOT NULL DEFAULT true,
    "silaboUrl" TEXT,
    "imagenPortada" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Curso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProfesorCurso" (
    "id" SERIAL NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "profesorId" INTEGER NOT NULL,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT true,
    "fechaAsignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProfesorCurso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Unidad" (
    "id" SERIAL NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "numeroUnidad" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "objetivos" TEXT,
    "orden" INTEGER NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Unidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contenido" (
    "id" SERIAL NOT NULL,
    "unidadId" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipoContenido" "TipoContenido" NOT NULL,
    "urlArchivo" TEXT NOT NULL,
    "urlEmbed" TEXT,
    "driveFileId" TEXT,
    "tamanoMb" DECIMAL(10,2),
    "duracionMinutos" INTEGER,
    "orden" INTEGER NOT NULL,
    "subidoPorId" INTEGER,
    "esContenidoAdicional" BOOLEAN NOT NULL DEFAULT false,
    "fechaSubida" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Contenido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClaseZoom" (
    "id" SERIAL NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "unidadId" INTEGER,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "fechaHoraInicio" TIMESTAMP(3) NOT NULL,
    "fechaHoraFin" TIMESTAMP(3) NOT NULL,
    "urlZoom" TEXT NOT NULL,
    "meetingId" TEXT,
    "passwordZoom" TEXT,
    "urlGrabacion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'programada',
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClaseZoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evaluacion" (
    "id" SERIAL NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "unidadId" INTEGER,
    "numeroEvaluacion" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "tipo" "TipoEvaluacion" NOT NULL,
    "puntuacionMaxima" DECIMAL(5,2) NOT NULL DEFAULT 20.00,
    "puntuacionMinimaAprobacion" DECIMAL(5,2) NOT NULL DEFAULT 14.00,
    "duracionMinutos" INTEGER NOT NULL DEFAULT 60,
    "intentosPermitidos" INTEGER NOT NULL DEFAULT 1,
    "fechaDisponible" TIMESTAMP(3),
    "fechaCierre" TIMESTAMP(3),
    "instrucciones" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Evaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PreguntaEvaluacion" (
    "id" SERIAL NOT NULL,
    "evaluacionId" INTEGER NOT NULL,
    "pregunta" TEXT NOT NULL,
    "tipoPregunta" "TipoPregunta" NOT NULL,
    "opciones" JSONB,
    "respuestaCorrecta" TEXT,
    "puntos" DECIMAL(5,2) NOT NULL,
    "orden" INTEGER NOT NULL,
    "retroalimentacion" TEXT,

    CONSTRAINT "PreguntaEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InscripcionCurso" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "matriculaId" INTEGER NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "fechaInscripcion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "montoCurso" DECIMAL(10,2) NOT NULL DEFAULT 80.00,
    "estadoPago" "EstadoPago" NOT NULL DEFAULT 'pendiente',
    "metodoPago" "MetodoPago",
    "referenciaPago" TEXT,
    "fechaPago" TIMESTAMP(3),
    "estadoCurso" "EstadoCurso" NOT NULL DEFAULT 'no_iniciado',
    "progresoPorcentaje" INTEGER NOT NULL DEFAULT 0,
    "calificacionFinal" DECIMAL(5,2),
    "aprobado" BOOLEAN NOT NULL DEFAULT false,
    "fechaInicio" TIMESTAMP(3),
    "fechaFinalizacion" TIMESTAMP(3),

    CONSTRAINT "InscripcionCurso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgresoContenido" (
    "id" SERIAL NOT NULL,
    "inscripcionCursoId" INTEGER NOT NULL,
    "contenidoId" INTEGER NOT NULL,
    "completado" BOOLEAN NOT NULL DEFAULT false,
    "porcentajeVisto" INTEGER NOT NULL DEFAULT 0,
    "tiempoDedicadoMinutos" INTEGER NOT NULL DEFAULT 0,
    "fechaInicio" TIMESTAMP(3),
    "fechaCompletado" TIMESTAMP(3),
    "ultimaActualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProgresoContenido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResultadoEvaluacion" (
    "id" SERIAL NOT NULL,
    "inscripcionCursoId" INTEGER NOT NULL,
    "evaluacionId" INTEGER NOT NULL,
    "intentoNumero" INTEGER NOT NULL DEFAULT 1,
    "puntuacionObtenida" DECIMAL(5,2),
    "porcentaje" DECIMAL(5,2),
    "aprobado" BOOLEAN,
    "respuestas" JSONB,
    "fechaInicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaFinalizacion" TIMESTAMP(3),
    "tiempoEmpleadoMinutos" INTEGER,
    "calificado" BOOLEAN NOT NULL DEFAULT false,
    "calificadoPorId" INTEGER,
    "fechaCalificacion" TIMESTAMP(3),
    "retroalimentacionProfesor" TEXT,

    CONSTRAINT "ResultadoEvaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certificado" (
    "id" SERIAL NOT NULL,
    "codigoCertificado" TEXT NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "matriculaId" INTEGER NOT NULL,
    "fechaEmision" TIMESTAMP(3) NOT NULL,
    "totalCursosCompletados" INTEGER NOT NULL DEFAULT 12,
    "promedioGeneral" DECIMAL(5,2),
    "totalHorasCertificadas" INTEGER,
    "urlCertificado" TEXT,
    "hashVerificacion" TEXT,
    "verificado" BOOLEAN NOT NULL DEFAULT true,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Certificado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pago" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "tipoPago" "TipoPago" NOT NULL,
    "idReferencia" INTEGER NOT NULL,
    "codigoTransaccion" TEXT NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "comision" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "montoTotal" DECIMAL(10,2) NOT NULL,
    "metodoPago" "MetodoPago" NOT NULL,
    "estado" "EstadoPagoTransaccion" NOT NULL DEFAULT 'pendiente',
    "comprobanteUrl" TEXT,
    "numeroOperacion" TEXT,
    "fechaOperacion" TIMESTAMP(3),
    "paymentIntentId" TEXT,
    "checkoutSessionId" TEXT,
    "referenciaExterna" TEXT,
    "webhookData" JSONB,
    "validadoPorId" INTEGER,
    "fechaValidacion" TIMESTAMP(3),
    "razonRechazo" TEXT,
    "detallesPago" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "fechaPago" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaExpiracion" TIMESTAMP(3),

    CONSTRAINT "Pago_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConfiguracionPago" (
    "id" SERIAL NOT NULL,
    "metodoPago" "MetodoPago" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "nombreTitular" TEXT,
    "numeroCuenta" TEXT,
    "nombreBanco" TEXT,
    "tipoCuenta" TEXT,
    "numeroCelular" TEXT,
    "publicKey" TEXT,
    "secretKey" TEXT,
    "webhookSecret" TEXT,
    "comisionPorcentaje" DECIMAL(5,2),
    "comisionFija" DECIMAL(10,2),
    "config" JSONB,
    "instrucciones" TEXT,
    "fechaActualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConfiguracionPago_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notificacion" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "tipo" "TipoNotificacion" NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensaje" TEXT,
    "urlAccion" TEXT,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaLectura" TIMESTAMP(3),

    CONSTRAINT "Notificacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Configuracion" (
    "id" SERIAL NOT NULL,
    "clave" TEXT NOT NULL,
    "valor" TEXT,
    "descripcion" TEXT,
    "fechaActualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Configuracion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_dni_key" ON "Usuario"("dni");

-- CreateIndex
CREATE INDEX "Usuario_email_idx" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Usuario_dni_idx" ON "Usuario"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "Matricula_codigoMatricula_key" ON "Matricula"("codigoMatricula");

-- CreateIndex
CREATE INDEX "Matricula_usuarioId_idx" ON "Matricula"("usuarioId");

-- CreateIndex
CREATE INDEX "Matricula_codigoMatricula_idx" ON "Matricula"("codigoMatricula");

-- CreateIndex
CREATE UNIQUE INDEX "Curso_codigoCurso_key" ON "Curso"("codigoCurso");

-- CreateIndex
CREATE UNIQUE INDEX "Curso_numeroOrden_esCurricular_key" ON "Curso"("numeroOrden", "esCurricular");

-- CreateIndex
CREATE UNIQUE INDEX "ProfesorCurso_cursoId_profesorId_key" ON "ProfesorCurso"("cursoId", "profesorId");

-- CreateIndex
CREATE UNIQUE INDEX "Unidad_cursoId_numeroUnidad_key" ON "Unidad"("cursoId", "numeroUnidad");

-- CreateIndex
CREATE INDEX "Contenido_unidadId_idx" ON "Contenido"("unidadId");

-- CreateIndex
CREATE INDEX "Contenido_driveFileId_idx" ON "Contenido"("driveFileId");

-- CreateIndex
CREATE INDEX "ClaseZoom_fechaHoraInicio_idx" ON "ClaseZoom"("fechaHoraInicio");

-- CreateIndex
CREATE INDEX "InscripcionCurso_estadoCurso_idx" ON "InscripcionCurso"("estadoCurso");

-- CreateIndex
CREATE UNIQUE INDEX "InscripcionCurso_usuarioId_cursoId_key" ON "InscripcionCurso"("usuarioId", "cursoId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgresoContenido_inscripcionCursoId_contenidoId_key" ON "ProgresoContenido"("inscripcionCursoId", "contenidoId");

-- CreateIndex
CREATE UNIQUE INDEX "Certificado_codigoCertificado_key" ON "Certificado"("codigoCertificado");

-- CreateIndex
CREATE UNIQUE INDEX "Certificado_hashVerificacion_key" ON "Certificado"("hashVerificacion");

-- CreateIndex
CREATE UNIQUE INDEX "Pago_codigoTransaccion_key" ON "Pago"("codigoTransaccion");

-- CreateIndex
CREATE INDEX "Pago_usuarioId_idx" ON "Pago"("usuarioId");

-- CreateIndex
CREATE INDEX "Pago_estado_idx" ON "Pago"("estado");

-- CreateIndex
CREATE INDEX "Pago_metodoPago_idx" ON "Pago"("metodoPago");

-- CreateIndex
CREATE INDEX "Pago_fechaPago_idx" ON "Pago"("fechaPago");

-- CreateIndex
CREATE UNIQUE INDEX "ConfiguracionPago_metodoPago_key" ON "ConfiguracionPago"("metodoPago");

-- CreateIndex
CREATE INDEX "Notificacion_usuarioId_leida_idx" ON "Notificacion"("usuarioId", "leida");

-- CreateIndex
CREATE UNIQUE INDEX "Configuracion_clave_key" ON "Configuracion"("clave");

-- AddForeignKey
ALTER TABLE "Matricula" ADD CONSTRAINT "Matricula_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfesorCurso" ADD CONSTRAINT "ProfesorCurso_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfesorCurso" ADD CONSTRAINT "ProfesorCurso_profesorId_fkey" FOREIGN KEY ("profesorId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Unidad" ADD CONSTRAINT "Unidad_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contenido" ADD CONSTRAINT "Contenido_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "Unidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contenido" ADD CONSTRAINT "Contenido_subidoPorId_fkey" FOREIGN KEY ("subidoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClaseZoom" ADD CONSTRAINT "ClaseZoom_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClaseZoom" ADD CONSTRAINT "ClaseZoom_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "Unidad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluacion" ADD CONSTRAINT "Evaluacion_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluacion" ADD CONSTRAINT "Evaluacion_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "Unidad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreguntaEvaluacion" ADD CONSTRAINT "PreguntaEvaluacion_evaluacionId_fkey" FOREIGN KEY ("evaluacionId") REFERENCES "Evaluacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InscripcionCurso" ADD CONSTRAINT "InscripcionCurso_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InscripcionCurso" ADD CONSTRAINT "InscripcionCurso_matriculaId_fkey" FOREIGN KEY ("matriculaId") REFERENCES "Matricula"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InscripcionCurso" ADD CONSTRAINT "InscripcionCurso_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgresoContenido" ADD CONSTRAINT "ProgresoContenido_inscripcionCursoId_fkey" FOREIGN KEY ("inscripcionCursoId") REFERENCES "InscripcionCurso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgresoContenido" ADD CONSTRAINT "ProgresoContenido_contenidoId_fkey" FOREIGN KEY ("contenidoId") REFERENCES "Contenido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultadoEvaluacion" ADD CONSTRAINT "ResultadoEvaluacion_inscripcionCursoId_fkey" FOREIGN KEY ("inscripcionCursoId") REFERENCES "InscripcionCurso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultadoEvaluacion" ADD CONSTRAINT "ResultadoEvaluacion_evaluacionId_fkey" FOREIGN KEY ("evaluacionId") REFERENCES "Evaluacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultadoEvaluacion" ADD CONSTRAINT "ResultadoEvaluacion_calificadoPorId_fkey" FOREIGN KEY ("calificadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificado" ADD CONSTRAINT "Certificado_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificado" ADD CONSTRAINT "Certificado_matriculaId_fkey" FOREIGN KEY ("matriculaId") REFERENCES "Matricula"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_validadoPorId_fkey" FOREIGN KEY ("validadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
