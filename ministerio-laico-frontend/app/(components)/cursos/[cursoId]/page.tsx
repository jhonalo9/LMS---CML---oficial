'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/app/src/lib/store/authStore';
import { cursosService } from '@/app/src/lib/api/cursosService';
import { contenidosService } from '@/app/src/lib/api/contenidosService';
import { evaluacionesService } from '@/app/src/lib/api/evaluacionesService';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import EstudianteSidebar from '@/app/(components)/EstudianteSidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';

import FullScreenLoading from '@/app/(components)/FullScreenLoading';
import {
  BookOpen, FileText, FileQuestion, Award, Video,
  Download, PlayCircle, CheckCircle, Calendar,
  ChevronRight, Clock, BarChart3, Users, FileArchive,
  XCircle,
  AlertCircle,
  ClipboardList,
  Eye,
  Upload,
  UserCheck
} from 'lucide-react';
import Link from 'next/link';
import { Actividad, AsistenciaEstudiante, Entrega, NotasResponse } from '@/app/src/types';
import { estudianteActividadesService, estudianteAsistenciaService } from '@/app/src/lib/api/estudianteService';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function CursoDetallePage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const cursoId = parseInt(params.cursoId as string);
  
  const [curso, setCurso] = useState<any>(null);
  const [unidades, setUnidades] = useState<any[]>([]);
  const [contenidos, setContenidos] = useState<any[]>([]);
  const [evaluaciones, setEvaluaciones] = useState<any[]>([]);
  const [clasesZoom, setClasesZoom] = useState<any[]>([]);
  const [notas, setNotas] = useState<NotasResponse | null>(null);

  // Arriba, junto a los demás estados
const [evaluacionSeleccionada, setEvaluacionSeleccionada] = useState<number | null>(null);


  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('contenido');
  const [unidadesExpandidas, setUnidadesExpandidas] = useState<number[]>([]);




   // Estados para Actividades
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [misEntregas, setMisEntregas] = useState<Entrega[]>([]);
  const [selectedActividad, setSelectedActividad] = useState<Actividad | null>(null);
  const [showEntregaModal, setShowEntregaModal] = useState(false);
  const [showDetalleModal, setShowDetalleModal] = useState(false);
  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);
  const [comentario, setComentario] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  
  // Estados para Asistencia
  const [asistencia, setAsistencia] = useState<AsistenciaEstudiante | null>(null);
  const [showHistorial, setShowHistorial] = useState(false);



  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    loadCursoData();
  }, [cursoId, isAuthenticated]);

  const loadCursoData = async () => {
  try {
    setLoading(true);
    
    // Obtener curso
    const cursoRes = await cursosService.getCurso(cursoId);
    if (cursoRes.success) {
      setCurso(cursoRes.data);
    }

    // Obtener unidades
    const unidadesRes = await cursosService.getUnidadesCurso(cursoId);
    if (unidadesRes.success) {
      setUnidades(unidadesRes.data || []);
    }

    // Obtener evaluaciones
    const evalRes = await evaluacionesService.getEvaluacionesCurso(cursoId);
    if (evalRes.success) {
      setEvaluaciones(evalRes.data || []);
    }

    // Obtener notas del curso
    const notasRes = await evaluacionesService.getNotasCurso(cursoId);
    if (notasRes.success) {
      setNotas(notasRes.data);
    }

    // Obtener clases Zoom
    const zoomRes = await cursosService.getClasesZoom(cursoId);
    if (zoomRes.success) {
      setClasesZoom(zoomRes.data || []);
    }


    // Obtener actividades
      await cargarActividades();
      
      // Obtener asistencia
      await cargarAsistencia();


  } catch (error) {
    console.error('Error cargando datos del curso:', error);
  } finally {
    setLoading(false);
  }


  function RendirEvaluacionModal({
  evaluacionId,
  onClose,
  onCompletado,
}: {
  evaluacionId: number;
  onClose: () => void;
  onCompletado: () => void;
}) {
  const [evaluacion, setEvaluacion] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [respuestas, setRespuestas] = useState<Record<number, string>>({});
  const [comentarioEstudiante, setComentarioEstudiante] = useState('');
  const [archivos, setArchivos] = useState<File[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [inicioTimestamp] = useState(Date.now());

  useEffect(() => {
    cargarEvaluacion();
  }, []);

  const cargarEvaluacion = async () => {
    try {
      setLoading(true);
      const res = await evaluacionesService.getEvaluacion(evaluacionId);
      if (res.success) {
        setEvaluacion(res.data);
      }
    } catch (error) {
      console.error('Error cargando evaluación:', error);
      alert('No se pudo cargar la evaluación');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleRespuesta = (preguntaId: number, valor: string) => {
    setRespuestas((prev) => ({ ...prev, [preguntaId]: valor }));
  };

  const handleEnviar = async () => {
    if (!evaluacion) return;

    // Validar preguntas cerradas respondidas (opcional, no bloqueante para desarrollo)
    const preguntasSinResponder = (evaluacion.preguntas || []).filter(
      (p: any) => !respuestas[p.id]?.trim()
    );
    if (preguntasSinResponder.length > 0) {
      const continuar = confirm(
        `Tienes ${preguntasSinResponder.length} pregunta(s) sin responder. ¿Deseas enviar de todos modos?`
      );
      if (!continuar) return;
    }

    try {
      setEnviando(true);
      const tiempoEmpleadoMinutos = Math.round((Date.now() - inicioTimestamp) / 60000);

      const res = await evaluacionesService.enviarRespuestas(
        evaluacionId,
        respuestas,
        tiempoEmpleadoMinutos,
        comentarioEstudiante || undefined,
        archivos
      );

      if (res.success) {
        alert('¡Evaluación enviada exitosamente!');
        onCompletado();
        onClose();
      } else {
        alert(res.message || 'Error al enviar la evaluación');
      }
    } catch (error) {
      console.error('Error enviando evaluación:', error);
      alert('Error al enviar la evaluación. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileQuestion className="h-5 w-5 text-purple-600" />
            {loading ? 'Cargando...' : evaluacion?.titulo}
          </DialogTitle>
          {evaluacion?.descripcion && (
            <DialogDescription>{evaluacion.descripcion}</DialogDescription>
          )}
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : (
          <div className="space-y-5 py-2">
            {/* Instrucciones en texto libre (si el profesor las puso ahí) */}
            {evaluacion?.instrucciones && (
              <div className="bg-gray-50 border rounded-lg p-4">
                <p className="text-sm font-medium text-gray-700 mb-1">Instrucciones</p>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{evaluacion.instrucciones}</p>
              </div>
            )}

            {/* Archivos del examen que subió el profesor */}
            {evaluacion?.archivos?.length > 0 && (
              <div>
                <Label className="text-xs text-gray-500">Material del examen</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {evaluacion.archivos.map((a: any) => (
                    
                     <a key={a.id}
                      href={a.enlaces?.ver || a.urlArchivo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-blue-50 border border-blue-200 text-blue-700 px-2 py-1 rounded flex items-center gap-1 hover:bg-blue-100"
                    >
                      <FileText className="h-3 w-3" /> {a.nombre}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Preguntas interactivas */}
            {evaluacion?.preguntas?.length > 0 && (
              <div className="space-y-4">
                {evaluacion.preguntas.map((p: any, idx: number) => (
                  <div key={p.id} className="border rounded-lg p-4">
                    <p className="font-medium text-gray-800 mb-3">
                      {idx + 1}. {p.pregunta}
                      <span className="text-xs text-gray-400 ml-2">({p.puntos} pts)</span>
                    </p>

                    {p.tipoPregunta === 'multiple_choice' && Array.isArray(p.opciones) && (
                      <div className="space-y-2">
                        {p.opciones.map((op: string, i: number) => (
                          <label key={i} className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="radio"
                              name={`pregunta-${p.id}`}
                              checked={respuestas[p.id] === op}
                              onChange={() => handleRespuesta(p.id, op)}
                            />
                            {op}
                          </label>
                        ))}
                      </div>
                    )}

                    {p.tipoPregunta === 'verdadero_falso' && (
                      <div className="flex gap-4">
                        {['verdadero', 'falso'].map((op) => (
                          <label key={op} className="flex items-center gap-2 text-sm cursor-pointer capitalize">
                            <input
                              type="radio"
                              name={`pregunta-${p.id}`}
                              checked={respuestas[p.id] === op}
                              onChange={() => handleRespuesta(p.id, op)}
                            />
                            {op}
                          </label>
                        ))}
                      </div>
                    )}

                    {(p.tipoPregunta === 'desarrollo' || p.tipoPregunta === 'completar') && (
                      <Textarea
                        value={respuestas[p.id] || ''}
                        onChange={(e) => handleRespuesta(p.id, e.target.value)}
                        placeholder="Escribe tu respuesta..."
                        rows={p.tipoPregunta === 'desarrollo' ? 4 : 2}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Comentario opcional */}
            <div>
              <Label>Comentario para el profesor (opcional)</Label>
              <Textarea
                value={comentarioEstudiante}
                onChange={(e) => setComentarioEstudiante(e.target.value)}
                placeholder="Ej: Profesor, adjunto mi desarrollo completo en el archivo..."
                rows={3}
              />
            </div>

            {/* Archivos opcionales */}
            <div>
              <Label>Adjuntar archivos (opcional)</Label>
              <Input
                type="file"
                multiple
                onChange={(e) => setArchivos(Array.from(e.target.files || []))}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
              />
              {archivos.length > 0 && (
                <ul className="text-xs text-gray-500 mt-1 space-y-0.5">
                  {archivos.map((f, i) => <li key={i}>📎 {f.name}</li>)}
                </ul>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button onClick={handleEnviar} disabled={enviando || loading}>
            {enviando ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Enviando...
              </>
            ) : (
              'Enviar Evaluación'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
      {evaluacionSeleccionada && (
  <RendirEvaluacionModal
    evaluacionId={evaluacionSeleccionada}
    onClose={() => setEvaluacionSeleccionada(null)}
    onCompletado={() => {
      // Recargar notas y evaluaciones tras enviar
      loadCursoData();
    }}
  />
)}
    </Dialog>

    
  );
}


  
};






 const cargarActividades = async () => {
    try {
      const response = await estudianteActividadesService.listarActividadesCurso(cursoId);
      const data = response?.data || [];
      setActividades(Array.isArray(data) ? data : []);
      
      // Cargar mis entregas
      const entregasRes = await estudianteActividadesService.obtenerMisEntregas(cursoId);
      const entregasData = entregasRes?.data || [];
      setMisEntregas(Array.isArray(entregasData) ? entregasData : []);
    } catch (error) {
      console.error('Error cargando actividades:', error);
      setActividades([]);
      setMisEntregas([]);
    }
  };

  const cargarAsistencia = async () => {
    try {
      const response = await estudianteAsistenciaService.obtenerMiAsistencia(cursoId);
      const data = response?.data || null;
      setAsistencia(data);
    } catch (error) {
      console.error('Error cargando asistencia:', error);
      setAsistencia(null);
    }
  };



  const loadContenidosUnidad = async (unidadId: number) => {
    try {
      const res = await contenidosService.getContenidosUnidad(unidadId);
      if (res.success) {
        setContenidos(prev => ({
          ...prev,
          [unidadId]: res.data
        }));
      }
    } catch (error) {
      console.error('Error cargando contenidos:', error);
    }
  };

  const toggleUnidad = async (unidadId: number) => {
    if (unidadesExpandidas.includes(unidadId)) {
      setUnidadesExpandidas(prev => prev.filter(id => id !== unidadId));
    } else {
      setUnidadesExpandidas(prev => [...prev, unidadId]);
      if (!contenidos[unidadId]) {
        await loadContenidosUnidad(unidadId);
      }
    }
  };


   const getEstadoEntrega = (actividadId: number) => {
    return misEntregas.find(e => e.actividadId === actividadId);
  };


  const getIconoTipoActividad = (tipo: string) => {
    const icons = {
      tarea: '📝',
      cuestionario: '📋',
      foro: '💬',
      proyecto: '📊'
    };
    return icons[tipo as keyof typeof icons] || '📄';
  };

  const getColorEstadoEntrega = (estado: string) => {
    const colors = {
      entregado: 'bg-yellow-100 text-yellow-700',
      calificado: 'bg-green-100 text-green-700',
      atrasado: 'bg-red-100 text-red-700'
    };
    return colors[estado as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const handleEntregarActividad = async () => {
    if (!selectedActividad) return;
    if (!archivoSeleccionado) {
      alert('Por favor selecciona un archivo para entregar');
      return;
    }

    try {
      setSubiendo(true);
      const formData = new FormData();
      formData.append('archivo', archivoSeleccionado);
      if (comentario) {
        formData.append('comentario', comentario);
      }

      await estudianteActividadesService.entregarActividad(selectedActividad.id, formData);
      
      // Recargar datos
      await cargarActividades();
      
      setShowEntregaModal(false);
      setArchivoSeleccionado(null);
      setComentario('');
      
      alert('¡Actividad entregada exitosamente!');
    } catch (error) {
      console.error('Error entregando actividad:', error);
      alert('Error al entregar la actividad. Por favor intenta nuevamente.');
    } finally {
      setSubiendo(false);
    }
  };


   const getEstadoColorAsistencia = (estado: string) => {
    const colors = {
      presente: 'bg-green-100 text-green-700',
      ausente: 'bg-red-100 text-red-700',
      justificado: 'bg-yellow-100 text-yellow-700',
      tardanza: 'bg-orange-100 text-orange-700'
    };
    return colors[estado as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };


  const getEstadoIconAsistencia = (estado: string) => {
    const icons = {
      presente: <CheckCircle className="h-4 w-4 text-green-600" />,
      ausente: <XCircle className="h-4 w-4 text-red-600" />,
      justificado: <AlertCircle className="h-4 w-4 text-yellow-600" />,
      tardanza: <Clock className="h-4 w-4 text-orange-600" />
    };
    return icons[estado as keyof typeof icons] || null;
  };


  const getIconoTipoContenido = (tipo: string) => {
    switch (tipo) {
      case 'video':
      case 'video_zoom': return <PlayCircle className="h-4 w-4 text-red-500" />;
      case 'pdf': return <FileText className="h-4 w-4 text-red-600" />;
      case 'diapositiva': return <FileArchive className="h-4 w-4 text-orange-500" />;
      default: return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <FullScreenLoading />;
  }

  if (!curso) {
    return (
      <div className="min-h-screen bg-gray-50 md:pl-64 flex items-center justify-center">
        <EstudianteSidebar />
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Curso no encontrado</h2>
            
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 md:pl-50">
      <EstudianteSidebar />
      {/* Header del Curso */}
      <div className="bg-gradient-to-r from-green-600 to-yellow-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-8 py-4">
          
          
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">{curso.nombre}</h1>
              <p className="mt-2 text-purple-100">{curso.descripcion}</p>
              <div className="flex items-center gap-4 mt-4">
                <Badge variant="secondary" className="bg-purple-500">
                  Código: {curso.codigoCurso}
                </Badge>
                <Badge variant="outline" className="text-white border-white">
                  {curso.duracionSemanas} semanas
                </Badge>
                <Badge variant="outline" className="text-white border-white">
                  {unidades.length} unidades
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pestañas Principales */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="silabo">Silabo</TabsTrigger>
            <TabsTrigger value="contenido">Contenido</TabsTrigger>
            <TabsTrigger value="evaluaciones">Evaluaciones</TabsTrigger>
            <TabsTrigger value="notas">Notas</TabsTrigger>
            <TabsTrigger value="zoom">Zoom</TabsTrigger>
          </TabsList>

          {/* Pestaña: SILABO */}
          <TabsContent value="silabo" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Documentación del Curso
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-bold text-lg mb-2">Descripción General</h3>
                  <p className="text-gray-600">{curso.descripcion}</p>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Objetivos del Curso</h3>
                  <ul className="list-disc pl-5 text-gray-600 space-y-1">
                    {curso.objetivos ? (
                      curso.objetivos.split('\n').map((obj: string, idx: number) => (
                        <li key={idx}>{obj}</li>
                      ))
                    ) : (
                      <li>Objetivos no especificados</li>
                    )}
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-2">Información del Curso</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Código</p>
                      <p className="font-medium">{curso.codigoCurso}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Duración</p>
                      <p className="font-medium">{curso.duracionSemanas} semanas</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Precio</p>
                      <p className="font-medium">S/ {curso.precio}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tipo</p>
                      <p className="font-medium">{curso.esCurricular ? 'Curricular' : 'Electivo'}</p>
                    </div>
                  </div>
                </div>

                {curso.silaboUrl && (
                  <div>
                    <h3 className="font-bold text-lg mb-3">Documentos</h3>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-8 w-8 text-red-500" />
                        <div>
                          <p className="font-medium">Sílabo del Curso</p>
                          <p className="text-sm text-gray-500">Documento oficial</p>
                        </div>
                      </div>
                      <Button size="sm" asChild>
                        <a href={curso.silaboUrl} target="_blank" rel="noopener noreferrer">
                          <Download className="h-4 w-4 mr-2" />
                          Descargar
                        </a>
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pestaña: CONTENIDO */}
          <TabsContent value="contenido" className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Unidades del Curso</h2>
              <Badge variant="outline">
                {unidades.length} unidades
              </Badge>
            </div>

            {unidades.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Este curso aún no tiene unidades publicadas</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {unidades.sort((a, b) => a.orden - b.orden).map((unidad) => (
                  <Card key={unidad.id} className="overflow-hidden">
                    <div 
                      className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleUnidad(unidad.id)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <span className="font-bold text-2xl text-purple-600">
                              {unidad.numeroUnidad}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{unidad.titulo}</h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {unidad.descripcion || 'Sin descripción'}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className={`h-5 w-5 transition-transform ${
                          unidadesExpandidas.includes(unidad.id) ? 'rotate-90' : ''
                        }`} />
                      </div>
                    </div>

                    {/* Contenidos Expandidos */}
                    {unidadesExpandidas.includes(unidad.id) && (
                      <div className="border-t bg-gray-50">
                        <div className="p-6">
                          <div className="mb-4 flex items-center justify-between">
                            <h4 className="font-bold">Contenido de la Unidad</h4>
                            <Badge variant="secondary">
                              {contenidos[unidad.id]?.length || 0} recursos
                            </Badge>
                          </div>
                          
                          {contenidos[unidad.id] ? (
                            <div className="space-y-3">
                              {contenidos[unidad.id].map((contenido: any) => (
                                <div key={contenido.id} className="flex items-center justify-between p-4 bg-white border rounded-lg">
                                  <div className="flex items-center gap-3">
                                    {getIconoTipoContenido(contenido.tipoContenido)}
                                    <div>
                                      <p className="font-medium">{contenido.titulo}</p>
                                      <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <span className="capitalize">{contenido.tipoContenido}</span>
                                        {contenido.duracionMinutos > 0 && (
                                          <>
                                            <span>•</span>
                                            <Clock className="h-3 w-3" />
                                            <span>{contenido.duracionMinutos} min</span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline" asChild>
                                      <a href={contenido.urlArchivo} target="_blank" rel="noopener noreferrer">
                                        <PlayCircle className="h-4 w-4 mr-1" />
                                        Ver
                                      </a>
                                    </Button>
                                    <Button size="sm">
                                      <CheckCircle className="h-4 w-4 mr-1" />
                                      Completar
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-6">
                              <p className="text-gray-500">Cargando contenido...</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Pestaña: EVALUACIONES */}
          <TabsContent value="evaluaciones" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Evaluaciones Activas */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileQuestion className="h-5 w-5" />
                    Evaluaciones del Curso
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {evaluaciones.length === 0 ? (
                      <p className="text-center text-gray-500 py-4">
                        No hay evaluaciones programadas
                      </p>
                    ) : (
                      evaluaciones.map((evalItem) => (
                        <div key={evalItem.id} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-bold text-lg">{evalItem.titulo}</h4>
                              <p className="text-sm text-gray-500">{evalItem.descripcion}</p>
                            </div>
                            <Badge variant={
                              evalItem.tipo === 'examen_final' ? 'destructive' : 'secondary'
                            }>
                              {evalItem.tipo === 'examen_final' ? 'Examen Final' : 'Unidad'}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-gray-500">Puntuación</p>
                              <p className="font-medium">{evalItem.puntuacionMaxima} pts</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Duración</p>
                              <p className="font-medium">{evalItem.duracionMinutos} min</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Intentos</p>
                              <p className="font-medium">{evalItem.intentosPermitidos}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Estado</p>
                              <Badge variant={evalItem.activa ? 'default' : 'outline'}>
                                {evalItem.activa ? 'Disponible' : 'Cerrada'}
                              </Badge>
                            </div>
                          </div>

                          <Button
                            className="w-full"
                            onClick={() => setEvaluacionSeleccionada(evalItem.id)}
                          >
                            {evalItem.activa ? 'Comenzar Evaluación' : 'Ver Resultados'}
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Estadísticas */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Estadísticas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-gray-500">Promedio General</p>
                    <p className="text-3xl font-bold text-purple-600">17.5</p>
                    <p className="text-sm text-gray-500">/20.0</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Evaluaciones Realizadas</span>
                        <span>2/4</span>
                      </div>
                      <Progress value={50} />
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Aprobación</span>
                        <span>100%</span>
                      </div>
                      <Progress value={100} className="bg-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>


          <TabsContent value="actividades" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5" />
                  Actividades del Curso
                </CardTitle>
                <CardDescription>
                  Realiza y entrega tus actividades a tiempo
                </CardDescription>
              </CardHeader>
              <CardContent>
                {actividades.length === 0 ? (
                  <div className="text-center py-12">
                    <ClipboardList className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No hay actividades disponibles para este curso</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {actividades.map((actividad) => {
                      const entrega = getEstadoEntrega(actividad.id);
                      const estaVencida = actividad.fechaLimite && new Date(actividad.fechaLimite) < new Date();
                      
                      return (
                        <div key={actividad.id} className="border rounded-lg p-4 hover:shadow-md transition">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-lg">{getIconoTipoActividad(actividad.tipo)}</span>
                                <h4 className="font-semibold text-gray-800">{actividad.titulo}</h4>
                                <Badge variant="outline" className="text-xs">
                                  {actividad.tipo}
                                </Badge>
                                {actividad.unidad && (
                                  <span className="text-xs text-gray-400">
                                    Unidad {actividad.unidad.numeroUnidad}
                                  </span>
                                )}
                              </div>
                              
                              {actividad.descripcion && (
                                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                  {actividad.descripcion}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-400">
                                {actividad.fechaLimite && (
                                  <span className={`flex items-center gap-1 ${estaVencida ? 'text-red-500' : ''}`}>
                                    <Calendar className="h-3 w-3" />
                                    Límite: {new Date(actividad.fechaLimite).toLocaleDateString()}
                                    {estaVencida && ' (Vencida)'}
                                  </span>
                                )}
                                {actividad.puntuacionMaxima && (
                                  <span className="flex items-center gap-1">
                                    ⭐ Máx: {actividad.puntuacionMaxima} pts
                                  </span>
                                )}
                              </div>

                              {/* Estado de entrega */}
                              {entrega && (
                                <div className="flex items-center gap-2 mt-2">
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${getColorEstadoEntrega(entrega.estado)}`}>
                                    {entrega.estado.charAt(0).toUpperCase() + entrega.estado.slice(1)}
                                  </span>
                                  {entrega.calificacion !== undefined && entrega.calificacion !== null && (
                                    <span className="text-xs font-medium text-green-600">
                                      Calificación: {entrega.calificacion}/{actividad.puntuacionMaxima || 100}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedActividad(actividad);
                                  setShowDetalleModal(true);
                                }}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                Ver
                              </Button>

                              {(!entrega || (entrega.estado === 'atrasado' && !estaVencida)) && (
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => {
                                    setSelectedActividad(actividad);
                                    setArchivoSeleccionado(null);
                                    setComentario('');
                                    setShowEntregaModal(true);
                                  }}
                                  disabled={estaVencida || false}
                                >
                                  <Upload className="h-4 w-4 mr-1" />
                                  Entregar
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>




        
            <TabsContent value="notas" className="space-y-6">
            <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Historial de Calificaciones
                </CardTitle>
                <CardDescription>
                    {notas?.estadisticas?.evaluacionesRealizadas || 0} de {notas?.estadisticas?.totalEvaluaciones || 0} evaluaciones realizadas
                </CardDescription>
                </CardHeader>
                <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full">
                    <thead>
                        <tr className="border-b">
                        <th className="text-left py-3 px-4">Evaluación</th>
                        <th className="text-left py-3 px-4">Unidad</th>
                        <th className="text-left py-3 px-4">Puntaje</th>
                        <th className="text-left py-3 px-4">Estado</th>
                        <th className="text-left py-3 px-4">Fecha</th>
                        <th className="text-left py-3 px-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {notas?.notas?.map((nota: any) => (
                        <tr key={nota.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-4">
                            <div>
                                <p className="font-medium">{nota.evaluacion}</p>
                                <p className="text-sm text-gray-500 capitalize">
                                {nota.tipo === 'examen_final' ? 'Examen Final' : 'Evaluación de Unidad'}
                                </p>
                            </div>
                            </td>
                            <td className="py-3 px-4">
                            {nota.unidad}
                            </td>
                            <td className="py-3 px-4">
                            <div className="text-center">
                                {nota.puntajeObtenido !== null ? (
                                <>
                                    <p className={`text-2xl font-bold ${
                                    nota.aprobado ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                    {nota.puntajeObtenido}
                                    </p>
                                    <p className="text-sm text-gray-500">/ {nota.puntajeMaximo}</p>
                                    <p className="text-xs text-gray-500">
                                    ({nota.porcentaje}%)
                                    </p>
                                </>
                                ) : (
                                <p className="text-gray-400">No realizado</p>
                                )}
                            </div>
                            </td>
                            <td className="py-3 px-4">
                            <Badge variant={
                                nota.estado === 'calificado' 
                                ? (nota.aprobado ? 'default' : 'destructive')
                                : nota.estado === 'pendiente'
                                ? 'secondary'
                                : 'outline'
                            }>
                                {nota.estado === 'calificado' 
                                ? (nota.aprobado ? 'Aprobado' : 'Desaprobado')
                                : nota.estado === 'pendiente'
                                ? 'Pendiente calificación'
                                : 'No realizado'
                                }
                            </Badge>
                            </td>
                            <td className="py-3 px-4">
                            {nota.fecha ? formatDate(nota.fecha) : '--'}
                            </td>
                            <td className="py-3 px-4">
                            {nota.puntajeObtenido !== null && (
                                <Button size="sm" variant="outline">
                                Ver Detalles
                                </Button>
                            )}
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>

                {/* Resumen de Notas */}
                {notas?.estadisticas && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-bold mb-3">Resumen de Notas</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-3 bg-white rounded border">
                        <p className="text-sm text-gray-500">Promedio</p>
                        <p className="text-2xl font-bold">
                            {notas.estadisticas.promedio.toFixed(1)}
                        </p>
                        </div>
                        <div className="text-center p-3 bg-white rounded border">
                        <p className="text-sm text-gray-500">Más Alta</p>
                        <p className="text-2xl font-bold text-green-600">
                            {notas.estadisticas.puntajeMaximo}
                        </p>
                        </div>
                        <div className="text-center p-3 bg-white rounded border">
                        <p className="text-sm text-gray-500">Más Baja</p>
                        <p className="text-2xl font-bold text-red-600">
                            {notas.estadisticas.puntajeMinimo}
                        </p>
                        </div>
                        <div className="text-center p-3 bg-white rounded border">
                        <p className="text-sm text-gray-500">Aprobación</p>
                        <p className="text-2xl font-bold text-green-600">
                            {notas.estadisticas.tasaAprobacion}%
                        </p>
                        </div>
                    </div>

                    {/* Gráfico de progreso */}
                    <div className="mt-4 grid grid-cols-2 gap-4">
                        <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span>Evaluaciones Realizadas</span>
                            <span>{notas.estadisticas.evaluacionesRealizadas}/{notas.estadisticas.totalEvaluaciones}</span>
                        </div>
                        <Progress value={
                            (notas.estadisticas.evaluacionesRealizadas / notas.estadisticas.totalEvaluaciones) * 100
                        } />
                        </div>
                        <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span>Tasa de Aprobación</span>
                            <span>{notas.estadisticas.aprobadas}/{notas.estadisticas.evaluacionesRealizadas}</span>
                        </div>
                        <Progress value={notas.estadisticas.tasaAprobacion} className="bg-green-500" />
                        </div>
                    </div>
                    </div>
                )}
                </CardContent>
            </Card>

            {/* Panel de detalle de evaluación (opcional) */}
            {notas?.resultadosCompletos && notas.resultadosCompletos.length > 0 && (
                <Card>
                <CardHeader>
                    <CardTitle>Detalle de Intentos</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                    {notas.resultadosCompletos.map((resultado: any) => (
                        <div key={resultado.id} className="p-3 border rounded">
                        <div className="flex justify-between items-start">
                            <div>
                            <p className="font-medium">{resultado.evaluacion.titulo}</p>
                            <p className="text-sm text-gray-500">
                                Intento #{resultado.intentoNumero} · 
                                {resultado.calificado ? ' Calificado' : ' Pendiente'}
                            </p>
                            </div>
                            <div className="text-right">
                            <p className="text-lg font-bold">
                                {resultado.puntuacionObtenida}/{resultado.evaluacion.puntuacionMaxima}
                            </p>
                            <p className="text-sm text-gray-500">
                                {resultado.porcentaje}%
                            </p>
                            </div>
                        </div>
                        {resultado.retroalimentacionProfesor && (
                            <div className="mt-2 p-2 bg-blue-50 border border-blue-100 rounded">
                            <p className="text-sm font-medium">Retroalimentación:</p>
                            <p className="text-sm">{resultado.retroalimentacionProfesor}</p>
                            </div>
                        )}

                        {resultado.archivos?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {resultado.archivos.map((a: any) => (
                              
                              <a key={a.id}
                                href={a.enlaces?.ver || a.urlArchivo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs bg-gray-100 px-2 py-1 rounded flex items-center gap-1 hover:bg-gray-200"
                              >
                                <FileText className="h-3 w-3" /> {a.nombre}
                              </a>
                            ))}
                            </div>
)}
                        </div>
                    ))}
                    </div>
                </CardContent>
                </Card>
            )}
            </TabsContent>


             <TabsContent value="asistencia" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Mi Asistencia
                </CardTitle>
                <CardDescription>
                  Registro de tu asistencia en el curso
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!asistencia ? (
                  <div className="text-center py-12">
                    <UserCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No hay registros de asistencia para este curso</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Resumen de Asistencia */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-4 bg-gray-50 rounded-lg text-center">
                        <p className="text-sm text-gray-500">Total Clases</p>
                        <p className="text-2xl font-bold">{asistencia.totalClases}</p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg text-center">
                        <p className="text-sm text-gray-500">Presente</p>
                        <p className="text-2xl font-bold text-green-600">{asistencia.presentes}</p>
                      </div>
                      <div className="p-4 bg-red-50 rounded-lg text-center">
                        <p className="text-sm text-gray-500">Ausente</p>
                        <p className="text-2xl font-bold text-red-600">{asistencia.ausentes}</p>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-lg text-center">
                        <p className="text-sm text-gray-500">% Asistencia</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {asistencia.porcentajeAsistencia}%
                        </p>
                      </div>
                    </div>

                    {/* Barra de progreso */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Progreso de asistencia</span>
                        <span className="font-medium">{asistencia.porcentajeAsistencia}%</span>
                      </div>
                      <Progress value={asistencia.porcentajeAsistencia} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Mínimo requerido: 70%</span>
                        <span>
                          {asistencia.porcentajeAsistencia >= 70 
                            ? '✅ Cumple con el mínimo' 
                            : '⚠️ Por debajo del mínimo'}
                        </span>
                      </div>
                    </div>

                    {/* Detalle de estados */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-yellow-50 rounded-lg text-center">
                        <p className="text-sm text-gray-500">Justificados</p>
                        <p className="text-2xl font-bold text-yellow-600">{asistencia.justificados}</p>
                      </div>
                      <div className="p-4 bg-orange-50 rounded-lg text-center">
                        <p className="text-sm text-gray-500">Tardanzas</p>
                        <p className="text-2xl font-bold text-orange-600">{asistencia.tardanzas}</p>
                      </div>
                      <div className="p-4 bg-blue-50 rounded-lg text-center">
                        <p className="text-sm text-gray-500">Asistencia</p>
                        <p className="text-2xl font-bold text-blue-600">{asistencia.presentes}</p>
                      </div>
                    </div>

                    {/* Historial */}
                    <div>
                      <Button
                        variant="outline"
                        onClick={() => setShowHistorial(!showHistorial)}
                        className="w-full"
                      >
                        {showHistorial ? 'Ocultar' : 'Ver'} Historial Completo
                      </Button>
                      
                      {showHistorial && (
                        <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                          {asistencia.historial.length === 0 ? (
                            <p className="text-gray-500 text-sm text-center py-4">
                              No hay registros en el historial
                            </p>
                          ) : (
                            asistencia.historial.map((item, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="text-sm font-medium">
                                    {new Date(item.fecha).toLocaleDateString()}
                                  </span>
                                  <span className={`text-xs px-2 py-1 rounded-full ${getEstadoColorAsistencia(item.estado)}`}>
                                    {item.estado.charAt(0).toUpperCase() + item.estado.slice(1)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  {getEstadoIconAsistencia(item.estado)}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pestaña: ZOOM */}
          <TabsContent value="zoom" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Clases Programadas */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Video className="h-5 w-5" />
                    Clases en Vivo Programadas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {clasesZoom.length === 0 ? (
                      <div className="text-center py-8">
                        <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No hay clases programadas</p>
                      </div>
                    ) : (
                      clasesZoom.map((clase) => (
                        <div key={clase.id} className="p-4 border rounded-lg hover:bg-gray-50">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-bold text-lg">{clase.titulo}</h4>
                              <p className="text-sm text-gray-500">{clase.descripcion}</p>
                            </div>
                            <Badge variant={
                              clase.estado === 'programada' ? 'default' :
                              clase.estado === 'en_progreso' ? 'secondary' :
                              'outline'
                            }>
                              {clase.estado}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-gray-500">Inicio</p>
                              <p className="font-medium">{formatDate(clase.fechaHoraInicio)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Fin</p>
                              <p className="font-medium">{formatDate(clase.fechaHoraFin)}</p>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button className="flex-1" asChild>
                              <a href={clase.urlZoom} target="_blank" rel="noopener noreferrer">
                                <Video className="h-4 w-4 mr-2" />
                                Unirse a la Clase
                              </a>
                            </Button>
                            <Button variant="outline">
                              <Calendar className="h-4 w-4 mr-2" />
                              Agendar
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Calendario de Clases */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Próximas Clases
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {clasesZoom
                      .filter(clase => new Date(clase.fechaHoraInicio) > new Date())
                      .sort((a, b) => new Date(a.fechaHoraInicio).getTime() - new Date(b.fechaHoraInicio).getTime())
                      .slice(0, 3)
                      .map((clase) => (
                        <div key={clase.id} className="p-3 border rounded">
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded flex items-center justify-center">
                              <Calendar className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">{clase.titulo}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(clase.fechaHoraInicio).toLocaleDateString()} · 
                                {new Date(clase.fechaHoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              <Button size="sm" className="mt-2" asChild>
                                <a href={clase.urlZoom} target="_blank">
                                  Unirse
                                </a>
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>


      <Dialog open={showEntregaModal} onOpenChange={setShowEntregaModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-green-600" />
              Entregar Actividad
            </DialogTitle>
            <DialogDescription>
              {selectedActividad?.titulo}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-sm text-gray-600">
                <strong>Instrucciones:</strong>
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {selectedActividad?.instrucciones || 'Sube tu trabajo en formato PDF, Word o imagen.'}
              </p>
              {selectedActividad?.fechaLimite && (
                <p className="text-sm text-gray-400 mt-2">
                  📅 Fecha límite: {new Date(selectedActividad.fechaLimite).toLocaleDateString()}
                </p>
              )}
            </div>

            <div>
              <Label>Archivo *</Label>
              <div className="mt-1">
                <Input
                  type="file"
                  onChange={(e) => setArchivoSeleccionado(e.target.files?.[0] || null)}
                  className="cursor-pointer"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Formatos: PDF, Word, JPG, PNG, ZIP (Máx. 10MB)
                </p>
              </div>
            </div>

            <div>
              <Label>Comentario (opcional)</Label>
              <Textarea
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                placeholder="Agrega un comentario sobre tu entrega..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="flex gap-3">
            <Button variant="outline" onClick={() => setShowEntregaModal(false)} disabled={subiendo}>
              Cancelar
            </Button>
            <Button onClick={handleEntregarActividad} disabled={!archivoSeleccionado || subiendo}>
              {subiendo ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Subiendo...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Entregar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>




      {/* Modal de Detalle de Actividad */}
      <Dialog open={showDetalleModal} onOpenChange={setShowDetalleModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-600" />
              {selectedActividad?.titulo}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Tipo:</span>
                <span className="ml-2 font-medium">{selectedActividad?.tipo}</span>
              </div>
              <div>
                <span className="text-gray-500">Puntuación máxima:</span>
                <span className="ml-2 font-medium">{selectedActividad?.puntuacionMaxima || 100} pts</span>
              </div>
              {selectedActividad?.fechaLimite && (
                <div>
                  <span className="text-gray-500">Fecha límite:</span>
                  <span className="ml-2 font-medium">
                    {new Date(selectedActividad.fechaLimite).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>

            {selectedActividad?.descripcion && (
              <div>
                <h5 className="font-medium text-gray-700">Descripción</h5>
                <p className="text-sm text-gray-500 mt-1">{selectedActividad.descripcion}</p>
              </div>
            )}

            {selectedActividad?.instrucciones && (
              <div>
                <h5 className="font-medium text-gray-700">Instrucciones</h5>
                <p className="text-sm text-gray-500 mt-1">{selectedActividad.instrucciones}</p>
              </div>
            )}

            {/* Mi entrega */}
            {(() => {
              const miEntrega = getEstadoEntrega(selectedActividad?.id || 0);
              if (!miEntrega) return null;
              
              return (
                <div className="border-t pt-4">
                  <h5 className="font-medium text-gray-700 mb-2">Mi Entrega</h5>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">
                        Estado: <span className={`font-medium ${miEntrega.estado === 'calificado' ? 'text-green-600' : 'text-yellow-600'}`}>
                          {miEntrega.estado.charAt(0).toUpperCase() + miEntrega.estado.slice(1)}
                        </span>
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(miEntrega.fechaEntrega).toLocaleDateString()}
                      </span>
                    </div>
                    
                    {miEntrega.calificacion !== undefined && miEntrega.calificacion !== null && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-green-600">
                          Calificación: {miEntrega.calificacion}/{selectedActividad?.puntuacionMaxima || 100}
                        </span>
                      </div>
                    )}

                    {miEntrega.retroalimentacion && (
                      <div className="mt-2 p-3 bg-blue-50 rounded border border-blue-100">
                        <p className="text-sm font-medium text-blue-700">Retroalimentación</p>
                        <p className="text-sm text-blue-600 mt-1">{miEntrega.retroalimentacion}</p>
                      </div>
                    )}

                    {miEntrega.archivoUrl && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(miEntrega.archivoUrl, '_blank')}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Ver mi archivo
                      </Button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetalleModal(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>



  );
}