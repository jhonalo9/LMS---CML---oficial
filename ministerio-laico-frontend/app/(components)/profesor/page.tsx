'use client';

import React, { useState, useEffect } from 'react';
import { useMemo } from 'react';
import { 
  BookOpen, Users, FileText, Calendar, Upload, Clock, AlertCircle,
  Video, Edit, Trash2, Eye, Plus, X, Loader2, BarChart3, 
  Settings, Layers, ChevronDown, ChevronRight, Link, FolderOpen,
  UserCheck, GraduationCap, PlayCircle, FileTextIcon, FileVideo,
  Download, Globe, CheckCircle, XCircle, CalendarDays, ExternalLink,
  UserPlus, Home, LayoutDashboard
} from 'lucide-react';
import profesorAPI from '@/app/src/lib/api/profesor.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// ==================== INTERFACES ====================
interface Curso {
  id: number;
  nombre: string;
  codigoCurso: string;
  descripcion?: string;
  precio?: number;
  esCurricular?: boolean;
  activo?: boolean;
  imagenPortada?: string;
  totalUnidades?: number;
  _count?: {
    inscripciones?: number;
    unidades?: number;
  };
  profesores?: Array<{
    id: number;
    esPrincipal: boolean;
    profesor: {
      id: number;
      nombres: string;
      apellidos: string;
      email: string;
    };
  }>;
}

interface Unidad {
  id: number;
  cursoId: number;
  numeroUnidad: number;
  titulo: string;
  descripcion?: string;
  orden: number;
  _count?: {
    contenidos?: number;
  };
}

interface Contenido {
  id: number;
  unidadId: number;
  titulo: string;
  descripcion?: string;
  tipoContenido: 'pdf' | 'video_zoom' | 'diapositiva' | 'otro' | 'enlace';
  urlArchivo?: string;
  urlEmbed?: string | null;
  fechaSubida: string;
  orden: number;
  duracionMinutos?: number;
}

interface ClaseZoom {
  id: number;
  cursoId: number;
  titulo: string;
  descripcion?: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  urlZoom: string;
  meetingId?: string;
  passwordZoom?: string;
  estado: 'programada' | 'pendiente' | 'completada' | 'cancelada';
  curso?: {
    nombre: string;
  };
  unidadId?: number;
}

interface EvaluacionPendiente {
  id: number;
  fechaFinalizacion: string;
  evaluacion?: {
    titulo: string;
    puntuacionMaxima?: number;
  };
  inscripcionCurso?: {
    usuario?: {
      nombres: string;
      apellidos: string;
    };
    curso?: {
      nombre: string;
    };
  };
}

interface DashboardStats {
  totalCursos: number;
  estudiantesActivos: number;
  evaluacionesPendientes: number;
  proximasClases: number;
}

type MessageType = 'success' | 'error' | 'warning' | 'info' | '';

// ==================== COMPONENTE PRINCIPAL ====================
export default function ProfesorDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarMovilAbierto, setSidebarMovilAbierto] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [cursosProfesor, setCursosProfesor] = useState<Curso[]>([]);
  const [loadingCursos, setLoadingCursos] = useState(true);
  const [cursoSeleccionado, setCursoSeleccionado] = useState<number | null>(null);



  const [proximasClases, setProximasClases] = useState<ClaseZoom[]>([]);
  const [loadingClases, setLoadingClases] = useState(true);
  const [showClaseZoomModal, setShowClaseZoomModal] = useState(false);
  const [message, setMessage] = useState<{ type: MessageType; text: string }>({
    type: '',
    text: ''
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
    cargarCursosProfesor();
    cargarProximasClases();
  }, []);

  const cargarCursosProfesor = async () => {
    try {
      setLoadingCursos(true);
      const response = await profesorAPI.cursos.obtenerMisCursosProfesor();
      const cursosData = response?.data || response?.data?.data || [];
      setCursosProfesor(Array.isArray(cursosData) ? cursosData : []);
    } catch (error) {
      console.error('Error cargando cursos del profesor:', error);
    } finally {
      setLoadingCursos(false);
    }
  };

  const cargarProximasClases = async () => {
    try {
      setLoadingClases(true);
      const response = await profesorAPI.clasesZoom.obtenerProximasClases();
      const clasesData = response?.data || [];
      setProximasClases(Array.isArray(clasesData) ? clasesData : []);
    } catch (error) {
      console.error('Error cargando próximas clases:', error);
      setProximasClases([]);
    } finally {
      setLoadingClases(false);
    }
  };

  const showMessage = (type: Exclude<MessageType, ''>, text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('refreshToken');
    window.location.href = '/';
  };

  const menuItems = [
    { key: 'overview', label: 'Resumen', icon: LayoutDashboard },
    { key: 'cursos', label: 'Mis Cursos', icon: BookOpen },
    { key: 'evaluaciones', label: 'Evaluaciones', icon: FileText },
    { key: 'actividades', label: 'Actividades', icon: FileTextIcon },  // <-- Nuevo
    { key: 'asistencia', label: 'Asistencia', icon: UserCheck },   
    { key: 'clases-zoom', label: 'Clases Zoom', icon: Video },
  ];

  return (
    <div className="min-h-screen bg-gray-50 md:pl-64">
      {/* Botón hamburguesa - móvil */}
      <button
        onClick={() => setSidebarMovilAbierto(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-purple-700 text-white p-2 rounded-lg shadow-lg"
        aria-label="Abrir menú"
      >
        <Layers className="h-5 w-5" />
      </button>

      {/* Sidebar fijo - desktop */}
      <aside className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:w-64 bg-gradient-to-b from-purple-700 to-indigo-800 text-white z-40">
        <div className="px-6 py-6 border-b border-white/10">
          <h2 className="font-bold text-lg">Panel Profesor</h2>
          <p className="text-xs text-purple-200 mt-1">Ministerio Laico</p>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {menuItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full transition-colors ${
                activeTab === key
                  ? 'bg-white text-purple-700'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        {currentUser && (
          <div className="px-4 py-3 border-t border-white/10">
            <div className="flex items-center gap-3 bg-white/10 rounded-lg px-3 py-2">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-purple-700 font-bold text-sm flex-shrink-0">
                {currentUser.nombres?.charAt(0) || 'P'}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-xs truncate">
                  {currentUser.nombres} {currentUser.apellidos}
                </p>
                <p className="text-[11px] text-purple-200 truncate">
                  Profesor
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="px-3 pt-3 pb-8 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-red-500/20 hover:text-red-100 transition-colors w-full"
          >
            <Settings className="h-4 w-4 flex-shrink-0" />
            Cerrar Sesión
          </button>
        </div>
      </aside>


      

      


      

      


      

      {/* Drawer móvil */}
      {sidebarMovilAbierto && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarMovilAbierto(false)
              
            }
            
          />

          
          <aside className="relative flex flex-col w-64 bg-gradient-to-b from-purple-700 to-indigo-800 text-white h-full">
            <button
              onClick={() => setSidebarMovilAbierto(false)}
              className="absolute top-4 right-4 text-white/80 hover:text-white"
              aria-label="Cerrar menú"
            >
              <XCircle className="h-5 w-5" />
            </button>

            <div className="px-6 py-6 border-b border-white/10">
              <h2 className="font-bold text-lg">Panel Profesor</h2>
              <p className="text-xs text-purple-200 mt-1">Ministerio Laico</p>
            </div>

            <nav className="flex-1 px-3 py-6 space-y-1">
              {menuItems.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveTab(key);
                    setSidebarMovilAbierto(false);
                  }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full transition-colors ${
                    activeTab === key
                      ? 'bg-white text-purple-700'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {label}
                </button>
              ))}
            </nav>

            <div className="px-3 pt-3 pb-8 border-t border-white/10">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-red-500/20 hover:text-red-100 transition-colors w-full"
              >
                <Settings className="h-4 w-4 flex-shrink-0" />
                Cerrar Sesión
              </button>
            </div>
          </aside>

          

          


          




          

        </div>

        

        



      )}


      {showClaseZoomModal && (
        <CreateClaseZoomModal
          onClose={() => {
            setShowClaseZoomModal(false);
            cargarProximasClases();
          }}
          showMessage={showMessage}
        />
      )}

    


      


      

      
      

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mensajes */}
        {message.text && (
          <Alert className={`mb-6 ${
            message.type === 'error' 
              ? 'bg-red-50 border-red-200' 
              : message.type === 'warning' 
              ? 'bg-yellow-50 border-yellow-200' 
              : message.type === 'info' 
              ? 'bg-blue-50 border-blue-200' 
              : 'bg-green-50 border-green-200'
          }`}>
            <AlertDescription className={
              message.type === 'error' 
                ? 'text-red-800' 
                : message.type === 'warning' 
                ? 'text-yellow-800' 
                : message.type === 'info' 
                ? 'text-blue-800' 
                : 'text-green-800'
            }>
              {message.text}
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Resumen Tab */}
          <TabsContent value="overview">
  <OverviewTab 
    cursosProfesor={cursosProfesor}
    proximasClases={proximasClases}
    loadingClases={loadingClases}
    onNuevaClase={() => setShowClaseZoomModal(true)}
    onVerCurso={(cursoId: number) => {
      setCursoSeleccionado(cursoId);
      setActiveTab('cursos');
    }} 
  />
          </TabsContent>

          {/* Mis Cursos Tab */}
          <TabsContent value="cursos">
            <CursosTab 
              showMessage={showMessage} 
              cursosProfesor={cursosProfesor}
              setCursosProfesor={setCursosProfesor}
              cursoInicial={cursoSeleccionado}
    onCursoAbierto={() => setCursoSeleccionado(null)}
            />
          </TabsContent>

          {/* Evaluaciones Tab */}
          <TabsContent value="evaluaciones">
            <EvaluacionesTab showMessage={showMessage} />
          </TabsContent>

          {/* Contenidos Tab */}
          <TabsContent value="contenidos">
            <ContenidosTab showMessage={showMessage} />
          </TabsContent>

          {/* Clases Zoom Tab */}
          <TabsContent value="clases-zoom">
            <ClasesZoomTab showMessage={showMessage} />
          </TabsContent>




          <TabsContent value="actividades">
            <ActividadesTab showMessage={showMessage} />
          </TabsContent>

          <TabsContent value="asistencia">
            <AsistenciaTab showMessage={showMessage} />
          </TabsContent>
        </Tabs>
      </div>
    </div>

    
  );
  
}


// ==================== TAB: ACTIVIDADES ====================
function ActividadesTab({ showMessage }: { showMessage: (type: any, text: string) => void }) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [selectedCurso, setSelectedCurso] = useState<number | null>(null);
  const [selectedUnidad, setSelectedUnidad] = useState<number | null>(null);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [actividades, setActividades] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEntregasModal, setShowEntregasModal] = useState(false);
  const [selectedActividad, setSelectedActividad] = useState<any>(null);
  const [entregas, setEntregas] = useState<any[]>([]);

  useEffect(() => {
    cargarCursos();
  }, []);

  useEffect(() => {
    if (selectedCurso) {
      cargarUnidades(selectedCurso);
    }
  }, [selectedCurso]);

  useEffect(() => {
    if (selectedUnidad) {
      cargarActividades(selectedUnidad);
    }
  }, [selectedUnidad]);

  const cargarCursos = async () => {
    try {
      setLoading(true);
      const response = await profesorAPI.cursos.obtenerMisCursosProfesor();
      const cursosData = response?.data || response?.data?.data || [];
      setCursos(Array.isArray(cursosData) ? cursosData : []);
    } catch (error) {
      console.error('Error cargando cursos:', error);
      showMessage('error', 'Error al cargar cursos');
    } finally {
      setLoading(false);
    }
  };

  const cargarUnidades = async (cursoId: number) => {
    try {
      setLoading(true);
      const response = await profesorAPI.cursos.obtenerUnidadesCurso(cursoId);
      const unidadesData = response?.data || [];
      setUnidades(Array.isArray(unidadesData) ? unidadesData : []);
    } catch (error) {
      console.error('Error cargando unidades:', error);
      showMessage('error', 'Error al cargar unidades');
    } finally {
      setLoading(false);
    }
  };

  const cargarActividades = async (unidadId: number) => {
    try {
      setLoading(true);
      const response = await profesorAPI.actividades.listarActividadesUnidad(unidadId);
      const actividadesData = response?.data || [];
      setActividades(Array.isArray(actividadesData) ? actividadesData : []);
    } catch (error) {
      console.error('Error cargando actividades:', error);
      setActividades([]);
      showMessage('error', 'Error al cargar actividades');
    } finally {
      setLoading(false);
    }
  };

  const verEntregas = async (actividadId: number) => {
    try {
      setLoading(true);
      const response = await profesorAPI.actividades.listarEntregasActividad(actividadId);
      const entregasData = response?.data || [];
      setEntregas(Array.isArray(entregasData) ? entregasData : []);
      setShowEntregasModal(true);
    } catch (error) {
      console.error('Error cargando entregas:', error);
      showMessage('error', 'Error al cargar entregas');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarActividad = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta actividad?')) return;
    try {
      await profesorAPI.actividades.eliminarActividad(id);
      showMessage('success', 'Actividad eliminada');
      if (selectedUnidad) cargarActividades(selectedUnidad);
    } catch (error) {
      console.error('Error eliminando actividad:', error);
      showMessage('error', 'Error al eliminar actividad');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-semibold">Gestión de Actividades</h2>
        <Button 
          onClick={() => setShowCreateModal(true)}
          disabled={!selectedUnidad}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Nueva Actividad
        </Button>
      </div>

      {/* Selectores de Curso y Unidad */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Curso</Label>
          <Select
            value={selectedCurso?.toString() || ''}
            onValueChange={(value) => setSelectedCurso(parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar curso" />
            </SelectTrigger>
            <SelectContent>
              {cursos.map((curso) => (
                <SelectItem key={curso.id} value={curso.id.toString()}>
                  {curso.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Unidad</Label>
          <Select
            value={selectedUnidad?.toString() || ''}
            onValueChange={(value) => setSelectedUnidad(parseInt(value))}
            disabled={!selectedCurso}
          >
            <SelectTrigger>
              <SelectValue placeholder={selectedCurso ? "Seleccionar unidad" : "Primero selecciona un curso"} />
            </SelectTrigger>
            <SelectContent>
              {unidades.map((unidad) => (
                <SelectItem key={unidad.id} value={unidad.id.toString()}>
                  {unidad.titulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : actividades.length === 0 ? (
        <EmptyState icon={FileTextIcon} message="No hay actividades en esta unidad" />
      ) : (
        <div className="space-y-3">
          {actividades.map((actividad) => (
            <Card key={actividad.id} className="hover:shadow-md transition">
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-gray-800">{actividad.titulo}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        actividad.tipo === 'tarea' ? 'bg-blue-100 text-blue-700' :
                        actividad.tipo === 'cuestionario' ? 'bg-purple-100 text-purple-700' :
                        actividad.tipo === 'foro' ? 'bg-green-100 text-green-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {actividad.tipo}
                      </span>
                    </div>
                    {actividad.descripcion && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{actividad.descripcion}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-400">
                      {actividad.fechaLimite && (
                        <span>📅 {new Date(actividad.fechaLimite).toLocaleDateString()}</span>
                      )}
                      {actividad.puntuacionMaxima && (
                        <span>⭐ Máx: {actividad.puntuacionMaxima} pts</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => verEntregas(actividad.id)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Entregas
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {/* Editar */}}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleEliminarActividad(actividad.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Crear Actividad */}
      {showCreateModal && (
        <CreateActividadModal
          unidadId={selectedUnidad!}
          onClose={() => {
            setShowCreateModal(false);
            if (selectedUnidad) cargarActividades(selectedUnidad);
          }}
          showMessage={showMessage}
        />
      )}

      {/* Modal Ver Entregas */}
      {showEntregasModal && (
        <EntregasModal
          entregas={entregas}
          onClose={() => setShowEntregasModal(false)}
          showMessage={showMessage}
          onRefresh={() => {
            if (selectedActividad) verEntregas(selectedActividad.id);
          }}
        />
      )}
    </div>
  );
}




// ==================== TAB: ASISTENCIA ====================
function AsistenciaTab({ showMessage }: { showMessage: (type: any, text: string) => void }) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [selectedCurso, setSelectedCurso] = useState<number | null>(null);




  const getFechaLocalHoy = (): string => {
  const hoy = new Date();
  const year = hoy.getFullYear();
  const month = String(hoy.getMonth() + 1).padStart(2, '0');
  const day = String(hoy.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
  const [selectedDate, setSelectedDate] = useState<string>(getFechaLocalHoy());
  const [asistenciaData, setAsistenciaData] = useState<any[]>([]);
   const [estudiantesCurso, setEstudiantesCurso] = useState<any[]>([]); 
  const [estudiantes, setEstudiantes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [resumen, setResumen] = useState<any>(null);
  const [fechasDisponibles, setFechasDisponibles] = useState<string[]>([]);

  const [marcandoTodos, setMarcandoTodos] = useState(false);

  useEffect(() => {
    cargarCursos();
  }, []);

  useEffect(() => {
    if (selectedCurso) {
      cargarEstudiantes(selectedCurso);
      cargarAsistencia(selectedCurso, selectedDate);
      cargarResumen(selectedCurso);
      cargarFechas(selectedCurso);
    }
  }, [selectedCurso, selectedDate]);

  const cargarCursos = async () => {
    try {
      setLoading(true);
      const response = await profesorAPI.cursos.obtenerMisCursosProfesor();
      const cursosData = response?.data || response?.data?.data || [];
      setCursos(Array.isArray(cursosData) ? cursosData : []);
    } catch (error) {
      console.error('Error cargando cursos:', error);
      showMessage('error', 'Error al cargar cursos');
    } finally {
      setLoading(false);
    }
  };


  const normalizarFecha = (fecha: string): string => {
  const [year, month, day] = fecha.split('-').map(Number);
  const fechaUTC = new Date(Date.UTC(year, month - 1, day));
  return fechaUTC.toISOString().split('T')[0];
};


  const cargarEstudiantes = async (cursoId: number) => {
    try {
      const response = await profesorAPI.cursos.obtenerEstudiantesCurso(cursoId);
      const data = response?.data || [];
      
      console.log('📦 Datos recibidos del backend:', data);
      
      const estudiantesMapeados = Array.isArray(data) ? data.map((inscripcion: any) => {
        console.log('🔍 Inscripción:', inscripcion);
        console.log('🔍 Usuario:', inscripcion.usuario);
        
        return {
          id: inscripcion.usuario?.id || inscripcion.usuarioId,
          inscripcionCursoId: Number(inscripcion.id), // 🔹 Asegurar que sea número
          nombres: inscripcion.usuario?.nombres || 'Sin nombre',
          apellidos: inscripcion.usuario?.apellidos || 'Sin apellido',
          email: inscripcion.usuario?.email || 'Sin email',
          dni: inscripcion.usuario?.dni,
          fotoPerfil: inscripcion.usuario?.fotoPerfil
        };
      }) : [];
      
      console.log('✅ Estudiantes mapeados:', estudiantesMapeados);
      setEstudiantesCurso(estudiantesMapeados);
    } catch (error) {
      console.error('Error cargando estudiantes:', error);
      setEstudiantesCurso([]);
      showMessage('error', 'Error al cargar estudiantes del curso');
    }
  };

  const cargarAsistencia = async (cursoId: number, fecha: string) => {
  try {
    setLoading(true);
    // 🔹 Usar la fecha normalizada para consultar
    const fechaNormalizada = normalizarFecha(fecha);
    console.log('📅 Consultando asistencia para fecha:', fechaNormalizada);
    
    const response = await profesorAPI.asistencia.listarAsistenciaPorFecha(cursoId, fechaNormalizada);
    const data = response?.data || [];
    setAsistenciaData(Array.isArray(data) ? data : []);
    console.log('✅ Asistencia cargada:', data);
  } catch (error) {
    console.error('Error cargando asistencia:', error);
    setAsistenciaData([]);
  } finally {
    setLoading(false);
  }
};


 

  const cargarResumen = async (cursoId: number) => {
  try {
    const response = await profesorAPI.asistencia.obtenerResumenAsistenciaCurso(cursoId);
    const data = response?.data || [];
    
    if (Array.isArray(data) && data.length > 0) {
      const agregado = data.reduce((acc, est) => {
        acc.presentes += est.presentes || 0;
        acc.ausentes += est.ausencias || 0;
        acc.justificados += est.justificados || 0; // revisa el nombre exacto del campo
        acc.totalClases = Math.max(acc.totalClases, est.totalSesiones || 0);
        return acc;
      }, { totalClases: 0, presentes: 0, ausentes: 0, justificados: 0 });
      
      setResumen(agregado);
    } else {
      setResumen(null);
    }
  } catch (error) {
    console.error('Error cargando resumen:', error);
    setResumen(null);
  }
};

 const cargarFechas = async (cursoId: number) => {
  try {
    const response = await profesorAPI.asistencia.listarFechasConAsistencia(cursoId);
    const fechas = response?.data || [];
    setFechasDisponibles(Array.isArray(fechas) ? fechas : []); // <-- ya son las fechas
  } catch (error) {
    console.error('Error cargando fechas:', error);
    setFechasDisponibles([]);
  }
};

  const handleRegistrarAsistencia = async (inscripcionCursoId: number, estado: string) => {
  if (!selectedCurso) return;
  const id = Number(inscripcionCursoId);
  if (isNaN(id) || id <= 0) return;

  const fechaNormalizada = normalizarFecha(selectedDate);

  try {
    const response = await profesorAPI.asistencia.registrarAsistencia({
      cursoId: selectedCurso,
      inscripcionCursoId: id,
      fecha: fechaNormalizada,
      estado: estado as any
    });

    // Actualiza solo ese registro en el estado local, sin refetch
    setAsistenciaData(prev => {
      const otros = prev.filter(a => a.inscripcionCursoId !== id);
      return [...otros, { ...response.data, inscripcionCursoId: id, estado }];
    });

    showMessage('success', `✅ Asistencia registrada como "${estado}"`);
    cargarResumen(selectedCurso); // este si puede quedarse como refetch, es aparte
  } catch (error: any) {
    const mensaje = error?.response?.data?.message || 'Error al registrar asistencia';
    showMessage('error', mensaje);
  }
};


  const handleRegistrarLote = async (asistencias: any[]) => {
    if (!selectedCurso) return;
    
    try {
      await profesorAPI.asistencia.registrarAsistenciaLote({
        cursoId: selectedCurso,
        fecha: selectedDate,
        asistencias
      });
      showMessage('success', 'Asistencias registradas en lote');
      cargarAsistencia(selectedCurso, selectedDate);
    } catch (error) {
      console.error('Error registrando asistencias:', error);
      showMessage('error', 'Error al registrar asistencias');
    }
  };




const marcarTodosPresentes = async () => {
    if (!selectedCurso) {
      showMessage('warning', 'Selecciona un curso primero');
      return;
    }

    if (estudiantesCurso.length === 0) {
      showMessage('warning', 'No hay estudiantes para marcar');
      return;
    }

    const confirmar = confirm(
      `⚠️ ¿Estás seguro de marcar a TODOS los estudiantes (${estudiantesCurso.length}) como PRESENTES para el día ${new Date(selectedDate).toLocaleDateString()}?`
    );
    
    if (!confirmar) return;

    try {
      setMarcandoTodos(true);
      
      // 🔹 Construir el array de asistencias con IDs válidos
      const asistencias = estudiantesCurso.reduce((acc: Array<{
  inscripcionCursoId: number;
  estado: 'presente' | 'ausente' | 'justificado' | 'tardanza';
  observaciones?: string;
}>, est: any) => {
  const id = Number(est.inscripcionCursoId);
  if (!isNaN(id) && id > 0) {
    acc.push({
      inscripcionCursoId: id,
      estado: 'presente'
    });
  }
  return acc;
}, []);
      if (asistencias.length === 0) {
        showMessage('error', 'No hay estudiantes válidos para marcar');
        return;
      }

      console.log('📝 Marcando todos como presentes:', asistencias);

      await profesorAPI.asistencia.registrarAsistenciaLote({
        cursoId: selectedCurso,
        fecha: selectedDate,
        asistencias
      });
      
      showMessage('success', `✅ ${asistencias.length} estudiantes marcados como presentes`);
      
      // Recargar datos
      await cargarAsistencia(selectedCurso, selectedDate);
      await cargarResumen(selectedCurso);
    } catch (error: any) {
      console.error('❌ Error marcando todos:', error);
      const mensaje = error?.response?.data?.message || 'Error al marcar todos los estudiantes';
      showMessage('error', mensaje);
    } finally {
      setMarcandoTodos(false);
    }
  };


  const getEstadoColor = (estado: string) => {
    const colors = {
      presente: 'bg-green-100 text-green-700',
      ausente: 'bg-red-100 text-red-700',
      justificado: 'bg-yellow-100 text-yellow-700',
      tardanza: 'bg-orange-100 text-orange-700'
    };
    return colors[estado as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };


  const getEstudiantesConAsistencia = () => {
    return estudiantesCurso.map(estudiante => {
      const registro = asistenciaData.find(a => a.usuarioId === estudiante.id);
      return {
        ...estudiante,
        estado: registro?.estado || 'sin_registro',
        asistenciaId: registro?.id || null,
        observaciones: registro?.observaciones || ''
      };
    });
  };
  
  

const estudiantesConEstado = estudiantesCurso.map((estudiante: any) => {
    const registro = asistenciaData.find((a: any) => a.inscripcionCursoId === estudiante.inscripcionCursoId);
    return {
      ...estudiante,
      estado: registro?.estado || 'sin_registro',
      asistenciaId: registro?.id || null,
      observaciones: registro?.observaciones || ''
    };
  });

   

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-semibold">Gestión de Asistencia</h2>
        {selectedCurso && estudiantesCurso.length > 0 && (
          <Button 
            onClick={marcarTodosPresentes}
            disabled={marcandoTodos}
            className="gap-2 bg-green-600 hover:bg-green-700"
          >
            {marcandoTodos ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            Marcar Todos Presentes ({estudiantesCurso.length})
          </Button>
        )}
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>Curso</Label>
          <Select
            value={selectedCurso?.toString() || ''}
            onValueChange={(value) => setSelectedCurso(parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar curso" />
            </SelectTrigger>
            <SelectContent>
              {cursos.map((curso) => (
                <SelectItem key={curso.id} value={curso.id.toString()}>
                  {curso.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Fecha</Label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
        <div>
          <Label>Fechas con registro</Label>
          <Select
            value=""
            onValueChange={(value) => {
              if (value) setSelectedDate(value);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar fecha registrada" />
            </SelectTrigger>
            <SelectContent>
              {fechasDisponibles.map((fecha) => (
                <SelectItem key={fecha} value={fecha}>
                  {new Date(fecha).toLocaleDateString()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Debug: Mostrar cantidad de estudiantes cargados */}
      <div className="text-sm text-gray-500">
        Estudiantes cargados: {estudiantesCurso.length} | Registros de asistencia: {asistenciaData.length}
      </div>

      {/* Resumen */}
      {resumen && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-500">Total Clases</p>
                <p className="text-xl font-bold">{resumen.totalClases || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Presentes</p>
                <p className="text-xl font-bold text-green-600">{resumen.presentes || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Ausentes</p>
                <p className="text-xl font-bold text-red-600">{resumen.ausentes || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Justificados</p>
                <p className="text-xl font-bold text-yellow-600">{resumen.justificados || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabla de Asistencia */}
      {loading ? (
        <LoadingSpinner />
      ) : !selectedCurso ? (
        <EmptyState icon={UserCheck} message="Selecciona un curso para ver la asistencia" />
      ) : estudiantesConEstado.length === 0 ? (
        <EmptyState icon={UserCheck} message="No hay estudiantes inscritos en este curso" />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {estudiantesConEstado.map((item: any, index: number) => (
                    <tr key={item.id||index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {item.nombres} {item.apellidos}
                        </div>
                        
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.estado === 'sin_registro' ? (
                          <span className="text-xs text-gray-400">Sin registro</span>
                        ) : (
                          <span className={`px-2 py-1 text-xs rounded-full ${getEstadoColor(item.estado)}`}>
                            {item.estado.charAt(0).toUpperCase() + item.estado.slice(1)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {['presente', 'ausente', 'justificado', 'tardanza'].map((estado) => (
                            <Button
                              key={estado||index}
                              size="sm"
                              variant={item.estado === estado ? 'default' : 'outline'}
                              className={`text-xs h-7 px-2 ${
                                item.estado === estado 
                                  ? 'bg-blue-600 hover:bg-blue-700' 
                                  : 'opacity-60 hover:opacity-100'
                              }`}
                              onClick={() => handleRegistrarAsistencia(item.inscripcionCursoId, estado)}
                            >
                              {estado === 'presente' ? '✅' : 
                               estado === 'ausente' ? '❌' :
                               estado === 'justificado' ? '📋' : '⏰'}
                              {estado.charAt(0).toUpperCase() + estado.slice(1)}
                            </Button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pie de tabla con estadísticas */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-gray-600">
                  Total: {estudiantesConEstado.length} estudiantes
                </span>
                <div className="flex flex-wrap gap-4">
                  <span className="text-green-600">
                    ✅ Presentes: {estudiantesConEstado.filter((e: any) => e.estado === 'presente').length}
                  </span>
                  <span className="text-red-600">
                    ❌ Ausentes: {estudiantesConEstado.filter((e: any) => e.estado === 'ausente').length}
                  </span>
                  <span className="text-yellow-600">
                    📋 Justificados: {estudiantesConEstado.filter((e: any) => e.estado === 'justificado').length}
                  </span>
                  <span className="text-orange-600">
                    ⏰ Tardanzas: {estudiantesConEstado.filter((e: any) => e.estado === 'tardanza').length}
                  </span>
                  <span className="text-gray-400">
                    ⚪ Sin registro: {estudiantesConEstado.filter((e: any) => e.estado === 'sin_registro').length}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}



// ==================== MODAL: CREAR ACTIVIDAD ====================
function CreateActividadModal({ 
  unidadId, 
  onClose, 
  showMessage 
}: { 
  unidadId: number;
  onClose: () => void;
  showMessage: (type: any, text: string) => void;
}) {
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'tarea' as 'tarea' | 'cuestionario' | 'foro' | 'proyecto',
    fechaLimite: '',
    puntuacionMaxima: '',
    instrucciones: ''
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!formData.titulo || !formData.tipo) {
      showMessage('warning', 'Por favor completa los campos requeridos');
      return;
    }

    try {
      setSaving(true);
      await profesorAPI.actividades.crearActividad({
        ...formData,
        unidadId,
        puntuacionMaxima: formData.puntuacionMaxima ? parseFloat(formData.puntuacionMaxima) : undefined
      });
      showMessage('success', 'Actividad creada exitosamente');
      onClose();
    } catch (error) {
      console.error('Error creando actividad:', error);
      showMessage('error', 'Error al crear actividad');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileTextIcon className="h-5 w-5 text-blue-600" />
            Crear Nueva Actividad
          </DialogTitle>
          <DialogDescription>
            Crea una nueva actividad para los estudiantes
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <Label>Título *</Label>
            <Input
              value={formData.titulo}
              onChange={(e) => setFormData({...formData, titulo: e.target.value})}
              placeholder="Ej: Investigación sobre..."
            />
          </div>

          <div>
            <Label>Tipo *</Label>
            <Select
              value={formData.tipo}
              onValueChange={(value: any) => setFormData({...formData, tipo: value})}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tarea">Tarea</SelectItem>
                <SelectItem value="cuestionario">Cuestionario</SelectItem>
                <SelectItem value="foro">Foro</SelectItem>
                <SelectItem value="proyecto">Proyecto</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Descripción</Label>
            <Textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
              placeholder="Descripción de la actividad"
              rows={3}
            />
          </div>

          <div>
            <Label>Instrucciones</Label>
            <Textarea
              value={formData.instrucciones}
              onChange={(e) => setFormData({...formData, instrucciones: e.target.value})}
              placeholder="Instrucciones detalladas..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Fecha Límite</Label>
              <Input
                type="datetime-local"
                value={formData.fechaLimite}
                onChange={(e) => setFormData({...formData, fechaLimite: e.target.value})}
              />
            </div>
            <div>
              <Label>Puntuación Máxima</Label>
              <Input
                type="number"
                value={formData.puntuacionMaxima}
                onChange={(e) => setFormData({...formData, puntuacionMaxima: e.target.value})}
                placeholder="20"
                min={0}
                step={0.5}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Crear Actividad
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ==================== MODAL: ENTREGAS ====================
function EntregasModal({ 
  entregas, 
  onClose, 
  showMessage,
  onRefresh
}: { 
  entregas: any[];
  onClose: () => void;
  showMessage: (type: any, text: string) => void;
  onRefresh: () => void;
}) {
  const [selectedEntrega, setSelectedEntrega] = useState<any>(null);
  const [showCalificarModal, setShowCalificarModal] = useState(false);

  const handleCalificar = async (entregaId: number, data: { calificacion: number; retroalimentacion?: string }) => {
    try {
      await profesorAPI.actividades.calificarEntrega(entregaId, data);
      showMessage('success', 'Entrega calificada exitosamente');
      setShowCalificarModal(false);
      onRefresh();
    } catch (error) {
      console.error('Error calificando entrega:', error);
      showMessage('error', 'Error al calificar entrega');
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Entregas de Actividad</DialogTitle>
          <DialogDescription>
            Lista de entregas realizadas por los estudiantes
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Calificación</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {entregas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No hay entregas para esta actividad
                  </td>
                </tr>
              ) : (
                entregas.map((entrega) => (
                  <tr key={entrega.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">
                        {entrega.usuario?.nombres} {entrega.usuario?.apellidos}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {new Date(entrega.fechaEntrega).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        entrega.estado === 'entregado' ? 'bg-green-100 text-green-700' :
                        entrega.estado === 'calificado' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {entrega.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {entrega.calificacion !== null && entrega.calificacion !== undefined 
                        ? `${entrega.calificacion} pts` 
                        : 'Sin calificar'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex gap-2">
                        {entrega.archivoUrl && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => window.open(entrega.archivoUrl, '_blank')}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                        {entrega.estado !== 'calificado' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setSelectedEntrega(entrega);
                              setShowCalificarModal(true);
                            }}
                          >
                            Calificar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>

      {/* Modal de Calificación */}
      {showCalificarModal && selectedEntrega && (
        <Dialog open={true} onOpenChange={() => setShowCalificarModal(false)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Calificar Entrega</DialogTitle>
              <DialogDescription>
                {selectedEntrega.usuario?.nombres} {selectedEntrega.usuario?.apellidos}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div>
                <Label>Calificación *</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  placeholder="0"
                  id="calificacion-input"
                />
              </div>
              <div>
                <Label>Retroalimentación</Label>
                <Textarea
                  placeholder="Comentarios para el estudiante..."
                  rows={4}
                  id="retroalimentacion-input"
                />
              </div>
            </div>

            <DialogFooter className="flex gap-3">
              <Button variant="outline" onClick={() => setShowCalificarModal(false)}>
                Cancelar
              </Button>
              <Button onClick={() => {
                const calificacionInput = document.getElementById('calificacion-input') as HTMLInputElement;
                const retroInput = document.getElementById('retroalimentacion-input') as HTMLTextAreaElement;
                
                handleCalificar(selectedEntrega.id, {
                  calificacion: parseFloat(calificacionInput?.value || '0'),
                  retroalimentacion: retroInput?.value || ''
                });
              }}>
                Guardar Calificación
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Dialog>
  );
}



// ==================== COMPONENTES DE TABS ====================

// Tab: Resumen General
function OverviewTab({ 
  cursosProfesor,
  proximasClases,
  loadingClases,
  onNuevaClase,
  onVerCurso
}: { cursosProfesor: Curso[] ; 
  proximasClases: ClaseZoom[];
  loadingClases: boolean;
  onNuevaClase: () => void;
  onVerCurso: (cursoId: number) => void;}) {
  const [stats, setStats] = useState<DashboardStats>({
    totalCursos: 0,
    estudiantesActivos: 0,
    evaluacionesPendientes: 0,
    proximasClases: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarEstadisticas();
  }, [cursosProfesor]);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      
      // Usar los cursos del profesor directamente
      const totalCursos = cursosProfesor.length;
      
      // Contar estudiantes (si los cursos tienen la información)
      let totalEstudiantes = 0;
      cursosProfesor.forEach((curso: any) => {
        if (curso._count?.inscripciones) {
          totalEstudiantes += curso._count.inscripciones;
        }
      });
      
      // Cargar evaluaciones pendientes
      let evaluacionesPendientes = 0;
      try {
        const evalResponse = await profesorAPI.evaluaciones.listarEvaluacionesPendientes();
        const evalData = evalResponse?.data || [];
        evaluacionesPendientes = Array.isArray(evalData) ? evalData.length : 0;
      } catch (e) {
        console.warn('Error cargando evaluaciones:', e);
      }
      
      // Cargar próximas clases
      let proximasClases = 0;
      try {
        const zoomResponse = await profesorAPI.clasesZoom.obtenerProximasClases();
        const zoomData = zoomResponse?.data || [];
        proximasClases = Array.isArray(zoomData) ? zoomData.length : 0;
      } catch (e) {
        console.warn('Error cargando clases Zoom:', e);
      }
      
      setStats({
        totalCursos,
        estudiantesActivos: totalEstudiantes,
        evaluacionesPendientes,
        proximasClases
      });
      
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
     <div className="space-y-6">
      {/* StatCards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Cursos Asignados" value={stats.totalCursos} icon={BookOpen} color="blue" />
        <StatCard title="Estudiantes Activos" value={stats.estudiantesActivos} icon={Users} color="green" />
        <StatCard title="Por Calificar" value={stats.evaluacionesPendientes} icon={FileText} color="orange" />
        <StatCard title="Próximas Clases" value={stats.proximasClases} icon={Calendar} color="purple" />
      </div>

      {/* Mis Cursos (2/3) + Próximas Clases (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Mis Cursos - ocupa 2 columnas */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Mis Cursos</CardTitle>
            <CardDescription>Cursos que tienes asignados actualmente</CardDescription>
          </CardHeader>
          <CardContent>
            {cursosProfesor.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cursosProfesor.map((curso: Curso) => (
                  <div
                    key={curso.id}
                    onClick={() => onVerCurso(curso.id)}
                    className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-purple-200"
                  >
                    <div className="relative h-50 bg-gradient-to-br from-purple-600 to-indigo-700 overflow-hidden">
                      {curso.imagenPortada ? (
                        <img
                          src={curso.imagenPortada}
                          alt={curso.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="h-10 w-10 text-white/30" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button variant="secondary" size="sm" className="gap-2">
                          Ver Contenido <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                      <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded ${
                        curso.activo 
                          ? 'bg-green-500/90 text-white' 
                          : 'bg-gray-500/90 text-white'
                      }`}>
                        {curso.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>

                    <div className="p-3">
                      <h3 className="font-semibold text-sm truncate">{curso.nombre}</h3>
                      <p className="text-xs text-gray-500 truncate">{curso.codigoCurso}</p>

                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-gray-500">
                          {curso.totalUnidades || curso._count?.unidades || 0} unidades
                        </span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">
                          <Users className="h-3 w-3 inline mr-1" />
                          {curso._count?.inscripciones || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No tienes cursos asignados</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Próximas Clases - ocupa 1 columna */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Próximas Clases</CardTitle>
                <CardDescription>Zoom programado</CardDescription>
              </div>
              {proximasClases.length > 0 && (
                <button
                  onClick={onNuevaClase}
                  className="p-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex-shrink-0"
                  aria-label="Nueva clase"
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loadingClases ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : proximasClases.length > 0 ? (
              <div className="space-y-3">
                {proximasClases.map((clase) => (
                  <div
                    key={clase.id}
                    className="border border-gray-200 rounded-lg p-3 hover:border-purple-200 transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <div className="p-1.5 bg-blue-50 rounded-md flex-shrink-0">
                        <Video className="h-3.5 w-3.5 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {clase.titulo}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {new Date(clase.fechaHoraInicio).toLocaleString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {clase.curso?.nombre && (
                          <p className="text-xs text-gray-400 truncate mt-0.5">
                            {clase.curso.nombre}
                          </p>
                        )}
                        
                          <a href={clase.urlZoom}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-purple-600 hover:text-purple-800 mt-2"
                        >
                          <ExternalLink className="h-3 w-3" /> Unirse
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="p-3 bg-purple-50 rounded-full mb-3">
                  <Video className="h-6 w-6 text-purple-400" />
                </div>
                <p className="text-sm text-gray-500 mb-4">
                  No tienes clases programadas
                </p>
                <Button size="sm" onClick={onNuevaClase} className="gap-2">
                  <Plus className="h-4 w-4" /> Crear Clase
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


function SubirContenidoSimple({ 
  unidadId, 
  onSubir, 
  onCancel, 
  archivoSeleccionado, 
  setArchivoSeleccionado,
  loading 
}: { 
  unidadId: number;
  onSubir: (data: any) => void;
  onCancel: () => void;
  archivoSeleccionado: File | null;
  setArchivoSeleccionado: (file: File | null) => void;
  loading: boolean;
}) {
  
  // Función para detectar el tipo de contenido por extensión
  const detectarTipoContenido = (fileName: string): 'pdf' | 'video_zoom' | 'diapositiva' | 'otro' => {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    
    if (['pdf'].includes(extension)) return 'pdf';
    if (['mp4', 'mov', 'avi', 'wmv', 'flv', 'mkv', 'webm'].includes(extension)) return 'video_zoom';
    if (['ppt', 'pptx', 'key', 'odp'].includes(extension)) return 'diapositiva';
    return 'otro';
  };

  // Función para obtener el nombre sin extensión
  const obtenerNombreSinExtension = (fileName: string): string => {
    return fileName.replace(/\.[^/.]+$/, '');
  };

  // Función para obtener el icono según el tipo
  const obtenerIconoTipo = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    if (['pdf'].includes(extension)) return '📄';
    if (['mp4', 'mov', 'avi', 'wmv', 'flv', 'mkv', 'webm'].includes(extension)) return '🎬';
    if (['ppt', 'pptx', 'key', 'odp'].includes(extension)) return '📊';
    return '📁';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!archivoSeleccionado) {
      alert('Por favor selecciona un archivo');
      return;
    }

    // Detectar datos automáticamente
    const tipoContenido = detectarTipoContenido(archivoSeleccionado.name);
    const titulo = obtenerNombreSinExtension(archivoSeleccionado.name);
    const extension = archivoSeleccionado.name.split('.').pop()?.toLowerCase() || '';
    
    // Estimar duración para videos (si es posible)
    let duracionMinutos = undefined;
    if (tipoContenido === 'video_zoom') {
      // Si es video, podrías usar una librería para obtener duración
      // Por ahora dejamos vacío o podrías usar el tamaño como referencia
      duracionMinutos = Math.round(archivoSeleccionado.size / (1024 * 1024 * 5)); // Estimado
    }

    // Crear descripción automática
    const descripcion = `Archivo: ${archivoSeleccionado.name} (${(archivoSeleccionado.size / 1024 / 1024).toFixed(2)} MB)`;

    onSubir({
      unidadId,
      titulo,
      descripcion,
      tipoContenido,
      orden: 1, // Se puede ajustar después
      duracionMinutos
    });
  };

  return (
    
    
    <form onSubmit={handleSubmit} className="space-y-6 py-4">
      {/* Área de drop/upload */}
      <div 
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
          ${archivoSeleccionado 
            ? 'border-green-400 bg-green-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50/50'
          }
        `}
        onDragOver={(e) => {
          e.preventDefault();
          e.currentTarget.classList.add('border-blue-500', 'bg-blue-50');
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
          const files = e.dataTransfer.files;
          if (files.length > 0) {
            setArchivoSeleccionado(files[0]);
          }
        }}
      >
        <input
          type="file"
          id="file-upload-simple"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              setArchivoSeleccionado(e.target.files[0]);
            }
          }}
          required
        />
        
        {archivoSeleccionado ? (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-800">{archivoSeleccionado.name}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-sm text-gray-500">
                    {(archivoSeleccionado.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                    {obtenerIconoTipo(archivoSeleccionado.name)} {detectarTipoContenido(archivoSeleccionado.name)}
                  </span>
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setArchivoSeleccionado(null)}
              className="text-red-600 hover:text-red-700"
            >
              Cambiar archivo
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
              <Upload className="h-10 w-10 text-blue-500" />
            </div>
            <div>
              <p className="font-medium text-gray-700">
                Arrastra tu archivo aquí o haz clic para seleccionar
              </p>
              <p className="text-sm text-gray-400 mt-1">
                Videos, PDFs, Presentaciones y más
              </p>
            </div>
            <Button type="button" variant="outline" size="sm">
              Seleccionar archivo
            </Button>
          </div>
        )}
      </div>

       

      {/* Información automática del archivo */}
      {archivoSeleccionado && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Título automático:</span>
            <span className="font-medium text-gray-800">
              {obtenerNombreSinExtension(archivoSeleccionado.name)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tipo detectado:</span>
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
              {detectarTipoContenido(archivoSeleccionado.name)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tamaño:</span>
            <span className="text-gray-700">
              {(archivoSeleccionado.size / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>
          {detectarTipoContenido(archivoSeleccionado.name) === 'video_zoom' && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Duración estimada:</span>
              <span className="text-gray-700">
                {Math.round(archivoSeleccionado.size / (1024 * 1024 * 5))} min
              </span>
            </div>
          )}
        </div>
      )}

      <DialogFooter className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!archivoSeleccionado || loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Subiendo...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Subir Contenido
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

// Tab: Mis Cursos (con diseño de tarjetas tipo grid)
function CursosTab({ 
  showMessage, 
  cursosProfesor, 
  setCursosProfesor ,
  cursoInicial,
  onCursoAbierto
}: { 
  showMessage: (type: any, text: string) => void;
  cursosProfesor: Curso[];
  setCursosProfesor: React.Dispatch<React.SetStateAction<Curso[]>>;
  cursoInicial?: number | null;
  onCursoAbierto?: () => void;
}) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [showCursoContent, setShowCursoContent] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [contenidos, setContenidos] = useState<Contenido[]>([]);
  const [unidadesAbiertas, setUnidadesAbiertas] = useState<Record<number, boolean>>({});
  const [contenidoAbierto, setContenidoAbierto] = useState<Record<number, boolean>>({});
  const [clasesZoom, setClasesZoom] = useState<ClaseZoom[]>([]);
const [isClaseDialogOpen, setIsClaseDialogOpen] = useState(false);

const [claseZoomForm, setClaseZoomForm] = useState({
    cursoId: 0,
    unidadId: 0,
    titulo: '',
    descripcion: '',
    fechaHoraInicio: '',
    fechaHoraFin: '',
    urlZoom: '',
    passwordZoom: ''
  });
   // Estados para modales de contenido
  const [showSubirContenidoModal, setShowSubirContenidoModal] = useState(false);
  
  const [unidadSeleccionada, setUnidadSeleccionada] = useState<number | null>(null);

  const [showZoomOnly, setShowZoomOnly] = useState(false);
  const [zoomCardHighlight, setZoomCardHighlight] = useState(false);
  
  // Estado para subir archivo
  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);

  const recargarCurso = async (cursoId: number) => {
    await handleVerCurso(cursoId);
  };

  const abrirDialogoClaseZoom = () => {
    if (!showCursoContent) {
      showMessage('warning', 'Primero selecciona un curso');
      return;
    }
    setClaseZoomForm(prev => ({
      ...prev,
      cursoId: showCursoContent
    }));
    setIsClaseDialogOpen(true);
  };

  const handleCreateClaseZoom = async () => {
    const claseData = {
      ...claseZoomForm,
      cursoId: showCursoContent || claseZoomForm.cursoId,
    };

    if (!claseData.cursoId || !claseData.titulo || !claseData.fechaHoraInicio || !claseData.urlZoom) {
      showMessage('error', 'Por favor completa los campos requeridos: título, fecha/hora de inicio y URL de Zoom');
      return;
    }

    setLoading(true);
    try {
      await profesorAPI.clasesZoom.programarClaseZoom(claseData);
      showMessage('success', 'Clase Zoom programada exitosamente');
      
      setClaseZoomForm({
        cursoId: 0,
        unidadId: 0,
        titulo: '',
        descripcion: '',
        fechaHoraInicio: '',
        fechaHoraFin: '',
        urlZoom: '',
        passwordZoom: ''
      });
      
      setIsClaseDialogOpen(false);
      
      // Recargar las clases del curso
      if (showCursoContent) {
        await recargarCurso(showCursoContent);
      }
    } catch (error) {
      console.error('Error creating clase Zoom:', error);
      showMessage('error', 'Error al programar clase Zoom');
    } finally {
      setLoading(false);
    }
  };

  

   // Función para subir contenido (simplificada)
const handleSubirContenido = async (data: any) => {
  try {
    setLoading(true);
    
    const formData = new FormData();
    formData.append('unidadId', data.unidadId.toString());
    formData.append('titulo', data.titulo);
    formData.append('descripcion', data.descripcion || '');
    formData.append('tipoContenido', data.tipoContenido);
    formData.append('orden', data.orden?.toString() || '1');
    
    if (data.duracionMinutos) {
      formData.append('duracionMinutos', data.duracionMinutos.toString());
    }
    
    if (archivoSeleccionado) {
      formData.append('file', archivoSeleccionado);
    }

    const response = await profesorAPI.contenidos.subirContenido(formData);
    
    if (response?.success) {
      showMessage('success', `Contenido "${data.titulo}" subido exitosamente`);
      
      // Recargar el curso
      if (showCursoContent) {
        await recargarCurso(showCursoContent);
      }
      
      setShowSubirContenidoModal(false);
      setArchivoSeleccionado(null);
    } else {
      showMessage('error', response?.message || 'Error al subir contenido');
    }
  } catch (error) {
    console.error('Error subiendo contenido:', error);
    showMessage('error', 'Error al subir contenido');
  } finally {
    setLoading(false);
  }
};

  // Función para eliminar contenido
  // Función para eliminar contenido (ya existente)
const handleEliminarContenido = async (contenidoId: number) => {
  if (!confirm('¿Estás seguro de eliminar este contenido?')) return;
  
  try {
    setLoading(true);
    await profesorAPI.contenidos.eliminarContenido(contenidoId);
    showMessage('success', 'Contenido eliminado exitosamente');
    
    // Recargar el curso
    if (showCursoContent) {
      await recargarCurso(showCursoContent);
    }
  } catch (error) {
    console.error('Error eliminando contenido:', error);
    showMessage('error', 'Error al eliminar contenido');
  } finally {
    setLoading(false);
  }
};


// Función para reemplazar contenido (eliminar + subir nuevo)
const handleReemplazarContenido = async (contenidoId: number, unidadId: number) => {
  if (!confirm('¿Estás seguro de reemplazar este contenido? Se eliminará el actual y se subirá uno nuevo.')) return;
  
  try {
    setLoading(true);
    
    // 1. Eliminar el contenido existente
    await profesorAPI.contenidos.eliminarContenido(contenidoId);
    
    // 2. Abrir modal para subir nuevo contenido
    setUnidadSeleccionada(unidadId);
    setArchivoSeleccionado(null);
    setShowSubirContenidoModal(true);
    
    showMessage('info', 'Contenido eliminado. Ahora puedes subir el nuevo archivo.');
    
  } catch (error) {
    console.error('Error reemplazando contenido:', error);
    showMessage('error', 'Error al reemplazar contenido');
  } finally {
    setLoading(false);
  }
};

 

  // Función para abrir modal de subir contenido
  const abrirModalSubirContenido = (unidadId: number) => {
    setUnidadSeleccionada(unidadId);
    setArchivoSeleccionado(null);
    setShowSubirContenidoModal(true);
  };

  // Función para abrir modal de editar contenido
  

  useEffect(() => {
    cargarCursos();
  }, []);

  useEffect(() => {
  if (cursoInicial) {
    handleVerCurso(cursoInicial);
    onCursoAbierto?.();
  }
}, [cursoInicial]);

  const cargarCursos = async () => {
    try {
      setLoading(true);
      const response = await profesorAPI.cursos.obtenerMisCursosProfesor();
      const cursosData = response?.data || response?.data?.data || [];
      setCursos(Array.isArray(cursosData) ? cursosData : []);
    } catch (error) {
      console.error('Error cargando cursos:', error);
      setCursos([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVerCurso = async (cursoId: number) => {
  setShowCursoContent(cursoId);
  setUnidadesAbiertas({});
  setContenidoAbierto({});
  
  try {
    setLoading(true);
    
    // Cargar unidades del curso
    const unidadesResponse = await profesorAPI.cursos.obtenerUnidadesCurso(cursoId);
    const unidadesData = unidadesResponse?.data || [];
    setUnidades(Array.isArray(unidadesData) ? unidadesData : []);
    
    // Cargar contenidos de cada unidad
    const todosContenidos: Contenido[] = [];
    for (const unidad of unidadesData || []) {
      const contResponse = await profesorAPI.contenidos.obtenerContenidosUnidad(unidad.id);
      const contenidosData = contResponse?.data || [];
      if (Array.isArray(contenidosData)) {
        todosContenidos.push(...contenidosData);
      }
    }
    setContenidos(todosContenidos);
    
    // Cargar clases Zoom del curso
    try {
      const zoomResponse = await profesorAPI.clasesZoom.listarClasesZoom(cursoId);
      const zoomData = zoomResponse?.data || [];
      setClasesZoom(Array.isArray(zoomData) ? zoomData : []);
    } catch (zoomError) {
      console.warn('Error cargando clases Zoom:', zoomError);
      setClasesZoom([]);
    }
    
  } catch (error) {
    console.error('Error cargando detalles del curso:', error);
    showMessage('error', 'Error al cargar detalles del curso');
  } finally {
    setLoading(false);
  }
};

  const handleVolverGrid = () => {
    setShowCursoContent(null);
    setUnidades([]);
    setContenidos([]);
    setClasesZoom([]);
  };

  const toggleUnidad = (unidadId: number) => {
    setUnidadesAbiertas(prev => ({
      ...prev,
      [unidadId]: !prev[unidadId]
    }));
  };

  const toggleContenido = (contenidoId: number) => {
    setContenidoAbierto(prev => ({
      ...prev,
      [contenidoId]: !prev[contenidoId]
    }));
  };

  const getIconoTipoContenido = (tipo: string) => {
    switch (tipo) {
      case 'video_zoom': return <PlayCircle className="h-5 w-5 text-red-500" />;
      case 'pdf': return <FileTextIcon className="h-5 w-5 text-red-600" />;
      case 'diapositiva': return <FileVideo className="h-5 w-5 text-orange-500" />;
      case 'enlace': return <Link className="h-5 w-5 text-blue-500" />;
      default: return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };



  // Componente para Subir Contenido (solo archivo)


  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Mis Cursos</h2>
          <p className="text-gray-500">Gestiona tus cursos y contenido</p>
        </div>
      </div>

      {!showCursoContent ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cursos.length > 0 ? (
            cursos.map((curso: Curso) => (
              <div
                key={curso.id}
                onClick={() => handleVerCurso(curso.id)}
                className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-purple-200"
              >
                <div className="relative h-48 bg-gradient-to-br from-purple-600 to-indigo-700 overflow-hidden">
                  {curso.imagenPortada ? (
                    <img
                      src={curso.imagenPortada}
                      alt={curso.nombre}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="h-16 w-16 text-white/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="secondary" className="gap-2">
                      Ver Contenido <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  <span className={`absolute top-3 right-3 text-xs px-2 py-1 rounded ${
                    curso.activo 
                      ? 'bg-green-500/90 text-white' 
                      : 'bg-gray-500/90 text-white'
                  }`}>
                    {curso.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-lg truncate">{curso.nombre}</h3>
                  <p className="text-sm text-gray-500 truncate">{curso.codigoCurso}</p>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-500">
                      {curso.totalUnidades || curso._count?.unidades || 0} unidades
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500">
                      <Users className="h-3 w-3 inline mr-1" />
                      {curso._count?.inscripciones || 0} estudiantes
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-16">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No tienes cursos asignados</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <Button variant="outline" onClick={handleVolverGrid} className="mb-4">
            ← Volver a cursos
          </Button>

          {/* Información del curso */}
          {(() => {
            const cursoActual = cursos.find(c => c.id === showCursoContent);
            if (!cursoActual) return null;
            
            return (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {cursoActual.imagenPortada ? (
                        <img
                          src={cursoActual.imagenPortada}
                          alt={cursoActual.nombre}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center">
                          <BookOpen className="h-8 w-8 text-white" />
                        </div>
                      )}
                      <div>
                        <CardTitle>{cursoActual.nombre}</CardTitle>
                        <CardDescription>
                          {cursoActual.codigoCurso} • {cursoActual._count?.inscripciones || 0} estudiantes
                        </CardDescription>
                      </div>
                    </div>

                    <Button 
            variant="outline" 
            className={`gap-2 transition-all duration-200 ${
              showZoomOnly 
                ? 'border-blue-500 bg-blue-100 hover:bg-blue-200' 
                : 'border-blue-200 hover:bg-blue-50 hover:border-blue-400'
            }`}
            onClick={() => {
              // Toggle: si está mostrando solo Zoom, mostrar todo; si no, mostrar solo Zoom
              setShowZoomOnly(!showZoomOnly);
              
              // Si vamos a mostrar solo Zoom, hacer scroll a la sección
              if (!showZoomOnly) {
                setTimeout(() => {
                  const zoomSection = document.getElementById('clases-zoom-section');
                  if (zoomSection) {
                    zoomSection.scrollIntoView({ 
                      behavior: 'smooth',
                      block: 'start'
                    });
                  }
                }, 100);
              }
              
              // Resaltar el card
              setZoomCardHighlight(true);
              setTimeout(() => {
                setZoomCardHighlight(false);
              }, 3000);
            }}
          >
            <Video className={`h-4 w-4 ${showZoomOnly ? 'text-blue-700' : 'text-blue-600'}`} />
            <span className="hidden sm:inline">
              {showZoomOnly ? 'Mostrar Todo' : 'Zoom'}
            </span>
            {clasesZoom.length > 0 && (
              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                {clasesZoom.length}
              </span>
            )}
          </Button>
                  </div>
                </CardHeader>
              </Card>
            );
          })()}

          {/* Unidades del Curso - Accordion */}
          {!showZoomOnly && (
          <Card className="border-0 rounded-none shadow-none bg-[#fbfaf9]">
            <CardHeader>
              <CardTitle>Unidades del Curso</CardTitle>
              <CardDescription>Explora las unidades y su contenido</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {unidades.length > 0 ? (
                  unidades.map((unidad: Unidad) => {
                    const estaAbierta = unidadesAbiertas[unidad.id] || false;
                    const contenidosUnidad = contenidos.filter(c => c.unidadId === unidad.id);
                    
                    return (
                      <div 
                        key={unidad.id} 
                        className="border border-gray-300 rounded-lg overflow-hidden shadow-md bg-white  hover:border-purple-200 hover: transition-colors duration-200"
>
                        <button
                          onClick={() => toggleUnidad(unidad.id)}
                          className="w-full flex items-center gap-4 p-4  bg-white border-2 rounded-lg  hover:bg-gray-100 transition-colors duration-200 text-left group"
                        >
                          <div className={`w-3 h-12   bg-blue-500 rounded-full flex-shrink-0 transition-all duration-300 ${
                            estaAbierta ? 'h-10' : 'h-10'
                          }`} />
                          
                          <div className="flex-1 min-w-0 ">
                            <div className="flex items-center gap-2 ">
                              <span className="text-sm font-semibold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">
                                Unidad {unidad.numeroUnidad}
                              </span>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs text-gray-500">
                                {contenidosUnidad.length} {contenidosUnidad.length === 1 ? 'contenido' : 'contenidos'}
                              </span>
                            </div>
                           
                          </div>
                          
                          <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform duration-300 flex-shrink-0 ${
                            estaAbierta ? 'rotate-180' : ''
                          }`} />
                        </button>

                        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          estaAbierta ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
                        }`}>
                          <div className="p-4 pt-0 bg-white border-t border-gray-100">
                           {contenidosUnidad.length > 0 ? (
  <div className="space-y-2">
    {contenidosUnidad.map((contenido) => {
      const contenidoAbiertoEstado = contenidoAbierto[contenido.id] || false;
      
      return (
        
        <div 
          key={contenido.id}
          className="bg-white rounded-lg border border-gray-200 overflow-hidden m-3 hover:border-blue-200 transition-colors duration-200"
        >
          <button
            onClick={() => toggleContenido(contenido.id)}
            className="w-full flex items-center gap-3 p-3 bg-gray-100 hover:bg-gray-50 transition-colors duration-200 text-left"
          >
            <div className="flex-shrink-0">
              {getIconoTipoContenido(contenido.tipoContenido)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800 text-sm">
                {contenido.titulo}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                  {contenido.tipoContenido}
                </span>
                {/*} {contenido.duracionMinutos && (
                  <span className="text-xs text-gray-400">
                    {contenido.duracionMinutos} min
                  </span>
                )} */}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {/* Botón Reemplazar */}
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-8 px-2 text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                onClick={(e) => {
                  e.stopPropagation();
                  handleReemplazarContenido(contenido.id, contenido.unidadId);
                }}
              >
                <Upload className="h-3.5 w-3.5 mr-1" />
                Reemplazar
              </Button>
              
              {/* Botón Eliminar */}
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-8 px-2 text-xs text-red-600 hover:text-red-800 hover:bg-red-50"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEliminarContenido(contenido.id);
                }}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Eliminar
              </Button>
              
              {/* Botón Ver/Descargar */}
              {contenido.urlArchivo && (
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="h-8 w-8 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(contenido.urlArchivo, '_blank');
                  }}
                >
                  <Eye className="h-4 w-4 text-gray-400 hover:text-blue-600" />
                </Button>
              )}
              
              <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${
                contenidoAbiertoEstado ? 'rotate-180' : ''
              }`} />
            </div>
          </button>

          {/* Detalle del contenido (sub-accordion) */}
          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
            contenidoAbiertoEstado ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
          }`}>
            <div className="p-4 pt-2 bg-gray-50/50 border-t border-gray-100">
              {contenido.descripcion && (
                <p className="text-sm text-gray-600 mb-3">
                  {contenido.descripcion}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                {contenido.urlArchivo && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="gap-2"
                    onClick={() => window.open(contenido.urlArchivo, '_blank')}
                  >
                    {contenido.tipoContenido === 'enlace' ? (
                      <Globe className="h-4 w-4" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    {contenido.tipoContenido === 'enlace' ? 'Abrir enlace' : 'Descargar'}
                  </Button>
                )}
                <span className="text-xs text-gray-400 ml-auto">
                  {new Date(contenido.fechaSubida).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      );
    })}
    
    {/* Botón para agregar más contenido */}
    <Button
      variant="outline"
      className="w-full border-dashed border-2 hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 gap-2 mt-2"
      onClick={() => abrirModalSubirContenido(unidad.id)}
    >
      <Plus className="h-4 w-4" />
      Agregar contenido a esta unidad
    </Button>
  </div>
) : (
                              <div className="text-center py-8">
                                <FolderOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500 font-medium">Esta unidad está vacía</p>
                                <p className="text-sm text-gray-400 mt-1">
                                  No hay contenido disponible
                                </p>
                                <Button
      variant="outline"
      className="w-full border-dashed border-2 hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 gap-2 mt-2"
      onClick={() => abrirModalSubirContenido(unidad.id)}
    >
      <Plus className="h-4 w-4" />
      Agregar contenido a esta unidad
    </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                    <FolderOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">No hay unidades en este curso</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>)}

        

          <Dialog open={showSubirContenidoModal} onOpenChange={setShowSubirContenidoModal}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-blue-600" />
                  Subir Contenido
                </DialogTitle>
                <DialogDescription>
                  {unidadSeleccionada && (
                    <span>
                      Subiendo a: <strong>
                        {unidades.find(u => u.id === unidadSeleccionada)?.titulo || 'Unidad seleccionada'}
                      </strong>
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>

              <SubirContenidoSimple
                unidadId={unidadSeleccionada || 0}
                onSubir={handleSubirContenido}
                onCancel={() => {
                  setShowSubirContenidoModal(false);
                  setArchivoSeleccionado(null);
                }}
                archivoSeleccionado={archivoSeleccionado}
                setArchivoSeleccionado={setArchivoSeleccionado}
                loading={loading}
              />
            </DialogContent>
          </Dialog>


          <Dialog open={isClaseDialogOpen} onOpenChange={setIsClaseDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-blue-600" />
              Programar Nueva Clase Zoom
            </DialogTitle>
            <DialogDescription>
              Programa una clase en vivo para el curso seleccionado.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="titulo-clase">Título de la Clase *</Label>
              <Input
                id="titulo-clase"
                value={claseZoomForm.titulo}
                onChange={(e) => setClaseZoomForm({...claseZoomForm, titulo: e.target.value})}
                placeholder="Ej: Clase sobre Marketing Digital"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="descripcion-clase">Descripción</Label>
              <Textarea
                id="descripcion-clase"
                value={claseZoomForm.descripcion}
                onChange={(e) => setClaseZoomForm({...claseZoomForm, descripcion: e.target.value})}
                placeholder="Descripción de la clase"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fecha-inicio">Fecha y Hora Inicio *</Label>
                <Input
                  id="fecha-inicio"
                  type="datetime-local"
                  value={claseZoomForm.fechaHoraInicio}
                  onChange={(e) => setClaseZoomForm({...claseZoomForm, fechaHoraInicio: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label htmlFor="fecha-fin">Fecha y Hora Fin</Label>
                <Input
                  id="fecha-fin"
                  type="datetime-local"
                  value={claseZoomForm.fechaHoraFin}
                  onChange={(e) => setClaseZoomForm({...claseZoomForm, fechaHoraFin: e.target.value})}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="url-zoom">URL de Zoom *</Label>
              <Input
                id="url-zoom"
                value={claseZoomForm.urlZoom}
                onChange={(e) => setClaseZoomForm({...claseZoomForm, urlZoom: e.target.value})}
                placeholder="https://zoom.us/j/123456789"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="password-zoom">Contraseña de Zoom (opcional)</Label>
              <Input
                id="password-zoom"
                type="password"
                value={claseZoomForm.passwordZoom}
                onChange={(e) => setClaseZoomForm({...claseZoomForm, passwordZoom: e.target.value})}
                placeholder="clase123"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsClaseDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleCreateClaseZoom}
              disabled={loading}
            >
              {loading ? 'Programando...' : 'Programar Clase'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      
{showZoomOnly && (
  <Card 
    id="clases-zoom-section"
    
  >
    <CardHeader>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg transition-all duration-300 ${
            zoomCardHighlight ? 'bg-blue-200 scale-110' : 'bg-blue-100'
          }`}>
            <Video className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <CardTitle>Clases Zoom Programadas</CardTitle>
            <CardDescription>
              {clasesZoom.length > 0 
                ? `${clasesZoom.length} clase${clasesZoom.length > 1 ? 's' : ''} programada${clasesZoom.length > 1 ? 's' : ''}`
                : 'No hay clases programadas'}
            </CardDescription>
          </div>
        </div>
        <Button onClick={abrirDialogoClaseZoom} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Clase
        </Button>
      </div>
    </CardHeader>
    <CardContent>
      {clasesZoom.length > 0 ? (
        <div className="space-y-3">
          {clasesZoom.map((clase: ClaseZoom, index) => {
            const [isOpen, setIsOpen] = useState(index === 0);
            
            return (
              <div 
                key={clase.id} 
                className="border rounded-lg overflow-hidden hover:border-blue-300 transition-all duration-200"
              >
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <Video className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold text-gray-800">{clase.titulo}</h4>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-gray-500">
                          {formatearFecha(clase.fechaHoraInicio)}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          clase.estado === 'programada' 
                            ? 'bg-yellow-100 text-yellow-700' 
                            : clase.estado === 'pendiente'
                            ? 'bg-blue-100 text-blue-700'
                            : clase.estado === 'completada'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {clase.estado}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`} />
                </button>
                
                <div className={`overflow-hidden transition-all duration-300 ${
                  isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}>
                  <div className="p-4 pt-2 bg-gray-50 border-t border-gray-100">
                    {clase.descripcion && (
                      <p className="text-sm text-gray-600 mb-3">{clase.descripcion}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>Inicio: {formatearFecha(clase.fechaHoraInicio)}</span>
                      </div>
                      {clase.fechaHoraFin && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>Fin: {formatearFecha(clase.fechaHoraFin)}</span>
                        </div>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="gap-2 border-blue-200 hover:bg-blue-50"
                          asChild
                        >
                          <a href={clase.urlZoom} target="_blank" rel="noopener noreferrer">
                            <Link className="h-4 w-4" />
                            Unirse
                          </a>
                        </Button>
                        <Button size="sm" variant="outline" className="gap-2">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-gradient-to-b from-gray-50 to-white rounded-lg border-2 border-dashed border-gray-200">
          <div className="flex flex-col items-center">
            <div className="p-4 bg-blue-50 rounded-full mb-4">
              <Video className="h-12 w-12 text-blue-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-700">No hay clases programadas</h4>
            <p className="text-sm text-gray-500 mt-1 max-w-sm">
              Programa tu primera clase Zoom para empezar a conectar con los estudiantes
            </p>
            <Button 
              onClick={abrirDialogoClaseZoom} 
              className="mt-4 gap-2"
            >
              <Plus className="h-4 w-4" />
              Programar Primera Clase
            </Button>
          </div>
        </div>
      )}
    </CardContent>
  </Card>
)}
        </div>
      )}
    </div>
  );
}

// Tab: Evaluaciones
function EvaluacionesTab({ showMessage }: { showMessage: (type: any, text: string) => void }) {
  const [filter, setFilter] = useState('pendientes');
  const [evaluaciones, setEvaluaciones] = useState<EvaluacionPendiente[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCalificarModal, setShowCalificarModal] = useState(false);
  const [selectedEvaluacion, setSelectedEvaluacion] = useState<EvaluacionPendiente | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);   

  useEffect(() => {
    cargarEvaluaciones();
  }, [filter]);

  const cargarEvaluaciones = async () => {
    try {
      setLoading(true);
      if (filter === 'pendientes') {
        const response = await profesorAPI.evaluaciones.listarEvaluacionesPendientes();
        const evaluacionesData = response?.data || [];
        setEvaluaciones(Array.isArray(evaluacionesData) ? evaluacionesData : []);
      } else {
        setEvaluaciones([]);
      }
    } catch (error) {
      console.error('Error cargando evaluaciones:', error);
      setEvaluaciones([]);
      showMessage('error', 'Error al cargar evaluaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleCalificar = (evaluacion: EvaluacionPendiente) => {
    setSelectedEvaluacion(evaluacion);
    setShowCalificarModal(true);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Gestión de Evaluaciones</h2>
        <button
        onClick={() => setShowCreateModal(true)} 
         className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          Nueva Evaluación
        </button>
      </div>

      

      <div className="flex gap-2 flex-wrap">
        {['pendientes', 'calificadas', 'todas'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {evaluaciones.length === 0 ? (
        <EmptyState icon={FileText} message="No hay evaluaciones pendientes" />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Evaluación</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Curso</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {evaluaciones.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {item.inscripcionCurso?.usuario?.nombres} {item.inscripcionCurso?.usuario?.apellidos}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{item.evaluacion?.titulo}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{item.inscripcionCurso?.curso?.nombre}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(item.fechaFinalizacion).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button 
                          onClick={() => handleCalificar(item)}
                          className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" /> Calificar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}


      {showCreateModal && (   // 👈 nuevo
        <CreateEvaluacionModal
          onClose={() => {
            setShowCreateModal(false);
            cargarEvaluaciones();
          }}
          showMessage={showMessage}
        />
      )}

      

      {showCalificarModal && selectedEvaluacion && (
        <CalificarModal
          evaluacion={selectedEvaluacion}
          onClose={() => {
            setShowCalificarModal(false);
            cargarEvaluaciones();
          }}
          showMessage={showMessage}
        />
      )}
    </div>
  );
}

// Tab: Contenidos
function ContenidosTab({ showMessage }: { showMessage: (type: any, text: string) => void }) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [selectedCurso, setSelectedCurso] = useState<string>('');
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [contenidos, setContenidos] = useState<Contenido[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    cargarMisCursos();
  }, []);

  useEffect(() => {
    if (selectedCurso) {
      cargarUnidades(parseInt(selectedCurso));
    }
  }, [selectedCurso]);

  const cargarMisCursos = async () => {
    try {
      setLoading(true);
      const response = await profesorAPI.cursos.obtenerMisCursosProfesor();
      const cursosData = response?.data || response?.data?.data || [];
      setCursos(Array.isArray(cursosData) ? cursosData : []);
    } catch (error) {
      console.error('Error cargando mis cursos:', error);
      setCursos([]);
      showMessage('error', 'Error al cargar cursos');
    } finally {
      setLoading(false);
    }
  };

  const cargarUnidades = async (cursoId: number) => {
    try {
      setLoading(true);
      const response = await profesorAPI.cursos.obtenerUnidadesCurso(cursoId);
      const unidadesData = response?.data || [];
      setUnidades(Array.isArray(unidadesData) ? unidadesData : []);
      
      const todosContenidos: Contenido[] = [];
      for (const unidad of unidadesData || []) {
        const contResponse = await profesorAPI.contenidos.obtenerContenidosUnidad(unidad.id);
        const contenidosData = contResponse?.data || [];
        if (Array.isArray(contenidosData)) {
          todosContenidos.push(...contenidosData);
        }
      }
      setContenidos(todosContenidos);
    } catch (error) {
      console.error('Error cargando unidades:', error);
      setUnidades([]);
      setContenidos([]);
      showMessage('error', 'Error al cargar unidades');
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id: number) => {
    if (confirm('¿Estás seguro de eliminar este contenido?')) {
      try {
        await profesorAPI.contenidos.eliminarContenido(id);
        if (selectedCurso) {
          cargarUnidades(parseInt(selectedCurso));
        }
        showMessage('success', 'Contenido eliminado exitosamente');
      } catch (error) {
        console.error('Error eliminando contenido:', error);
        showMessage('error', 'Error al eliminar contenido');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-semibold">Gestión de Contenidos</h2>
        <button
          onClick={() => setShowUploadModal(true)}
          disabled={!selectedCurso}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Upload className="w-4 h-4" />
          Subir Contenido
        </button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Label className="block text-sm font-medium text-gray-700 mb-2">Seleccionar Curso</Label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            value={selectedCurso}
            onChange={(e) => setSelectedCurso(e.target.value)}
          >
            <option value="">Selecciona un curso</option>
            {cursos.map((curso) => (
              <option key={curso.id} value={curso.id.toString()}>{curso.nombre}</option>
            ))}
          </select>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : contenidos.length === 0 ? (
        <EmptyState icon={Upload} message="No hay contenidos. Selecciona un curso y sube material." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contenidos.map((item) => (
            <ContenidoCard key={item.id} contenido={item} onEliminar={handleEliminar} />
          ))}
        </div>
      )}

      {showUploadModal && (
        <UploadModal
          cursos={cursos}
          unidades={unidades.filter(u => u.cursoId === parseInt(selectedCurso))}
          onClose={() => {
            setShowUploadModal(false);
            if (selectedCurso) {
              cargarUnidades(parseInt(selectedCurso));
            }
          }}
          showMessage={showMessage}
        />
      )}
    </div>
  );
}

// Tab: Clases Zoom (con diseño similar al admin)
function ClasesZoomTab({ showMessage }: { showMessage: (type: any, text: string) => void }) {
  const [clases, setClases] = useState<ClaseZoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [zoomCardHighlight, setZoomCardHighlight] = useState(false);

  useEffect(() => {
    cargarClases();
  }, []);

  const cargarClases = async () => {
    try {
      setLoading(true);
      const response = await profesorAPI.clasesZoom.obtenerProximasClases();
      const clasesData = response?.data || [];
      setClases(Array.isArray(clasesData) ? clasesData : []);
    } catch (error) {
      console.error('Error cargando clases:', error);
      setClases([]);
      showMessage('error', 'Error al cargar clases Zoom');
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-semibold">Clases Zoom Programadas</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Programar Clase
        </button>
      </div> 

         

      {showCreateModal && (
        <CreateClaseZoomModal
          onClose={() => {
            setShowCreateModal(false);
            cargarClases();
          }}
          showMessage={showMessage}
        />
      )}
    </div>
  );
}

// ==================== COMPONENTES AUXILIARES ====================

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'orange' | 'purple';
}

function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
    purple: 'bg-purple-500'
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
          </div>
          <div className={`${colors[color]} p-3 rounded-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface QuickActionButtonProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
}

function QuickActionButton({ icon: Icon, label, onClick }: QuickActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition"
    >
      <div className="bg-blue-100 p-2 rounded-lg">
        <Icon className="w-5 h-5 text-blue-600" />
      </div>
      <span className="font-medium text-gray-700">{label}</span>
    </button>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center py-12">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );
}

interface EmptyStateProps {
  icon: React.ElementType;
  message: string;
}

function EmptyState({ icon: Icon, message }: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="p-12 text-center">
        <Icon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">{message}</p>
      </CardContent>
    </Card>
  );
}

interface ContenidoCardProps {
  contenido: Contenido;
  onEliminar: (id: number) => void;
}

function ContenidoCard({ contenido, onEliminar }: ContenidoCardProps) {
  const icons: Record<string, React.ElementType> = {
    pdf: FileText,
    video_zoom: Video,
    diapositiva: BookOpen,
    enlace: Link,
    otro: Upload
  };
  
  const Icon = icons[contenido.tipoContenido] || Upload;

  return (
    <Card className="hover:shadow-md transition">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 flex-1">
            <Icon className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <h4 className="font-medium text-gray-900 text-sm truncate">{contenido.titulo}</h4>
          </div>
        </div>
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">
          {contenido.descripcion || 'Sin descripción'}
        </p>
        <div className="flex justify-between items-center text-xs text-gray-400">
          <span>{new Date(contenido.fechaSubida).toLocaleDateString()}</span>
          <div className="flex gap-2">
            <button className="text-blue-600 hover:text-blue-800">
              <Edit className="w-4 h-4" />
            </button>
            <button 
              onClick={() => onEliminar(contenido.id)}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ==================== MODALES ====================

interface CalificarModalProps {
  evaluacion: EvaluacionPendiente;
  onClose: () => void;
  showMessage: (type: any, text: string) => void;
}

function CalificarModal({ evaluacion, onClose, showMessage }: CalificarModalProps) {
  const [puntuacion, setPuntuacion] = useState('');
  const [retroalimentacion, setRetroalimentacion] = useState('');
  const [saving, setSaving] = useState(false);
  const [detalle, setDetalle] = useState<any>(null);
  const [loadingDetalle, setLoadingDetalle] = useState(true);

  useEffect(() => {
    cargarDetalle();
  }, []);

  const cargarDetalle = async () => {
    try {
      setLoadingDetalle(true);
      const response = await profesorAPI.evaluaciones.obtenerResultado(evaluacion.id);
      setDetalle(response?.data || null);
    } catch (error) {
      console.error('Error cargando detalle del resultado:', error);
    } finally {
      setLoadingDetalle(false);
    }
  };

  const handleGuardar = async () => {
    try {
      setSaving(true);
      await profesorAPI.evaluaciones.calificarEvaluacion(evaluacion.id, {
        puntuacionObtenida: parseFloat(puntuacion),
        retroalimentacion
      });
      showMessage('success', 'Evaluación calificada exitosamente');
      onClose();
    } catch (error) {
      console.error('Error calificando:', error);
      showMessage('error', 'Error al calificar la evaluación');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Calificar Evaluación</DialogTitle>
          <DialogDescription>
            {evaluacion?.inscripcionCurso?.usuario?.nombres} - {evaluacion?.evaluacion?.titulo}
          </DialogDescription>
        </DialogHeader>

        {loadingDetalle ? (
          <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
        ) : (
          <div className="space-y-4 py-2">
            {/* Archivos del examen (si el profesor subió alguno) */}
            {detalle?.evaluacion?.archivos?.length > 0 && (
              <div>
                <Label className="text-xs text-gray-500">Archivos del examen</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {detalle.evaluacion.archivos.map((a: any) => (
                    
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
              </div>
            )}

            {/* Comentario del estudiante */}
            {detalle?.comentarioEstudiante && (
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <Label className="text-xs text-blue-700">Comentario del estudiante</Label>
                <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{detalle.comentarioEstudiante}</p>
              </div>
            )}

            {/* Archivos que subió el estudiante */}
            {detalle?.archivos?.length > 0 && (
              <div>
                <Label className="text-xs text-gray-500">Archivos entregados por el estudiante</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {detalle.archivos.map((a: any) => (
                    
                    <a  key={a.id}
                      href={a.enlaces?.ver || a.urlArchivo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-green-50 border border-green-200 text-green-700 px-2 py-1 rounded flex items-center gap-1 hover:bg-green-100"
                    >
                      <FileText className="h-3 w-3" /> {a.nombre}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Respuestas de preguntas tipo desarrollo */}
            {detalle?.evaluacion?.preguntas?.filter((p: any) => p.tipoPregunta === 'desarrollo').length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs text-gray-500">Respuestas de desarrollo</Label>
                {detalle.evaluacion.preguntas
                  .filter((p: any) => p.tipoPregunta === 'desarrollo')
                  .map((p: any) => (
                    <div key={p.id} className="border border-gray-200 rounded-lg p-3">
                      <p className="text-sm font-medium text-gray-700">{p.pregunta}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {detalle.respuestas?.[p.id] || <span className="text-gray-400">Sin respuesta</span>}
                      </p>
                    </div>
                  ))}
              </div>
            )}

            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Puntuación Obtenida (0-{evaluacion?.evaluacion?.puntuacionMaxima || 20})
              </Label>
              <Input
                type="number"
                min="0"
                max={evaluacion?.evaluacion?.puntuacionMaxima || 20}
                step="0.5"
                value={puntuacion}
                onChange={(e) => setPuntuacion(e.target.value)}
                placeholder="14.5"
              />
            </div>

            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Retroalimentación
              </Label>
              <Textarea
                value={retroalimentacion}
                onChange={(e) => setRetroalimentacion(e.target.value)}
                rows={5}
                placeholder="Escribe comentarios para el estudiante..."
              />
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleGuardar} disabled={saving || !puntuacion}>
            {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Guardar Calificación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}



function CreateEvaluacionModal({
  onClose,
  showMessage,
}: {
  onClose: () => void;
  showMessage: (type: any, text: string) => void;
}) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [formData, setFormData] = useState({
    cursoId: '',
    unidadId: '',
    numeroEvaluacion: '1',
    titulo: '',
    descripcion: '',
    tipo: 'evaluacion_unidad' as 'evaluacion_unidad' | 'examen_final' | 'test',
    puntuacionMaxima: '20',
    puntuacionMinimaAprobacion: '14',
    duracionMinutos: '60',
    intentosPermitidos: '1',
    fechaDisponible: '',
    fechaCierre: '',
    instrucciones: '',
  });
  const [archivos, setArchivos] = useState<File[]>([]);
  const [preguntas, setPreguntas] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    profesorAPI.cursos.obtenerMisCursosProfesor().then((res) => {
      const data = res?.data || [];
      setCursos(Array.isArray(data) ? data : []);
    });
  }, []);

  useEffect(() => {
    if (formData.cursoId) {
      profesorAPI.cursos.obtenerUnidadesCurso(parseInt(formData.cursoId)).then((res) => {
        const data = res?.data || [];
        setUnidades(Array.isArray(data) ? data : []);
      });
    } else {
      setUnidades([]);
    }
  }, [formData.cursoId]);

  const agregarPreguntaVacia = () => {
    setPreguntas((prev) => [
      ...prev,
      {
        pregunta: '',
        tipoPregunta: 'multiple_choice',
        opciones: '',
        respuestaCorrecta: '',
        puntos: '2',
        orden: prev.length + 1,
      },
    ]);
  };

  const actualizarPregunta = (index: number, campo: string, valor: string) => {
    setPreguntas((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [campo]: valor } : p))
    );
  };

  const eliminarPregunta = (index: number) => {
    setPreguntas((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!formData.cursoId || !formData.titulo || !formData.tipo) {
      showMessage('warning', 'Completa curso, título y tipo de evaluación');
      return;
    }

    try {
      setSaving(true);

      // 1. Crear la evaluación (con archivos si hay)
      const respEvaluacion = await profesorAPI.evaluaciones.crearEvaluacion({
        cursoId: parseInt(formData.cursoId),
        unidadId: formData.unidadId ? parseInt(formData.unidadId) : undefined,
        numeroEvaluacion: parseInt(formData.numeroEvaluacion) || 1,
        titulo: formData.titulo,
        descripcion: formData.descripcion || undefined,
        tipo: formData.tipo,
        puntuacionMaxima: parseFloat(formData.puntuacionMaxima) || 20,
        puntuacionMinimaAprobacion: parseFloat(formData.puntuacionMinimaAprobacion) || 14,
        duracionMinutos: parseInt(formData.duracionMinutos) || 60,
        intentosPermitidos: parseInt(formData.intentosPermitidos) || 1,
        fechaDisponible: formData.fechaDisponible || undefined,
        fechaCierre: formData.fechaCierre || undefined,
        instrucciones: formData.instrucciones || undefined,
        archivos,
      });

      const evaluacionId = respEvaluacion?.data?.id ?? respEvaluacion?.data?.evaluacion?.id;

      // 2. Crear cada pregunta (si el profesor agregó alguna)
      if (evaluacionId && preguntas.length > 0) {
        for (const p of preguntas) {
          if (!p.pregunta.trim()) continue;
          await profesorAPI.evaluaciones.agregarPregunta({
            evaluacionId,
            pregunta: p.pregunta,
            tipoPregunta: p.tipoPregunta,
            opciones:
              p.tipoPregunta === 'multiple_choice'
                ? p.opciones.split(',').map((o: string) => o.trim()).filter(Boolean)
                : undefined,
            respuestaCorrecta: p.respuestaCorrecta || undefined,
            puntos: parseFloat(p.puntos) || 1,
            orden: p.orden,
          });
        }
      }

      showMessage('success', 'Evaluación creada exitosamente');
      onClose();
    } catch (error) {
      console.error('Error creando evaluación:', error);
      showMessage('error', 'Error al crear la evaluación');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Nueva Evaluación
          </DialogTitle>
          <DialogDescription>
            Crea un examen o evaluación de unidad, con archivos y preguntas opcionales
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Curso *</Label>
              <Select
                value={formData.cursoId}
                onValueChange={(v) => setFormData({ ...formData, cursoId: v, unidadId: '' })}
              >
                <SelectTrigger><SelectValue placeholder="Seleccionar curso" /></SelectTrigger>
                <SelectContent>
                  {cursos.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Unidad (opcional)</Label>
              <Select
                value={formData.unidadId}
                onValueChange={(v) => setFormData({ ...formData, unidadId: v })}
                disabled={!formData.cursoId}
              >
                <SelectTrigger><SelectValue placeholder="Curso completo" /></SelectTrigger>
                <SelectContent>
                  {unidades.map((u) => (
                    <SelectItem key={u.id} value={u.id.toString()}>{u.titulo}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Título *</Label>
            <Input
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              placeholder="Ej: Examen Final - Módulo 1"
            />
          </div>

          <div>
            <Label>Descripción</Label>
            <Textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              rows={2}
            />
          </div>

          <div>
            <Label>Instrucciones (texto libre, opcional si prefieres preguntas)</Label>
            <Textarea
              value={formData.instrucciones}
              onChange={(e) => setFormData({ ...formData, instrucciones: e.target.value })}
              placeholder="1. ¿Qué es React?&#10;2. Explique useState..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Tipo *</Label>
              <Select
                value={formData.tipo}
                onValueChange={(v: any) => setFormData({ ...formData, tipo: v })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="evaluacion_unidad">Evaluación de unidad</SelectItem>
                  <SelectItem value="examen_final">Examen final</SelectItem>
                  <SelectItem value="test">Test</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Puntuación máxima</Label>
              <Input
                type="number"
                value={formData.puntuacionMaxima}
                onChange={(e) => setFormData({ ...formData, puntuacionMaxima: e.target.value })}
              />
            </div>
            <div>
              <Label>Mínima aprobación</Label>
              <Input
                type="number"
                value={formData.puntuacionMinimaAprobacion}
                onChange={(e) => setFormData({ ...formData, puntuacionMinimaAprobacion: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Duración (min)</Label>
              <Input
                type="number"
                value={formData.duracionMinutos}
                onChange={(e) => setFormData({ ...formData, duracionMinutos: e.target.value })}
              />
            </div>
            <div>
              <Label>Intentos permitidos</Label>
              <Input
                type="number"
                value={formData.intentosPermitidos}
                onChange={(e) => setFormData({ ...formData, intentosPermitidos: e.target.value })}
              />
            </div>
            <div>
              <Label>N° Evaluación</Label>
              <Input
                type="number"
                value={formData.numeroEvaluacion}
                onChange={(e) => setFormData({ ...formData, numeroEvaluacion: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Disponible desde</Label>
              <Input
                type="datetime-local"
                value={formData.fechaDisponible}
                onChange={(e) => setFormData({ ...formData, fechaDisponible: e.target.value })}
              />
            </div>
            <div>
              <Label>Cierra</Label>
              <Input
                type="datetime-local"
                value={formData.fechaCierre}
                onChange={(e) => setFormData({ ...formData, fechaCierre: e.target.value })}
              />
            </div>
          </div>

          {/* Archivos del examen */}
          <div>
            <Label>Archivos del examen (PDF, DOCX, etc.)</Label>
            <Input
              type="file"
              multiple
              onChange={(e) => setArchivos(Array.from(e.target.files || []))}
            />
            {archivos.length > 0 && (
              <ul className="text-xs text-gray-500 mt-1 space-y-0.5">
                {archivos.map((f, i) => <li key={i}>📎 {f.name}</li>)}
              </ul>
            )}
          </div>

          {/* Preguntas interactivas (opcional) */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-2">
              <Label className="text-base">Preguntas interactivas (opcional)</Label>
              <Button type="button" size="sm" variant="outline" onClick={agregarPreguntaVacia} className="gap-1">
                <Plus className="h-3.5 w-3.5" /> Agregar pregunta
              </Button>
            </div>

            {preguntas.map((p, i) => (
              <Card key={i} className="mb-2">
                <CardContent className="p-3 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <Textarea
                      value={p.pregunta}
                      onChange={(e) => actualizarPregunta(i, 'pregunta', e.target.value)}
                      placeholder={`Pregunta ${i + 1}`}
                      rows={2}
                      className="flex-1"
                    />
                    <Button type="button" size="sm" variant="ghost" onClick={() => eliminarPregunta(i)}>
                      <X className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Select
                      value={p.tipoPregunta}
                      onValueChange={(v) => actualizarPregunta(i, 'tipoPregunta', v)}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="multiple_choice">Opción múltiple</SelectItem>
                        <SelectItem value="verdadero_falso">Verdadero/Falso</SelectItem>
                        <SelectItem value="desarrollo">Desarrollo</SelectItem>
                        <SelectItem value="completar">Completar</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      value={p.puntos}
                      onChange={(e) => actualizarPregunta(i, 'puntos', e.target.value)}
                      placeholder="Puntos"
                    />
                    {p.tipoPregunta !== 'desarrollo' && (
                      <Input
                        value={p.respuestaCorrecta}
                        onChange={(e) => actualizarPregunta(i, 'respuestaCorrecta', e.target.value)}
                        placeholder="Respuesta correcta"
                      />
                    )}
                  </div>
                  {p.tipoPregunta === 'multiple_choice' && (
                    <Input
                      value={p.opciones}
                      onChange={(e) => actualizarPregunta(i, 'opciones', e.target.value)}
                      placeholder="Opciones separadas por coma: A, B, C, D"
                    />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Crear Evaluación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface UploadModalProps {
  cursos: Curso[];
  unidades: Unidad[];
  onClose: () => void;
  showMessage: (type: any, text: string) => void;
}



function UploadModal({ cursos, unidades, onClose, showMessage }: UploadModalProps) {
  const [formData, setFormData] = useState({
    cursoId: '',
    unidadId: '',
    titulo: '',
    descripcion: '',
    tipoContenido: 'pdf' as 'pdf' | 'video_zoom' | 'diapositiva' | 'otro',
    orden: 1
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async () => {
    if (!file || !formData.unidadId || !formData.titulo) {
      showMessage('warning', 'Por favor completa todos los campos requeridos');
      return;
    }

    try {
      setUploading(true);
      const formDataUpload = profesorAPI.upload.crearFormDataContenido({
        file,
        unidadId: parseInt(formData.unidadId),
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        tipoContenido: formData.tipoContenido,
        orden: formData.orden
      });

      await profesorAPI.contenidos.subirContenido(formDataUpload);
      showMessage('success', 'Contenido subido exitosamente');
      onClose();
    } catch (error) {
      console.error('Error subiendo contenido:', error);
      showMessage('error', 'Error al subir el contenido');
    } finally {
      setUploading(false);
    }
  };

  return (

    
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Subir Contenido</DialogTitle>
          <DialogDescription>
            Sube material educativo a tu curso
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <Label>Curso *</Label>
            <Select
              value={formData.cursoId}
              onValueChange={(value) => setFormData({...formData, cursoId: value, unidadId: ''})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar curso" />
              </SelectTrigger>
              <SelectContent>
                {cursos.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()}>{c.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Unidad *</Label>
            <Select
              value={formData.unidadId}
              onValueChange={(value) => setFormData({...formData, unidadId: value})}
              disabled={!formData.cursoId}
            >
              <SelectTrigger>
                <SelectValue placeholder={formData.cursoId ? "Seleccionar unidad" : "Primero selecciona un curso"} />
              </SelectTrigger>
              <SelectContent>
                {unidades.map((u) => (
                  <SelectItem key={u.id} value={u.id.toString()}>{u.titulo}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Título *</Label>
            <Input
              value={formData.titulo}
              onChange={(e) => setFormData({...formData, titulo: e.target.value})}
              placeholder="Título del contenido"
            />
          </div>

          <div>
            <Label>Descripción</Label>
            <Textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
              placeholder="Descripción del contenido"
              rows={3}
            />
          </div>

          <div>
            <Label>Tipo *</Label>
            <Select
              value={formData.tipoContenido}
              onValueChange={(value: any) => setFormData({...formData, tipoContenido: value})}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="video_zoom">Video Zoom</SelectItem>
                <SelectItem value="diapositiva">Diapositiva</SelectItem>
                <SelectItem value="otro">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Archivo *</Label>
            <Input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <p className="text-xs text-gray-500 mt-1">
              Formatos: PDF, MP4, PPT, DOC, etc.
            </p>
          </div>

          <div>
            <Label>Orden</Label>
            <Input
              type="number"
              value={formData.orden}
              onChange={(e) => setFormData({...formData, orden: parseInt(e.target.value) || 1})}
              min={1}
            />
          </div>
        </div>

        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={uploading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={uploading}>
            {uploading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Subir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    
  );

  
}

interface CreateClaseZoomModalProps {
  onClose: () => void;
  showMessage: (type: any, text: string) => void;
}



// Componente para Subir Contenido
function SubirContenidoForm({ 
  unidadId, 
  onSubir, 
  onCancel, 
  archivoSeleccionado, 
  setArchivoSeleccionado,
  loading 
}: { 
  unidadId: number;
  onSubir: (data: any) => void;
  onCancel: () => void;
  archivoSeleccionado: File | null;
  setArchivoSeleccionado: (file: File | null) => void;
  loading: boolean;
}) {
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    tipoContenido: 'pdf' as 'pdf' | 'video_zoom' | 'diapositiva' | 'otro' | 'enlace',
    orden: 1,
    duracionMinutos: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.titulo) {
      alert('El título es obligatorio');
      return;
    }
    onSubir({
      ...formData,
      unidadId,
      duracionMinutos: formData.duracionMinutos ? parseInt(formData.duracionMinutos) : undefined
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div>
        <Label>Título *</Label>
        <Input
          value={formData.titulo}
          onChange={(e) => setFormData({...formData, titulo: e.target.value})}
          placeholder="Título del contenido"
          required
        />
      </div>

      <div>
        <Label>Descripción</Label>
        <Textarea
          value={formData.descripcion}
          onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
          placeholder="Descripción del contenido"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Tipo *</Label>
          <Select
            value={formData.tipoContenido}
            onValueChange={(value: any) => setFormData({...formData, tipoContenido: value})}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="video_zoom">Video Zoom</SelectItem>
              <SelectItem value="diapositiva">Diapositiva</SelectItem>
              <SelectItem value="enlace">Enlace</SelectItem>
              <SelectItem value="otro">Otro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Orden</Label>
          <Input
            type="number"
            value={formData.orden}
            onChange={(e) => setFormData({...formData, orden: parseInt(e.target.value) || 1})}
            min={1}
          />
        </div>
      </div>

      <div>
        <Label>Duración (minutos)</Label>
        <Input
          type="number"
          value={formData.duracionMinutos}
          onChange={(e) => setFormData({...formData, duracionMinutos: e.target.value})}
          placeholder="15"
          min={0}
        />
      </div>

      {formData.tipoContenido !== 'enlace' && (
        <div>
          <Label>Archivo</Label>
          <Input
            type="file"
            onChange={(e) => setArchivoSeleccionado(e.target.files?.[0] || null)}
            className="cursor-pointer"
          />
          {archivoSeleccionado && (
            <p className="text-sm text-gray-600 mt-1">{archivoSeleccionado.name}</p>
          )}
        </div>
      )}

      {formData.tipoContenido === 'enlace' && (
        <div>
          <Label>URL</Label>
          <Input
            type="url"
            placeholder="https://ejemplo.com/contenido"
            onChange={(e) => {
              // Para enlaces, podrías guardar la URL directamente
            }}
          />
        </div>
      )}

      <DialogFooter className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          Subir Contenido
        </Button>
      </DialogFooter>
    </form>
  );
}

// Componente para Editar Contenido
function EditarContenidoForm({ 
  contenido, 
  onGuardar, 
  onCancel, 
  loading 
}: { 
  contenido: Contenido | null;
  onGuardar: (data: any) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [formData, setFormData] = useState({
    id: 0,
    titulo: '',
    descripcion: '',
    tipoContenido: 'pdf' as 'pdf' | 'video_zoom' | 'diapositiva' | 'otro' | 'enlace',
    orden: 1,
    duracionMinutos: ''
  });

  useEffect(() => {
    if (contenido) {
      setFormData({
        id: contenido.id,
        titulo: contenido.titulo || '',
        descripcion: contenido.descripcion || '',
        tipoContenido: contenido.tipoContenido || 'pdf',
        orden: contenido.orden || 1,
        duracionMinutos: contenido.duracionMinutos?.toString() || ''
      });
    }
  }, [contenido]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.titulo) {
      alert('El título es obligatorio');
      return;
    }
    onGuardar({
      ...formData,
      duracionMinutos: formData.duracionMinutos ? parseInt(formData.duracionMinutos) : undefined
    });
  };

  if (!contenido) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div>
        <Label>Título *</Label>
        <Input
          value={formData.titulo}
          onChange={(e) => setFormData({...formData, titulo: e.target.value})}
          placeholder="Título del contenido"
          required
        />
      </div>

      <div>
        <Label>Descripción</Label>
        <Textarea
          value={formData.descripcion}
          onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
          placeholder="Descripción del contenido"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Tipo *</Label>
          <Select
            value={formData.tipoContenido}
            onValueChange={(value: any) => setFormData({...formData, tipoContenido: value})}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="video_zoom">Video Zoom</SelectItem>
              <SelectItem value="diapositiva">Diapositiva</SelectItem>
              <SelectItem value="enlace">Enlace</SelectItem>
              <SelectItem value="otro">Otro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Orden</Label>
          <Input
            type="number"
            value={formData.orden}
            onChange={(e) => setFormData({...formData, orden: parseInt(e.target.value) || 1})}
            min={1}
          />
        </div>
      </div>

      <div>
        <Label>Duración (minutos)</Label>
        <Input
          type="number"
          value={formData.duracionMinutos}
          onChange={(e) => setFormData({...formData, duracionMinutos: e.target.value})}
          placeholder="15"
          min={0}
        />
      </div>

      <DialogFooter className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          Guardar Cambios
        </Button>
      </DialogFooter>
    </form>
  );
}

function CreateClaseZoomModal({ onClose, showMessage }: CreateClaseZoomModalProps) {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [formData, setFormData] = useState({
    cursoId: '',
    unidadId: '',
    titulo: '',
    descripcion: '',
    fechaHoraInicio: '',
    fechaHoraFin: '',
    urlZoom: '',
    meetingId: '',
    passwordZoom: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    cargarCursos();
  }, []);

  useEffect(() => {
    if (formData.cursoId) {
      cargarUnidades(parseInt(formData.cursoId));
    }
  }, [formData.cursoId]);

  const cargarCursos = async () => {
    try {
      const response = await profesorAPI.cursos.obtenerMisCursosProfesor();
      const cursosData = response?.data || response?.data?.data || [];
      setCursos(Array.isArray(cursosData) ? cursosData : []);
    } catch (error) {
      console.error('Error cargando cursos:', error);
      showMessage('error', 'Error al cargar cursos');
    }
  };

  const cargarUnidades = async (cursoId: number) => {
    try {
      const response = await profesorAPI.cursos.obtenerUnidadesCurso(cursoId);
      const unidadesData = response?.data || [];
      setUnidades(Array.isArray(unidadesData) ? unidadesData : []);
    } catch (error) {
      console.error('Error cargando unidades:', error);
      setUnidades([]);
    }
  };

  const handleSubmit = async () => {
    if (!formData.cursoId || !formData.titulo || !formData.fechaHoraInicio || !formData.urlZoom) {
      showMessage('warning', 'Por favor completa los campos requeridos');
      return;
    }

    try {
      setSaving(true);
      await profesorAPI.clasesZoom.programarClaseZoom({
        ...formData,
        cursoId: parseInt(formData.cursoId),
        unidadId: formData.unidadId ? parseInt(formData.unidadId) : undefined
      });
      showMessage('success', 'Clase programada exitosamente');
      onClose();
    } catch (error) {
      console.error('Error programando clase:', error);
      showMessage('error', 'Error al programar la clase');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-blue-600" />
            Programar Clase Zoom
          </DialogTitle>
          <DialogDescription>
            Programa una nueva clase en vivo para tus estudiantes
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <Label>Curso *</Label>
            <Select
              value={formData.cursoId}
              onValueChange={(value) => setFormData({...formData, cursoId: value, unidadId: ''})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar curso" />
              </SelectTrigger>
              <SelectContent>
                {cursos.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()}>{c.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Unidad (opcional)</Label>
            <Select
              value={formData.unidadId}
              onValueChange={(value) => setFormData({...formData, unidadId: value})}
              disabled={!formData.cursoId}
            >
              <SelectTrigger>
                <SelectValue placeholder={formData.cursoId ? "Seleccionar unidad" : "Primero selecciona un curso"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No asociar a unidad</SelectItem>
                {unidades.map((u) => (
                  <SelectItem key={u.id} value={u.id.toString()}>{u.titulo}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Título *</Label>
            <Input
              value={formData.titulo}
              onChange={(e) => setFormData({...formData, titulo: e.target.value})}
              placeholder="Ej: Clase sobre Marketing Digital"
            />
          </div>

          <div>
            <Label>Descripción</Label>
            <Textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
              placeholder="Descripción de la clase"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Fecha/Hora Inicio *</Label>
              <Input
                type="datetime-local"
                value={formData.fechaHoraInicio}
                onChange={(e) => setFormData({...formData, fechaHoraInicio: e.target.value})}
              />
            </div>
            <div>
              <Label>Fecha/Hora Fin</Label>
              <Input
                type="datetime-local"
                value={formData.fechaHoraFin}
                onChange={(e) => setFormData({...formData, fechaHoraFin: e.target.value})}
              />
            </div>
          </div>

          <div>
            <Label>URL de Zoom *</Label>
            <Input
              type="url"
              value={formData.urlZoom}
              onChange={(e) => setFormData({...formData, urlZoom: e.target.value})}
              placeholder="https://zoom.us/j/123456789"
            />
          </div>

          <div>
            <Label>Contraseña (opcional)</Label>
            <Input
              type="password"
              value={formData.passwordZoom}
              onChange={(e) => setFormData({...formData, passwordZoom: e.target.value})}
              placeholder="Contraseña de la reunión"
            />
          </div>
        </div>

        <DialogFooter className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Programar Clase
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>



  );
}