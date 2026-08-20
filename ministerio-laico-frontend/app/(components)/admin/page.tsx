"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { 
  // ... otros imports
  ChevronDown, // ← Agregar este
  // ...
} from 'lucide-react';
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Users, BookOpen, BarChart3, Settings, Plus, Edit, Trash2,
  Search, DollarSign, CheckCircle, XCircle, Clock, Video,
  UserCheck, FileText, Calendar, ExternalLink, AlertCircle,
  TrendingUp, GraduationCap, CreditCard, Percent, Layers,
  Upload, PlayCircle, FileVideo, FileTextIcon, CalendarDays,
  Link, Lock, Download, Eye, Maximize, FolderOpen, Globe,
  UserPlus, ChevronRight
} from 'lucide-react';

// Servicios API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Interfaces TypeScript basadas en tu backend
interface Usuario {
  id: number;
  nombres: string;
  apellidos: string;
  email: string;
  dni: string;
  telefono?: string;
  tipoUsuario: 'administrador' | 'profesor' | 'estudiante';
  estado: string;
}

interface Curso {
  id: number;
  nombre: string;
  codigoCurso: string;
  descripcion: string;
  precio: number;
  numeroOrden: number;
  duracionSemanas: number;
  esCurricular?: boolean;
  tieneExamenFinal?: boolean;
  activo?: boolean;
  fechaCreacion?: string;
  totalUnidades?: number;
  imagenPortada?: string;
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
  descripcion: string;
  orden: number;
  contenido?: Contenido[];
  clasesZoom?: ClaseZoom[];
}

interface ClaseZoom {
  id: number;
  cursoId: number;
  unidadId: number;
  titulo: string;
  descripcion: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  urlZoom: string;
  passwordZoom?: string;
  estado: 'programada' | 'en_progreso' | 'finalizada' | 'cancelada';
}

interface Contenido {
  id: number;
  unidadId: number;
  titulo: string;
  descripcion: string;
  tipoContenido: 'video_zoom' | 'pdf' | 'diapositiva' | 'otro' | 'enlace';
  urlArchivo?: string;
  urlEmbed?: string | null;
  driveFileId?: string | null;
  urlThumbnail?: string;
  duracionMinutos?: number;
  orden: number;
  fechaSubida: string;
  tamanoMb?: number;
  enlaces?: {
    ver: string;
    embed: string | null;
    descarga: string;
  };
}

interface Pago {
  id: number;
  monto: number;
  tipoPago: 'matricula' | 'curso';
  estado: 'pendiente_validacion' | 'completado' | 'fallido';
  metodoPago: 'stripe' | 'yape' | 'tarjeta';
  referenciaExterna?: string;
  codigoTransaccion: string;
  fechaPago: string;
  comprobanteUrl?: string;
  detallesPago?: {
    razonRechazo?: string;
    [key: string]: any;
  };
  usuario: Usuario;
}

interface EstadisticasResponse {
  success: boolean;
  data?: {
    conteos: {
      usuarios: number;
      estudiantes: number;
      profesores: number;
      administradores: number;
      cursos: number;
      matriculas: number;
      inscripciones: number;
      pagos: number;
    };
    estados: {
      usuarios: {
        activos: number;
        inactivos: number;
      };
      cursos: {
        activos: number;
        inactivos: number;
      };
      matriculas: {
        activas: number;
        inactivas: number;
      };
      pagos: {
        completados: number;
        pendientes: number;
        fallidos: number;
      };
    };
    monetario: {
      totalRecaudado: number;
      promedioPago: number;
      distribucionPagos: {
        matricula: number;
        curso: number;
        curso_adicional: number;
      };
    };
    progreso: {
      inscripcionesCompletadas: number;
      tasaCompletacion: number;
    };
    crecimiento: {
      usuarios: number;
      cursos: number;
      matriculas: number;
      pagos: number;
      periodo: string;
    };
    recientes: {
      usuarios: Array<{
        id: number;
        nombres: string;
        apellidos: string;
        email: string;
        tipoUsuario: string;
        fechaRegistro: string;
      }>;
      cursos: Array<{
        id: number;
        nombre: string;
        codigoCurso: string;
        activo: boolean;
        fechaCreacion: string;
      }>;
      matriculas: Array<{
        id: number;
        codigoMatricula: string;
        activa: boolean;
        fechaMatricula: string;
        estadoPago: string;
        usuario: {
          nombres: string;
          apellidos: string;
          email: string;
        };
      }>;
      pagos: Array<{
        id: number;
        tipoPago: string;
        monto: string;
        estado: string;
        fechaPago: string;
        usuario: {
          nombres: string;
          apellidos: string;
        };
      }>;
    };
  };
  message?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface ApiUsuariosResponse {
  success: boolean;
  data?: {
    usuarios: Usuario[];
    total: number;
    totalPages: number;
    currentPage: number;
    limit: number;
  };
  message?: string;
}

type MessageType = 'success' | 'error' | 'warning' | 'info' | '';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [contenidos, setContenidos] = useState<Contenido[]>([]);
  const [clasesZoom, setClasesZoom] = useState<ClaseZoom[]>([]);
  const [imagenPortada, setImagenPortada] = useState<File | null>(null);
  const [previewPortada, setPreviewPortada] = useState<string>('');
  const [sidebarMovilAbierto, setSidebarMovilAbierto] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [stats, setStats] = useState({
    totalUsuarios: 0,
    totalCursos: 0,
    pagosPendientes: 0,
    ingresosMes: 0,
    totalEstudiantes: 0,
    totalProfesores: 0,
    totalAdministradores: 0,
    tasaCompletacion: 0,
    promedioPago: 0
  });
  const [loading, setLoading] = useState(false);
  const [estadisticas, setEstadisticas] = useState<any>(null);
  const [cursoSeleccionado, setCursoSeleccionado] = useState<number | null>(null);
  const [unidadSeleccionada, setUnidadSeleccionada] = useState<number | null>(null);
  const [showCursoContent, setShowCursoContent] = useState<number | null>(null);


  const [showZoomOnly, setShowZoomOnly] = useState(false);

  // Formularios
  const [cursoForm, setCursoForm] = useState({
    nombre: '',
    codigoCurso: '',
    descripcion: '',
    precio: '',
    numeroOrden: '',
    duracionSemanas: '4',
    totalUnidades: '4',
    esCurricular: true,
    tieneExamenFinal: true
  });

  const [unidadForm, setUnidadForm] = useState({
    cursoId: 0,
    numeroUnidad: '',
    titulo: '',
    descripcion: '',
    orden: '',
  });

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

  const [contenidoForm, setContenidoForm] = useState({
    unidadId: 0,
    titulo: '',
    descripcion: '',
    tipoContenido: 'video_zoom' as 'video_zoom' | 'pdf' | 'diapositiva' | 'otro' | 'enlace',
    urlArchivo: '',
    duracionMinutos: '',
    orden: ''
  });

  const [pagoDetalle, setPagoDetalle] = useState<Pago | null>(null);
  const [isDetallesPagoOpen, setIsDetallesPagoOpen] = useState(false);
  const [profesores, setProfesores] = useState<Usuario[]>([]);
  const [isAsignarProfesorDialogOpen, setIsAsignarProfesorDialogOpen] = useState(false);
  const [asignarProfesorForm, setAsignarProfesorForm] = useState({
    cursoId: 0,
    profesorId: 0,
    esPrincipal: true
  });

  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isClaseDialogOpen, setIsClaseDialogOpen] = useState(false);
  const [isCursoModalOpen, setIsCursoModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [cursoEditando, setCursoEditando] = useState<Curso | null>(null);
  const [message, setMessage] = useState<{ type: MessageType; text: string }>({
    type: '',
    text: ''
  });





  const [unidadesAbiertas, setUnidadesAbiertas] = useState<Record<number, boolean>>({});
const [contenidoAbierto, setContenidoAbierto] = useState<Record<number, boolean>>({});


const [zoomCardVisible, setZoomCardVisible] = useState(false);
const [zoomCardHighlight, setZoomCardHighlight] = useState(false);



const [isSubirContenidoModalOpen, setIsSubirContenidoModalOpen] = useState(false);

const [unidadParaContenido, setUnidadParaContenido] = useState<number | null>(null);

const toggleUnidad = (unidadId: number) => {
  setUnidadesAbiertas(prev => ({
    ...prev,
    [unidadId]: !prev[unidadId]
  }));
};


const abrirModalSubirContenido = (unidadId: number) => {
  setUnidadParaContenido(unidadId);
  setArchivoSeleccionado(null);
  setIsSubirContenidoModalOpen(true);
};


const handleSubirContenidoSimple = async () => {
  if (!archivoSeleccionado) {
    showMessage('error', 'Por favor selecciona un archivo');
    return;
  }

  if (!unidadParaContenido) {
    showMessage('error', 'No se ha seleccionado una unidad');
    return;
  }

  setLoading(true);
  try {
    const formData = new FormData();
    formData.append('unidadId', unidadParaContenido.toString());
    formData.append('titulo', archivoSeleccionado.name.replace(/\.[^/.]+$/, '')); // Título = nombre del archivo sin extensión
    formData.append('descripcion', ''); // Descripción vacía
    formData.append('orden', '1'); // Orden por defecto
    formData.append('file', archivoSeleccionado);

    // Detectar tipo automáticamente por extensión
    const extension = archivoSeleccionado.name.split('.').pop()?.toLowerCase() || '';
    let tipoContenido = 'otro';
    if (['mp4', 'mov', 'avi', 'wmv', 'flv', 'mkv'].includes(extension)) {
      tipoContenido = 'video_zoom';
    } else if (['pdf'].includes(extension)) {
      tipoContenido = 'pdf';
    } else if (['ppt', 'pptx', 'key'].includes(extension)) {
      tipoContenido = 'diapositiva';
    }
    formData.append('tipoContenido', tipoContenido);

    // Detectar duración automática (para videos)
    if (tipoContenido === 'video_zoom') {
      // Si es video, podrías usar la duración del archivo si tienes una librería
      // Por ahora, dejamos vacío o valor por defecto
      formData.append('duracionMinutos', '0');
    }

    console.log('Subiendo contenido:', {
      unidadId: unidadParaContenido,
      titulo: archivoSeleccionado.name.replace(/\.[^/.]+$/, ''),
      tipo: tipoContenido,
      archivo: archivoSeleccionado.name
    });

    const response = await fetch(`${API_BASE_URL}/contenidos/subir`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();

    if (data.success) {
      showMessage('success', `Contenido "${archivoSeleccionado.name}" subido exitosamente`);
      setArchivoSeleccionado(null);
      setIsSubirContenidoModalOpen(false);
      
      // Recargar los contenidos de la unidad
      if (unidadParaContenido) {
        await loadContenidosPorUnidad(unidadParaContenido);
      }
      
      // Recargar el curso actual
      if (cursoSeleccionado) {
        await handleVerCurso(cursoSeleccionado);
      }
    } else {
      showMessage('error', data.message || 'Error al subir contenido');
    }
  } catch (error) {
    showMessage('error', 'Error al subir contenido: ' + (error as Error).message);
    console.error('Error uploading contenido:', error);
  } finally {
    setLoading(false);
  }
};



// Eliminar contenido
const handleEliminarContenido = async (contenidoId: number) => {
  if (!confirm('¿Estás seguro de eliminar este contenido?')) return;

  setLoading(true);
  try {
    const response = await fetch(`${API_BASE_URL}/contenidos/${contenidoId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

    const data = await response.json();

    if (data.success) {
      showMessage('success', 'Contenido eliminado exitosamente');
      if (cursoSeleccionado) {
        await handleVerCurso(cursoSeleccionado);
      }
    } else {
      showMessage('error', data.message || 'Error al eliminar contenido');
    }
  } catch (error) {
    showMessage('error', 'Error al eliminar contenido');
    console.error('Error eliminando contenido:', error);
  } finally {
    setLoading(false);
  }
};

// Reemplazar contenido (elimina el actual y abre el modal para subir el nuevo)
const handleReemplazarContenido = async (contenidoId: number, unidadId: number) => {
  if (!confirm('¿Estás seguro de reemplazar este contenido? Se eliminará el actual y se subirá uno nuevo.')) return;

  setLoading(true);
  try {
    const response = await fetch(`${API_BASE_URL}/contenidos/${contenidoId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

    const data = await response.json();

    if (data.success) {
      // Refresca la unidad para que desaparezca el contenido eliminado
      await loadContenidosPorUnidad(unidadId);

      // Abre el modal simple de subida, ya apuntando a la misma unidad
      abrirModalSubirContenido(unidadId);

      showMessage('info', 'Contenido eliminado. Ahora puedes subir el nuevo archivo.');
    } else {
      showMessage('error', data.message || 'Error al eliminar contenido');
    }
  } catch (error) {
    showMessage('error', 'Error al reemplazar contenido');
    console.error('Error reemplazando contenido:', error);
  } finally {
    setLoading(false);
  }
};












// Función para toggle de contenido
const toggleContenido = (contenidoId: number) => {
  setContenidoAbierto(prev => ({
    ...prev,
    [contenidoId]: !prev[contenidoId]
  }));
};

  useEffect(() => {
    console.log('AdminDashboard montado, cargando datos...');
    loadDashboardData();
    loadProfesores();
  }, []);

  const loadDashboardData = async () => {
    console.log('Iniciando carga de datos del dashboard');
    setLoading(true);
    try {
      await Promise.all([
        loadEstadisticas(),
        loadCursos(),
        loadUsuarios(),
        loadPagosPendientes(),
      ]);
      console.log('Datos del dashboard cargados exitosamente');
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
      showMessage('error', 'Error al cargar datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  const loadEstadisticas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/admin/estadisticas`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data: EstadisticasResponse = await response.json();
      
      if (data.success && data.data) {
        setEstadisticas(data.data);
        setStats({
          totalUsuarios: data.data.conteos.usuarios,
          totalCursos: data.data.conteos.cursos,
          pagosPendientes: data.data.estados.pagos.pendientes,
          ingresosMes: data.data.monetario.totalRecaudado,
          totalEstudiantes: data.data.conteos.estudiantes,
          totalProfesores: data.data.conteos.profesores,
          totalAdministradores: data.data.conteos.administradores,
          tasaCompletacion: data.data.progreso.tasaCompletacion,
          promedioPago: data.data.monetario.promedioPago
        });
      }
    } catch (error) {
      console.error('Error loading estadísticas:', error);
      showMessage('warning', 'No se pudieron cargar las estadísticas completas');
    }
  };

  const loadProfesores = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/admin/usuarios?tipoUsuario=profesor`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await response.json();
      
      if (data.success && data.data) {
        const profesoresFiltrados = Array.isArray(data.data.usuarios) 
          ? data.data.usuarios.filter((u: Usuario) => u.tipoUsuario === 'profesor')
          : [];
        setProfesores(profesoresFiltrados);
      }
    } catch (error) {
      console.error('Error loading profesores:', error);
    }
  };

  const loadCursos = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/cursos`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data: ApiResponse<Curso[]> = await response.json();
      
      if (data.success && Array.isArray(data.data)) {
        setCursos(data.data);
      } else {
        setCursos([]);
      }
    } catch (error) {
      console.error('Error loading cursos:', error);
      setCursos([]);
      showMessage('error', 'Error al cargar cursos');
    }
  };

  const loadUnidadesPorCurso = async (cursoId: number) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/cursos/${cursoId}/unidades`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
    
    const data: ApiResponse<Unidad[]> = await response.json();
    
    if (data.success && Array.isArray(data.data)) {
      setUnidades(data.data);
      
      // 🔥 NUEVO: Cargar contenidos para TODAS las unidades
      const todasLasUnidades = data.data;
      const promesasContenidos = todasLasUnidades.map(unidad => 
        loadContenidosPorUnidad(unidad.id)
      );
      
      // Esperar a que todos los contenidos se carguen
      await Promise.all(promesasContenidos);
      
      return data.data;
    }
  } catch (error) {
    console.error('Error loading unidades:', error);
    showMessage('error', 'Error al cargar unidades');
  }
  return [];
};

 const loadContenidosPorUnidad = async (unidadId: number) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/contenidos/unidad/${unidadId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
    
    const data: ApiResponse<Contenido[]> = await response.json();
    
    if (data.success && Array.isArray(data.data)) {
      // 🔥 NUEVO: Actualizar el estado correctamente
      setContenidos(prevContenidos => {
        // Eliminar contenidos antiguos de esta unidad
        const otrosContenidos = prevContenidos.filter(c => c.unidadId !== unidadId);
        // Agregar los nuevos contenidos
        const nuevosContenidos = data.data ?? [];
        return [...otrosContenidos, ...nuevosContenidos];
      });
      return data.data;
    }
  } catch (error) {
    console.error('Error loading contenidos:', error);
    showMessage('error', 'Error al cargar contenido');
  }
  return [];
};

  const loadClasesZoomPorCurso = async (cursoId: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/cursos/${cursoId}/clases-zoom`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data: ApiResponse<ClaseZoom[]> = await response.json();
      
      if (data.success && Array.isArray(data.data)) {
        setClasesZoom(data.data);
        return data.data;
      }
    } catch (error) {
      console.error('Error loading clases Zoom:', error);
      showMessage('error', 'Error al cargar clases Zoom');
    }
    return [];
  };

  const loadUsuarios = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/admin/usuarios`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data: ApiUsuariosResponse = await response.json();
      
      if (data.success && data.data && Array.isArray(data.data.usuarios)) {
        setUsuarios(data.data.usuarios);
      } else if (data.success && Array.isArray(data.data)) {
        setUsuarios(data.data as unknown as Usuario[]);
      } else {
        setUsuarios([]);
      }
    } catch (error) {
      console.error('Error loading usuarios:', error);
      setUsuarios([]);
      showMessage('error', 'Error al cargar usuarios');
    }
  };

  const loadPagosPendientes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/pagos/admin/pendientes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success && data.data && Array.isArray(data.data.pagos)) {
        setPagos(data.data.pagos);
      } else {
        setPagos([]);
      }
    } catch (error) {
      console.error('Error loading pagos:', error);
      setPagos([]);
      showMessage('error', 'Error al cargar pagos: ' + (error as Error).message);
    }
  };

  const showMessage = (type: Exclude<MessageType, ''>, text: string) => {
    console.log(`Mensaje [${type}]:`, text);
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  // CRUD Cursos
  const handleCreateCurso = async () => {
     if (!cursoForm.nombre || cursoForm.nombre.trim() === '') {
    showMessage('error', 'Por favor completa el campo "Nombre del Curso"');
    return;
  }
  
  // Validación automática del código (se genera automáticamente)
  if (!cursoForm.codigoCurso || cursoForm.codigoCurso.trim() === '') {
    // Si el código está vacío, generarlo automáticamente
    const codigoAuto = generarCodigoCurso();
    setCursoForm(prev => ({ ...prev, codigoCurso: codigoAuto }));
    // No mostrar error, se auto-completa
  }
  
  if (!cursoForm.precio || parseFloat(cursoForm.precio) <= 0) {
    showMessage('error', 'Por favor ingresa un precio válido (mayor a 0)');
    return;
  }
  
  if (!cursoForm.numeroOrden || parseInt(cursoForm.numeroOrden) <= 0) {
    showMessage('error', 'Por favor ingresa un número de orden válido');
    return;
  }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('nombre', cursoForm.nombre);
      formData.append('codigoCurso', cursoForm.codigoCurso);
      formData.append('descripcion', cursoForm.descripcion);
      formData.append('precio', cursoForm.precio);
      formData.append('numeroOrden', cursoForm.numeroOrden);
      formData.append('duracionSemanas', cursoForm.duracionSemanas);
      formData.append('totalUnidades', cursoForm.totalUnidades);
      formData.append('esCurricular', cursoForm.esCurricular.toString());
      formData.append('tieneExamenFinal', cursoForm.tieneExamenFinal.toString());
      
      if (imagenPortada) {
        formData.append('imagenPortada', imagenPortada);
      }

      const endpoint = isEditMode && cursoEditando 
        ? `${API_BASE_URL}/cursos/${cursoEditando.id}`
        : `${API_BASE_URL}/cursos`;
      
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method: method,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success) {
        showMessage('success', isEditMode ? 'Curso actualizado exitosamente' : 'Curso creado exitosamente');
        setCursoForm({
          nombre: '',
          codigoCurso: '',
          descripcion: '',
          precio: '',
          numeroOrden: '',
          duracionSemanas: '4',
          totalUnidades: '4',
          esCurricular: true,
          tieneExamenFinal: true
        });
        setImagenPortada(null);
        setPreviewPortada('');
        setIsCursoModalOpen(false);
        loadCursos();
        loadEstadisticas();
        // Si estaba viendo el contenido de un curso, recargarlo
        if (showCursoContent) {
          handleVerCurso(showCursoContent);
        }
      } else {
        showMessage('error', data.message || (isEditMode ? 'Error al actualizar curso' : 'Error al crear curso'));
      }
    } catch (error) {
      showMessage('error', isEditMode ? 'Error al actualizar curso' : 'Error al crear curso');
      console.error('Error creating/updating curso:', error);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalCrearCurso = () => {
    setIsEditMode(false);
    setCursoEditando(null);
    const codigoAuto = generarCodigoCurso();
    const siguienteOrden = cursos.length + 1;


    setCursoForm({
      nombre: '',
      codigoCurso: codigoAuto,
      descripcion: '',
      precio: '',
      numeroOrden: siguienteOrden.toString(),
      duracionSemanas: '4',
      totalUnidades: '4',
      esCurricular: true,
      tieneExamenFinal: true
    });
    setImagenPortada(null);
    setPreviewPortada('');
    setIsCursoModalOpen(true);
  };

  const abrirModalEditarCurso = (curso: Curso) => {
    setIsEditMode(true);
    setCursoEditando(curso);
    setCursoForm({
      nombre: curso.nombre || '',
      codigoCurso: curso.codigoCurso || '',
      descripcion: curso.descripcion || '',
      precio: curso.precio?.toString() || '0',
      numeroOrden: curso.numeroOrden?.toString() || '1',
      duracionSemanas: curso.duracionSemanas?.toString() || '4',
      totalUnidades: (curso.totalUnidades || 4).toString(),
      esCurricular: curso.esCurricular ?? true,
      tieneExamenFinal: curso.tieneExamenFinal ?? true
    });
    setImagenPortada(null);
    setPreviewPortada('');
    setIsCursoModalOpen(true);
  };

  const handleDeleteCurso = async (id: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm('¿Estás seguro de eliminar este curso?')) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/cursos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success) {
        showMessage('success', 'Curso eliminado exitosamente');
        loadCursos();
        loadEstadisticas();
        if (showCursoContent === id) {
          setShowCursoContent(null);
          setCursoSeleccionado(null);
        }
      } else {
        showMessage('error', data.message || 'Error al eliminar curso');
      }
    } catch (error) {
      showMessage('error', 'Error al eliminar curso');
      console.error('Error deleting curso:', error);
    }
  };

  const handlePortadaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImagenPortada(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewPortada(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Ver contenido del curso
  const handleVerCurso = async (cursoId: number) => {
  setShowCursoContent(cursoId);
  setCursoSeleccionado(cursoId);
  setUnidadSeleccionada(null);
  setContenidos([]); // Limpiar contenidos viejos
  setUnidadesAbiertas({}); // Resetear unidades abiertas
  setContenidoAbierto({}); // Resetear contenidos abiertos
  
  await Promise.all([
    loadUnidadesPorCurso(cursoId),
    loadClasesZoomPorCurso(cursoId)
  ]);
};

  // Volver a la vista de grid
  const handleVolverGrid = () => {
    setShowCursoContent(null);
    setCursoSeleccionado(null);
    setUnidadSeleccionada(null);
    setUnidades([]);
    setContenidos([]);
    setClasesZoom([]);
  };

  // Gestión de Unidades
  const handleCreateUnidad = async () => {
    const unidadData = {
      ...unidadForm,
      cursoId: cursoSeleccionado || unidadForm.cursoId,
      numeroUnidad: parseInt(unidadForm.numeroUnidad) || 1,
      orden: parseInt(unidadForm.orden) || 1
    };

    if (!unidadData.cursoId || !unidadData.titulo || !unidadData.orden) {
      showMessage('error', 'Por favor completa los campos requeridos: título y orden');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/cursos/unidades`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(unidadData)
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success) {
        showMessage('success', 'Unidad creada exitosamente');
        setUnidadForm({
          cursoId: 0,
          numeroUnidad: '',
          titulo: '',
          descripcion: '',
          orden: ''
        });
        setIsDialogOpen(false);
        if (cursoSeleccionado) {
          await loadUnidadesPorCurso(cursoSeleccionado);
        }
      } else {
        showMessage('error', data.message || 'Error al crear unidad');
      }
    } catch (error) {
      showMessage('error', 'Error al crear unidad');
      console.error('Error creating unidad:', error);
    } finally {
      setLoading(false);
    }
  };

  // Gestión de Clases Zoom
  const handleCreateClaseZoom = async () => {
    const claseData = {
      ...claseZoomForm,
      cursoId: cursoSeleccionado || claseZoomForm.cursoId,
      unidadId: claseZoomForm.unidadId || 0
    };

    if (!claseData.cursoId || !claseData.titulo || !claseData.fechaHoraInicio || !claseData.urlZoom) {
      showMessage('error', 'Por favor completa los campos requeridos: título, fecha/hora de inicio y URL de Zoom');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/cursos/clases-zoom`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(claseData)
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success) {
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
        if (cursoSeleccionado) {
          await loadClasesZoomPorCurso(cursoSeleccionado);
        }
      } else {
        showMessage('error', data.message || 'Error al programar clase Zoom');
      }
    } catch (error) {
      showMessage('error', 'Error al programar clase Zoom');
      console.error('Error creating clase Zoom:', error);
    } finally {
      setLoading(false);
    }
  };

  // Gestión de Contenido
  const handleUploadContenido = async () => {
    const contenidoData = {
      ...contenidoForm,
      unidadId: unidadSeleccionada || contenidoForm.unidadId,
      orden: parseInt(contenidoForm.orden) || 1,
      duracionMinutos: contenidoForm.duracionMinutos ? parseInt(contenidoForm.duracionMinutos) : undefined
    };

    if (!contenidoData.unidadId || !contenidoData.titulo) {
      showMessage('error', 'Por favor completa los campos requeridos: título');
      return;
    }

    if (contenidoData.tipoContenido === 'enlace' && !contenidoData.urlArchivo) {
      showMessage('error', 'Para contenido tipo enlace, debes proporcionar una URL');
      return;
    }

    if (contenidoData.tipoContenido !== 'enlace' && !archivoSeleccionado) {
      showMessage('error', 'Para contenido que no es enlace, debes seleccionar un archivo');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('unidadId', contenidoData.unidadId.toString());
      formData.append('titulo', contenidoData.titulo);
      formData.append('descripcion', contenidoData.descripcion || '');
      formData.append('tipoContenido', contenidoData.tipoContenido);
      formData.append('orden', contenidoData.orden.toString());
      
      if (contenidoData.duracionMinutos) {
        formData.append('duracionMinutos', contenidoData.duracionMinutos.toString());
      }
      
      if (archivoSeleccionado) {
        formData.append('file', archivoSeleccionado);
      } else if (contenidoData.urlArchivo) {
        formData.append('urlArchivo', contenidoData.urlArchivo);
      }

      const response = await fetch(`${API_BASE_URL}/contenidos/subir`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Error HTTP: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        showMessage('success', 'Contenido subido exitosamente');
        setContenidoForm({
          unidadId: 0,
          titulo: '',
          descripcion: '',
          tipoContenido: 'video_zoom',
          urlArchivo: '',
          duracionMinutos: '',
          orden: ''
        });
        setArchivoSeleccionado(null);
        if (unidadSeleccionada) {
          await loadContenidosPorUnidad(unidadSeleccionada);
        }
      } else {
        showMessage('error', data.message || 'Error al subir contenido');
      }
    } catch (error) {
      showMessage('error', 'Error al subir contenido: ' + (error as Error).message);
      console.error('Error uploading contenido:', error);
    } finally {
      setLoading(false);
    }
  };

  // Asignar profesor
  const handleAsignarProfesor = async () => {
    if (!asignarProfesorForm.cursoId || !asignarProfesorForm.profesorId) {
      showMessage('error', 'Por favor selecciona un curso y un profesor');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/cursos/asignar-profesor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(asignarProfesorForm)
      });
      
      const data = await response.json();
      
      if (data.success) {
        showMessage('success', 'Profesor asignado exitosamente');
        setAsignarProfesorForm({
          cursoId: 0,
          profesorId: 0,
          esPrincipal: true
        });
        setIsAsignarProfesorDialogOpen(false);
        if (cursoSeleccionado) {
          await loadCursos(); // Recargar cursos para actualizar la lista
          await handleVerCurso(cursoSeleccionado);
        }
      } else {
        showMessage('error', data.message || 'Error al asignar profesor');
      }
    } catch (error) {
      showMessage('error', 'Error al asignar profesor');
      console.error('Error asignando profesor:', error);
    } finally {
      setLoading(false);
    }
  };

  const abrirDialogoAsignarProfesor = () => {
    if (!cursoSeleccionado) {
      showMessage('warning', 'Primero selecciona un curso');
      return;
    }
    setAsignarProfesorForm(prev => ({
      ...prev,
      cursoId: cursoSeleccionado
    }));
    setIsAsignarProfesorDialogOpen(true);
  };

  // Confirmar/Rechazar Pagos
  const handleConfirmarPago = async (pagoId: number) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/pagos/admin/${pagoId}/validar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          accion: 'aprobar'
        })
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success) {
        showMessage('success', 'Pago confirmado exitosamente');
        await loadPagosPendientes();
        await loadEstadisticas();
      } else {
        showMessage('error', data.message || 'Error al confirmar pago');
      }
    } catch (error) {
      showMessage('error', 'Error al confirmar pago');
      console.error('Error confirming pago:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRechazarPago = async (pagoId: number) => {
    const razonRechazo = prompt('Motivo del rechazo:');
    if (!razonRechazo) {
      showMessage('warning', 'Debes ingresar un motivo para rechazar el pago');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/pagos/admin/${pagoId}/validar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          accion: 'rechazar',
          razonRechazo
        })
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success) {
        showMessage('success', 'Pago rechazado exitosamente');
        await loadPagosPendientes();
        await loadEstadisticas();
      } else {
        showMessage('error', data.message || 'Error al rechazar pago');
      }
    } catch (error) {
      showMessage('error', 'Error al rechazar pago');
      console.error('Error rejecting pago:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerDetallesPago = (pago: Pago) => {
    setPagoDetalle(pago);
    setIsDetallesPagoOpen(true);
  };

  const handleSeleccionarUnidad = async (unidadId: number) => {
  setUnidadSeleccionada(unidadId);
  setContenidoForm(prev => ({
    ...prev,
    unidadId
  }));
  
  // Si los contenidos de esta unidad no están cargados, cargarlos
  const contenidosExistentes = contenidos.filter(c => c.unidadId === unidadId);
  if (contenidosExistentes.length === 0) {
    await loadContenidosPorUnidad(unidadId);
  }
  
  // Auto-abrir la unidad seleccionada
  setUnidadesAbiertas(prev => ({
    ...prev,
    [unidadId]: true
  }));
};

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setArchivoSeleccionado(e.target.files[0]);
    }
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

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const abrirDialogoUnidad = () => {
    if (!cursoSeleccionado) {
      showMessage('warning', 'Primero selecciona un curso');
      return;
    }
    setUnidadForm(prev => ({
      ...prev,
      cursoId: cursoSeleccionado,
      numeroUnidad: (unidades.length + 1).toString(),
      orden: (unidades.length + 1).toString()
    }));
    setIsDialogOpen(true);
  };

  const abrirDialogoClaseZoom = () => {
    if (!cursoSeleccionado) {
      showMessage('warning', 'Primero selecciona un curso');
      return;
    }
    setClaseZoomForm(prev => ({
      ...prev,
      cursoId: cursoSeleccionado
    }));
    setIsClaseDialogOpen(true);
  };

  const filteredUsuarios = Array.isArray(usuarios) 
    ? usuarios.filter((usuario: Usuario) => {
        const searchLower = searchTerm.toLowerCase();
        return (
          usuario.nombres?.toLowerCase().includes(searchLower) ||
          usuario.apellidos?.toLowerCase().includes(searchLower) ||
          usuario.dni?.includes(searchTerm) ||
          usuario.email?.toLowerCase().includes(searchLower)
        );
      })
    : [];

  const getUserData = () => {
    try {
      const userData = localStorage.getItem('user');
      return userData ? JSON.parse(userData) : null;
    } catch {
      return null;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('refreshToken');
    window.location.href = '/';
  };

  const currentUser = getUserData();

  if (loading && !cursos.length && !usuarios.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }



  // Función para generar código de curso automáticamente
const generarCodigoCurso = () => {
  // Opción 1: Basado en el nombre (ej: MARKETING -> MKT)
  const nombre = cursoForm.nombre.trim();
  if (nombre) {
    const palabras = nombre.split(' ');
    let codigo = '';
    if (palabras.length === 1) {
      // Si es una sola palabra, tomar las primeras 3 letras en mayúscula
      codigo = nombre.substring(0, 3).toUpperCase();
    } else {
      // Si son varias palabras, tomar la primera letra de cada una
      codigo = palabras.map(p => p.charAt(0).toUpperCase()).join('');
    }
    
    // Agregar número aleatorio de 3 dígitos para evitar duplicados
    const numAleatorio = Math.floor(Math.random() * 900 + 100);
    return `${codigo}${numAleatorio}`;
  }
  
  // Opción 2: Código por defecto con timestamp
  return `CUR${Date.now().toString().slice(-6)}`;
};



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
          <h2 className="font-bold text-lg">Panel Admin</h2>
          <p className="text-xs text-purple-200 mt-1">Ministerio Laico</p>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {[
            { key: 'overview', label: 'General', icon: BarChart3 },
            { key: 'cursos', label: 'Cursos', icon: BookOpen },
          
            { key: 'usuarios', label: 'Usuarios', icon: Users },
            { key: 'pagos', label: 'Pagos', icon: DollarSign },
            { key: 'profesores', label: 'Profesores Asignados', icon: UserCheck }
          ].map(({ key, label, icon: Icon }) => (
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
                {currentUser.nombres?.charAt(0) || 'A'}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-xs truncate">
                  {currentUser.nombres} {currentUser.apellidos}
                </p>
                <p className="text-[11px] text-purple-200 truncate">
                  {currentUser.tipoUsuario || 'Administrador'}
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
            onClick={() => setSidebarMovilAbierto(false)}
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
              <h2 className="font-bold text-lg">Panel Admin</h2>
              <p className="text-xs text-purple-200 mt-1">Ministerio Laico</p>
            </div>

            <nav className="flex-1 px-3 py-6 space-y-1">
              {[
                { key: 'overview', label: 'General', icon: BarChart3 },
                { key: 'cursos', label: 'Cursos', icon: BookOpen },
                { key: 'contenido', label: 'Contenido', icon: FileText },
                { key: 'usuarios', label: 'Usuarios', icon: Users },
                { key: 'pagos', label: 'Pagos', icon: DollarSign },
                { key: 'profesores', label: 'Profesores Asignados', icon: UserCheck }
              ].map(({ key, label, icon: Icon }) => (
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

        {/* Tabs Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">

          {/* Overview Tab */}
          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Acciones Rápidas</CardTitle>
                <CardDescription>Gestiona el sistema desde aquí</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button onClick={abrirModalCrearCurso} variant="outline" className="h-24 flex flex-col gap-2">
                  <Plus className="h-6 w-6" />
                  Crear Nuevo Curso
                </Button>
                <Button onClick={() => setActiveTab('usuarios')} variant="outline" className="h-24 flex flex-col gap-2">
                  <UserCheck className="h-6 w-6" />
                  Gestionar Usuarios
                </Button>
                <Button onClick={() => setActiveTab('pagos')} variant="outline" className="h-24 flex flex-col gap-2">
                  <DollarSign className="h-6 w-6" />
                  Revisar Pagos
                </Button>
                <Button variant="outline" className="h-24 flex flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  Ver Reportes
                </Button>
                <Button variant="outline" className="h-24 flex flex-col gap-2">
                  <Video className="h-6 w-6" />
                  Programar Clases
                </Button>
                <Button variant="outline" className="h-24 flex flex-col gap-2">
                  <Settings className="h-6 w-6" />
                  Configuración
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Usuarios Recientes</CardTitle>
                  <CardDescription>Últimos usuarios registrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {estadisticas?.recientes?.usuarios?.slice(0, 5).map((usuario: any) => (
                      <div key={usuario.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                          {usuario.nombres?.charAt(0) || 'U'}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{usuario.nombres} {usuario.apellidos}</p>
                          <p className="text-sm text-gray-500">{usuario.email}</p>
                          <span className={`text-xs px-2 py-1 mt-1 rounded ${
                            usuario.tipoUsuario === 'administrador' 
                              ? 'bg-red-100 text-red-700' 
                              : usuario.tipoUsuario === 'profesor'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {usuario.tipoUsuario}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          {new Date(usuario.fechaRegistro).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pagos Recientes</CardTitle>
                  <CardDescription>Últimas transacciones</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {estadisticas?.recientes?.pagos?.slice(0, 5).map((pago: any) => (
                      <div key={pago.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          pago.estado === 'completado' 
                            ? 'bg-green-100 text-green-600' 
                            : pago.estado === 'pendiente_validacion'
                            ? 'bg-yellow-100 text-yellow-600'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          <DollarSign className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">S/ {pago.monto}</p>
                          <p className="text-sm text-gray-500">
                            {pago.tipoPago === 'matricula' ? 'Matrícula' : 'Curso'} • {pago.usuario.nombres}
                          </p>
                          <span className={`text-xs px-2 py-1 mt-1 rounded ${
                            pago.estado === 'completado' 
                              ? 'bg-green-100 text-green-700' 
                              : pago.estado === 'pendiente_validacion'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {pago.estado}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          {new Date(pago.fechaPago).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Cursos Recientes</CardTitle>
                <CardDescription>Últimos cursos creados</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {estadisticas?.recientes?.cursos?.slice(0, 4).map((curso: any) => (
                    <div key={curso.id} className="p-4 border rounded-lg">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold">
                          {curso.nombre?.charAt(0) || 'C'}
                        </div>
                        <div>
                          <p className="font-medium">{curso.nombre}</p>
                          <p className="text-sm text-gray-500">{curso.codigoCurso}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        <span className={`text-xs px-2 py-1 rounded ${
                          curso.activo 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {curso.activo ? 'Activo' : 'Inactivo'}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(curso.fechaCreacion).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cursos Tab - NUEVO DISEÑO EN CUADROS */}
          <TabsContent value="cursos">
            <div className="space-y-6">
              {/* Header con acciones */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Cursos</h2>
                  <p className="text-gray-500">Gestiona todos los cursos del sistema</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={abrirModalCrearCurso}>
                    <Plus className="h-4 w-4 mr-1" />
                    Nuevo Curso
                  </Button>
                </div>
              </div>

              {/* Vista de Cuadrícula de Cursos */}
              {!showCursoContent ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {Array.isArray(cursos) && cursos.length > 0 ? (
                    cursos.map((curso: Curso) => (
                      <div
                        key={curso.id}
                        onClick={() => handleVerCurso(curso.id)}
                        className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-purple-200"
                      >
                        {/* Portada del curso */}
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
                          {/* Overlay en hover */}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button variant="secondary" className="gap-2">
                              Ver Contenido <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                          {/* Badge de estado */}
                          <span className={`absolute top-3 right-3 text-xs px-2 py-1 rounded ${
                            curso.activo 
                              ? 'bg-green-500/90 text-white' 
                              : 'bg-gray-500/90 text-white'
                          }`}>
                            {curso.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>

                        {/* Información del curso */}
                        <div className="p-4">
                          <h3 className="font-semibold text-lg truncate">{curso.nombre}</h3>
                          <p className="text-sm text-gray-500 truncate">{curso.codigoCurso}</p>
                          
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-sm font-bold text-purple-600">
                              S/ {curso.precio}
                            </span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-500">
                              {curso.totalUnidades || 0} unidades
                            </span>
                          </div>

                          {/* Profesores asignados */}
                          {curso.profesores && curso.profesores.length > 0 ? (
                            <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                              <UserCheck className="h-3 w-3" />
                              <span>
                                {curso.profesores.length} profesor
                                {curso.profesores.length > 1 ? 'es' : ''}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 mt-2 text-xs text-red-500">
                              <UserCheck className="h-3 w-3" />
                              <span>Sin profesor</span>
                            </div>
                          )}

                          {/* Acciones */}
                          <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                abrirModalEditarCurso(curso);
                              }}
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 text-red-600 hover:text-red-700 hover:border-red-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCurso(curso.id, e);
                              }}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Eliminar
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-16">
                      <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No hay cursos registrados</p>
                      <Button onClick={abrirModalCrearCurso} className="mt-4">
                        <Plus className="h-4 w-4 mr-1" />
                        Crear primer curso
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                // Vista de contenido del curso seleccionado
                <div className="space-y-6">
                  {/* Botón para volver */}
                  <Button
                    variant="outline"
                    onClick={handleVolverGrid}
                    className="mb-4"
                  >
                    ← Volver a cursos
                  </Button>

                  {/* Información del curso seleccionado */}
{(() => {
  const cursoActual = cursos.find(c => c.id === showCursoContent);
  if (!cursoActual) return null;
  
  // Obtener el profesor principal
  const profesorPrincipal = cursoActual.profesores?.find(p => p.esPrincipal);
  const tieneProfesores = cursoActual.profesores && cursoActual.profesores.length > 0;
  
  // Obtener nombre del profesor principal o el primero
  const nombreProfesor = profesorPrincipal 
    ? `${profesorPrincipal.profesor.nombres} ${profesorPrincipal.profesor.apellidos}`
    : cursoActual.profesores && cursoActual.profesores.length > 0
      ? `${cursoActual.profesores[0].profesor.nombres} ${cursoActual.profesores[0].profesor.apellidos}`
      : null;
  
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Info del curso - Izquierda */}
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
                {cursoActual.codigoCurso} • S/ {cursoActual.precio}
              </CardDescription>
              {profesorPrincipal && (
                <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                  <UserCheck className="h-4 w-4 text-green-600" />
                  <span>Profesor: {profesorPrincipal.profesor.nombres} {profesorPrincipal.profesor.apellidos}</span>
                </div>
              )}
            </div>
          </div>

          {/* Botones de acción - Derecha */}
          <div className="flex flex-wrap gap-2">
            {/* Botón Zoom */}
            {/* Botón Zoom - Actualizado */}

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
    {showZoomOnly ? 'Contenido' : 'Zoom'}
  </span>
  {clasesZoom.length > 0 && (
    <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
      {clasesZoom.length}
    </span>
  )}
</Button>

            {/* Botón Profesores Asignados - CON NOMBRE DEL PROFESOR */}
            <Button 
              variant={tieneProfesores ? "outline" : "outline"} 
              className={`gap-2 transition-all duration-200 ${
                tieneProfesores 
                  ? 'border-green-300 bg-green-50 hover:bg-green-100 hover:border-green-400' 
                  : 'border-orange-200 bg-orange-50 hover:bg-orange-100 hover:border-orange-400'
              }`}
              onClick={() => {
                if (tieneProfesores) {
                  const profesoresList = cursoActual.profesores?.map(p => 
                    `• ${p.profesor.nombres} ${p.profesor.apellidos}${p.esPrincipal ? ' ⭐ Principal' : ''}`
                  ).join('\n');
                  
                  const cambiar = confirm(
                    `👨‍🏫 Profesores asignados a "${cursoActual.nombre}":\n\n${profesoresList}\n\n¿Deseas asignar/cambiar el profesor?`
                  );
                  
                  if (cambiar) {
                    abrirDialogoAsignarProfesor();
                  }
                } else {
                  abrirDialogoAsignarProfesor();
                }
              }}
            >
              <UserCheck className={`h-4 w-4 ${
                tieneProfesores ? 'text-green-600' : 'text-orange-500'
              }`} />
              
              {/* Mostrar nombre del profesor o "Sin profesor" */}
              <span className="hidden sm:inline max-w-[120px] truncate">
                {tieneProfesores ? (
                  nombreProfesor
                ) : (
                  <span className="text-orange-600">Sin profesor</span>
                )}
              </span>
              
              {/* Badge con cantidad */}
              {tieneProfesores && (
                <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
                  {cursoActual.profesores?.length}
                </span>
              )}
            </Button>

            {/* Botón Editar */}
           {/*}<Button 
              variant="outline" 
              className="gap-2 border-gray-200 hover:bg-gray-50"
              onClick={() => abrirModalEditarCurso(cursoActual)}
            >
              <Edit className="h-4 w-4 text-gray-600" />
              <span className="hidden sm:inline">Editar</span>
            </Button>*/}
          </div>
        </div>
      </CardHeader>
    </Card>
  );
})()}





                  {/* Unidades del Curso - Accordion Moderno */}

                  {!showZoomOnly && (
<Card>
  <CardHeader>
    <div className="flex justify-between items-center">
      <div>
        <CardTitle>Unidades del Curso</CardTitle>
        <CardDescription>Explora las unidades y su contenido</CardDescription>
      </div>
      <Button onClick={abrirDialogoUnidad} className="gap-2">
        <Plus className="h-4 w-4" />
        Nueva Unidad
      </Button>
    </div>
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
              className="border border-gray-200 rounded-lg overflow-hidden hover:border-purple-200 transition-colors duration-200"
            >
              {/* Header de la Unidad */}
              <button
                onClick={() => toggleUnidad(unidad.id)}
                className="w-full flex items-center gap-4 p-4 bg-white hover:bg-gray-50/80 transition-colors duration-200 text-left group"
              >
                {/* Barra vertical azul */}
                <div className={`w-1 h-12 bg-blue-500 rounded-full flex-shrink-0 transition-all duration-300 ${
                  estaAbierta ? 'h-16' : 'h-12'
                }`} />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">
                      Unidad {unidad.numeroUnidad}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500">
                      {contenidosUnidad.length} {contenidosUnidad.length === 1 ? 'contenido' : 'contenidos'}
                    </span>
                  </div>
                 
                 
                </div>
                
                {/* Chevron con animación */}
                <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform duration-300 flex-shrink-0 ${
                  estaAbierta ? 'rotate-180' : ''
                }`} />
              </button>

              {/* Contenido de la Unidad (Accordion) */}
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                estaAbierta ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
              }`}>
                <div className="p-4 pt-0 bg-gray-50/50 border-t border-gray-100">
                  {contenidosUnidad.length > 0 ? (
                    <div className="space-y-2">
                      {contenidosUnidad.map((contenido, index) => {
                        const contenidoAbiertoEstado = contenidoAbierto[contenido.id] || false;
                        
                        return (
                          <div 
                            key={contenido.id}
                            className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:border-blue-200 transition-colors duration-200"
                          >
                            {/* Sub-accordion para contenido */}
                            <button
                              onClick={() => toggleContenido(contenido.id)}
                              className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors duration-200 text-left"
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
                                  {/*

                                  {contenido.duracionMinutos && (
                                    <span className="text-xs text-gray-400">
                                      {contenido.duracionMinutos} min
                                    </span>
                                  )} */}

                                </div>
                              </div>




                              <div className="flex items-center gap-2">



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
                                <div className="flex flex-wrap gap-2">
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
                                  
                                  <span className="text-xs text-gray-400 ml-auto self-center">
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
                        Agrega contenido para los estudiantes
                      </p>
                      <Button
                          variant="outline"
                          className="mt-4 gap-2 border-dashed hover:border-blue-400"
                          onClick={() => abrirModalSubirContenido(unidad.id)}
                        >
                        <Plus className="h-4 w-4" />
                        Agregar contenido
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
          <p className="text-sm text-gray-400 mt-1">
            Crea tu primera unidad para comenzar a organizar el contenido
          </p>
          <Button onClick={abrirDialogoUnidad} className="mt-4 gap-2">
            <Plus className="h-4 w-4" />
            Crear primera unidad
          </Button>
        </div>
      )}
    </div>
  </CardContent>
</Card>)}


                  {/* Contenido de la unidad seleccionada */}
                  {unidadSeleccionada && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Contenido de la Unidad</CardTitle>
                        <CardDescription>
                          {unidades.find(u => u.id === unidadSeleccionada)?.titulo || 'Unidad seleccionada'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Estado del contenido */}
                          {contenidos.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                              <FolderOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                              <p className="text-gray-500 font-medium">Esta unidad está vacía</p>
                              <p className="text-sm text-gray-400 mt-1">
                                Agrega contenido usando el formulario en la pestaña "Contenido"
                              </p>
                              <Button 
                                onClick={() => setActiveTab('contenido')} 
                                variant="outline" 
                                className="mt-4"
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Ir a subir contenido
                              </Button>
                            </div>
                          ) : (
                            contenidos.map((contenido: Contenido) => (
                              <div key={contenido.id} className="p-4 border rounded-lg">
                                <div className="flex items-start justify-between">
                                  <div className="flex items-start gap-3">
                                    {getIconoTipoContenido(contenido.tipoContenido)}
                                    <div>
                                      <p className="font-medium">{contenido.titulo}</p>
                                      <p className="text-sm text-gray-500">
                                        {contenido.descripcion}
                                      </p>
                                      <div className="flex items-center gap-3 mt-2">
                                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                                          Orden: {contenido.orden}
                                        </span>
                                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                                          {contenido.tipoContenido}
                                        </span>
                                        {contenido.duracionMinutos && (
                                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                                            {contenido.duracionMinutos} min
                                          </span>
                                        )}
                                        <span className="text-xs text-gray-400">
                                          {new Date(contenido.fechaSubida).toLocaleDateString()}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    {contenido.urlArchivo && (
                                      <Button size="sm" variant="outline" asChild>
                                        <a 
                                          href={contenido.urlArchivo} 
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                        >
                                          {contenido.tipoContenido === 'enlace' ? (
                                            <Globe className="h-4 w-4 mr-1" />
                                          ) : (
                                            <Download className="h-4 w-4 mr-1" />
                                          )}
                                          {contenido.tipoContenido === 'enlace' ? 'Abrir' : 'Descargar'}
                                        </a>
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                 {/* Clases Zoom Programadas - Versión Accordion */}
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
                          : clase.estado === 'en_progreso'
                          ? 'bg-blue-100 text-blue-700'
                          : clase.estado === 'finalizada'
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
              
              {/* Contenido expandible */}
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
</Card>)}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Diálogos (Unidad, Clase Zoom, Asignar Profesor) */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Crear Nueva Unidad</DialogTitle>
                <DialogDescription>
                  Añade una nueva unidad al curso seleccionado.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="numero-unidad">Número de Unidad</Label>
                    <Input
                      id="numero-unidad"
                      type="number"
                      value={unidadForm.numeroUnidad}
                      onChange={(e) => setUnidadForm({...unidadForm, numeroUnidad: e.target.value})}
                      placeholder="1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="orden-unidad">Orden</Label>
                    <Input
                      id="orden-unidad"
                      type="number"
                      value={unidadForm.orden}
                      onChange={(e) => setUnidadForm({...unidadForm, orden: e.target.value})}
                      placeholder="1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="titulo-unidad">Título *</Label>
                  <Input
                    id="titulo-unidad"
                    value={unidadForm.titulo}
                    onChange={(e) => setUnidadForm({...unidadForm, titulo: e.target.value})}
                    placeholder="Ej: Introducción al Marketing"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="descripcion-unidad">Descripción</Label>
                  <Textarea
                    id="descripcion-unidad"
                    value={unidadForm.descripcion}
                    onChange={(e) => setUnidadForm({...unidadForm, descripcion: e.target.value})}
                    placeholder="Descripción de la unidad"
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  onClick={handleCreateUnidad}
                  disabled={loading}
                >
                  {loading ? 'Creando...' : 'Crear Unidad'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isClaseDialogOpen} onOpenChange={setIsClaseDialogOpen}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Programar Nueva Clase Zoom</DialogTitle>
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
                <div>
                  <Label htmlFor="unidad-clase">Asociar a Unidad (opcional)</Label>
                  <Select
                    value={claseZoomForm.unidadId.toString()}
                    onValueChange={(value) => setClaseZoomForm({...claseZoomForm, unidadId: parseInt(value)})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una unidad" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">No asociar a unidad</SelectItem>
                      {unidades.map((unidad) => (
                        <SelectItem key={unidad.id} value={unidad.id.toString()}>
                          Unidad {unidad.numeroUnidad}: {unidad.titulo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button 
                  onClick={handleCreateClaseZoom}
                  disabled={loading}
                >
                  {loading ? 'Programando...' : 'Programar Clase'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAsignarProfesorDialogOpen} onOpenChange={setIsAsignarProfesorDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Asignar Profesor al Curso</DialogTitle>
                <DialogDescription>
                  Selecciona un profesor para asignar al curso seleccionado.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="profesor-select">Profesor *</Label>
                  <Select
                    value={asignarProfesorForm.profesorId.toString()}
                    onValueChange={(value) => setAsignarProfesorForm({
                      ...asignarProfesorForm, 
                      profesorId: parseInt(value)
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un profesor" />
                    </SelectTrigger>
                    <SelectContent>
                      {profesores.length > 0 ? (
                        profesores.map((profesor) => (
                          <SelectItem key={profesor.id} value={profesor.id.toString()}>
                            {profesor.nombres} {profesor.apellidos} - {profesor.email}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="0" disabled>No hay profesores disponibles</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                {/**<div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="es-principal"
                    checked={asignarProfesorForm.esPrincipal}
                    onChange={(e) => setAsignarProfesorForm({
                      ...asignarProfesorForm,
                      esPrincipal: e.target.checked
                    })}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="es-principal" className="text-sm font-normal">
                    Marcar como profesor principal
                  </Label>
                </div>**/}
                <div className="text-sm text-gray-500">
                  <p>Curso seleccionado: <strong>{cursos.find(c => c.id === cursoSeleccionado)?.nombre}</strong></p>
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline"
                  onClick={() => setIsAsignarProfesorDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  onClick={handleAsignarProfesor}
                  disabled={loading}
                >
                  {loading ? 'Asignando...' : 'Asignar Profesor'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>


          {/* Modal simplificado para subir contenido */}
<Dialog open={isSubirContenidoModalOpen} onOpenChange={setIsSubirContenidoModalOpen}>
  <DialogContent className="sm:max-w-[500px]">
    <DialogHeader>
      <DialogTitle className="flex items-center gap-2">
        <Upload className="h-5 w-5 text-blue-600" />
        Subir Contenido
      </DialogTitle>
      <DialogDescription>
        {unidadParaContenido && (
          <span>
            Subiendo a: <strong>
              {unidades.find(u => u.id === unidadParaContenido)?.titulo || 'Unidad seleccionada'}
            </strong>
          </span>
        )}
      </DialogDescription>
    </DialogHeader>

    <div className="space-y-6 py-4">
      {/* Área de drop/upload simplificada */}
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
        />
        
        {archivoSeleccionado ? (
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-3">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-800">{archivoSeleccionado.name}</p>
                <p className="text-sm text-gray-500">
                  {(archivoSeleccionado.size / 1024 / 1024).toFixed(2)} MB
                </p>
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
          <div className="space-y-3">
            <Upload className="h-12 w-12 text-gray-400 mx-auto" />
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
            <span className="text-gray-500">Título:</span>
            <span className="font-medium text-gray-800">
              {archivoSeleccionado.name.replace(/\.[^/.]+$/, '')}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tipo detectado:</span>
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
              {(() => {
                const ext = archivoSeleccionado.name.split('.').pop()?.toLowerCase() || '';
                if (['mp4', 'mov', 'avi', 'wmv', 'flv', 'mkv'].includes(ext)) return '🎬 Video';
                if (['pdf'].includes(ext)) return '📄 PDF';
                if (['ppt', 'pptx', 'key'].includes(ext)) return '📊 Presentación';
                return '📁 Otro';
              })()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tamaño:</span>
            <span className="text-gray-700">
              {(archivoSeleccionado.size / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>
        </div>
      )}
    </div>

    <DialogFooter className="flex gap-2">
      <Button 
        variant="outline" 
        onClick={() => {
          setIsSubirContenidoModalOpen(false);
          setArchivoSeleccionado(null);
        }}
      >
        Cancelar
      </Button>
      <Button 
        onClick={handleSubirContenidoSimple} 
        disabled={!archivoSeleccionado || loading}
        className="gap-2"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            Subiendo...
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" />
            Subir Contenido
          </>
        )}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>




          {/* Modal para Crear/Editar Curso */}
          <Dialog open={isCursoModalOpen} onOpenChange={setIsCursoModalOpen}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {isEditMode ? 'Editar Curso' : 'Crear Nuevo Curso'}
                </DialogTitle>
                <DialogDescription>
                  {isEditMode ? 'Modifica los datos del curso seleccionado' : 'Completa los datos para crear un nuevo curso'}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="nombre">Nombre del Curso *</Label>
                  <Input
                    id="nombre"
                    value={cursoForm.nombre}
                    onChange={(e) => setCursoForm({...cursoForm, nombre: e.target.value})}
                    placeholder="Ej: Marketing Digital"
                  />
                </div>
                {/* <div>
                  <Label htmlFor="codigo">Código *</Label>
                  <Input
                    id="codigo"
                    value={cursoForm.codigoCurso}
                    onChange={(e) => setCursoForm({...cursoForm, codigoCurso: e.target.value})}
                    placeholder="Ej: MKT101"
                    disabled={isEditMode}
                  />
                </div>*/}
                <div>
                  <Label htmlFor="descripcion">Descripción</Label>
                  <Textarea
                    id="descripcion"
                    value={cursoForm.descripcion}
                    onChange={(e) => setCursoForm({...cursoForm, descripcion: e.target.value})}
                    placeholder="Descripción breve del curso"
                    rows={3}
                  />
                </div>
                
                <div className="relative">
                  <Label
                    htmlFor="portada"
                    className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 cursor-pointer border rounded-md px-4 py-2 w-fit transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    {isEditMode ? 'Cambiar imagen de portada' : 'Subir imagen de portada'}
                  </Label>
                  <Input
                    id="portada"
                    type="file"
                    accept="image/*"
                    onChange={handlePortadaChange}
                    className="hidden"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Formatos: JPG, PNG, WEBP (máx. 5MB)
                  </p>

                  {previewPortada && (
                    <div className="mt-3 relative">
                      <img
                        src={previewPortada}
                        alt="Preview portada"
                        className="w-full h-48 object-cover rounded-lg border"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setImagenPortada(null);
                          setPreviewPortada('');
                        }}
                        className="absolute top-2 right-2 bg-white/90"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="precio">Precio (S/) *</Label>
                    <Input
                      id="precio"
                      type="number"
                      min="0" // ← Evita números negativos
                      step="0.01" 
                      value={cursoForm.precio}
                      onChange={(e) => setCursoForm({...cursoForm, precio: e.target.value})}
                      placeholder="s/..."
                    />
                  </div>
                 {/* <div>
                    <Label htmlFor="orden">Número de Orden *</Label>
                    <Input
                      id="orden"
                      type="number"
                      value={cursoForm.numeroOrden}
                      onChange={(e) => setCursoForm({...cursoForm, numeroOrden: e.target.value})}
                      placeholder="1"
                    />
                  </div> */}
                  <div>
                    <Label htmlFor="totalUnidades">Total de Unidades</Label>
                    <Input
                      id="totalUnidades"
                      type="number"
                      min="1" // ← Mínimo 1 unidad
                      step="1"
                      value={cursoForm.totalUnidades}
                      onChange={(e) => setCursoForm({...cursoForm, totalUnidades: e.target.value})}
                      placeholder="4"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* <div>
                    <Label htmlFor="duracion">Duración (semanas)</Label>
                    <Input
                      id="duracion"
                      type="number"
                      value={cursoForm.duracionSemanas}
                      onChange={(e) => setCursoForm({...cursoForm, duracionSemanas: e.target.value})}
                      placeholder="4"
                    />
                  </div>*/}
                  
                </div>
                {message.text && message.type === 'error' && (
      <Alert className="mb-4 bg-red-50 border-red-200">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          {message.text}
        </AlertDescription>
      </Alert>
    )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="esCurricular"
                    checked={cursoForm.esCurricular}
                    onChange={(e) => setCursoForm({...cursoForm, esCurricular: e.target.checked})}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="esCurricular" className="text-sm font-normal">
                    Es Curricular
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="tieneExamenFinal"
                    checked={cursoForm.tieneExamenFinal}
                    onChange={(e) => setCursoForm({...cursoForm, tieneExamenFinal: e.target.checked})}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="tieneExamenFinal" className="text-sm font-normal">
                    Tiene Examen Final
                  </Label>
                </div>
              </div>
              
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setIsCursoModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  onClick={handleCreateCurso} 
                  disabled={loading}
                >
                  {loading ? (
                    'Procesando...'
                  ) : (
                    isEditMode ? 'Actualizar Curso' : 'Crear Curso'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Contenido Tab */}
          <TabsContent value="contenido">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Subir Contenido</CardTitle>
                  <CardDescription>Agrega contenido a las unidades de los cursos</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="curso-contenido">Seleccionar Curso *</Label>
                        <Select
                          value={cursoSeleccionado?.toString() || ''}
                          onValueChange={(value) => handleVerCurso(parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un curso" />
                          </SelectTrigger>
                          <SelectContent>
                            {cursos.map((curso) => (
                              <SelectItem key={curso.id} value={curso.id.toString()}>
                                {curso.nombre} ({curso.codigoCurso})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="unidad-contenido">Seleccionar Unidad *</Label>
                        <Select
                          value={unidadSeleccionada?.toString() || ''}
                          onValueChange={(value) => handleSeleccionarUnidad(parseInt(value))}
                          disabled={!cursoSeleccionado}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={cursoSeleccionado ? "Selecciona una unidad" : "Primero selecciona un curso"} />
                          </SelectTrigger>
                          <SelectContent>
                            {unidades.map((unidad) => (
                              <SelectItem key={unidad.id} value={unidad.id.toString()}>
                                Unidad {unidad.numeroUnidad}: {unidad.titulo}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {unidadSeleccionada ? (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="titulo-contenido">Título del Contenido *</Label>
                            <Input
                              id="titulo-contenido"
                              value={contenidoForm.titulo}
                              onChange={(e) => setContenidoForm({...contenidoForm, titulo: e.target.value})}
                              placeholder="Ej: Video de introducción"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="tipo-contenido">Tipo de Contenido *</Label>
                            <Select
                              value={contenidoForm.tipoContenido}
                              onValueChange={(value: any) => setContenidoForm({...contenidoForm, tipoContenido: value})}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="video_zoom">Video Zoom</SelectItem>
                                <SelectItem value="pdf">PDF</SelectItem>
                                <SelectItem value="diapositiva">Diapositiva</SelectItem>
                                <SelectItem value="otro">Otro</SelectItem>
                                <SelectItem value="enlace">Enlace</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="descripcion-contenido">Descripción</Label>
                          <Textarea
                            id="descripcion-contenido"
                            value={contenidoForm.descripcion}
                            onChange={(e) => setContenidoForm({...contenidoForm, descripcion: e.target.value})}
                            placeholder="Descripción del contenido"
                            rows={3}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="orden-contenido">Orden</Label>
                            <Input
                              id="orden-contenido"
                              type="number"
                              value={contenidoForm.orden}
                              onChange={(e) => setContenidoForm({...contenidoForm, orden: e.target.value})}
                              placeholder="1"
                            />
                          </div>
                          <div>
                            <Label htmlFor="duracion-contenido">Duración (minutos)</Label>
                            <Input
                              id="duracion-contenido"
                              type="number"
                              value={contenidoForm.duracionMinutos}
                              onChange={(e) => setContenidoForm({...contenidoForm, duracionMinutos: e.target.value})}
                              placeholder="15"
                            />
                          </div>
                          <div>
                            <Label htmlFor="url-contenido">
                              {contenidoForm.tipoContenido === 'enlace' ? 'URL *' : 'URL (opcional)'}
                            </Label>
                            <Input
                              id="url-contenido"
                              value={contenidoForm.urlArchivo}
                              onChange={(e) => setContenidoForm({...contenidoForm, urlArchivo: e.target.value})}
                              placeholder="https://ejemplo.com/contenido"
                              required={contenidoForm.tipoContenido === 'enlace'}
                            />
                          </div>
                        </div>

                        {contenidoForm.tipoContenido !== 'enlace' && (
                          <div>
                            <Label htmlFor="archivo-contenido">Subir Archivo *</Label>
                            <div className="mt-1 flex items-center gap-4">
                              <Input
                                id="archivo-contenido"
                                type="file"
                                onChange={handleFileChange}
                                className="cursor-pointer"
                                required
                              />
                              {archivoSeleccionado && (
                                <span className="text-sm text-gray-600">
                                  {archivoSeleccionado.name}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              Tipos permitidos: video, pdf, presentación, documento
                            </p>
                          </div>
                        )}

                        <Button 
                          onClick={handleUploadContenido} 
                          className="w-full" 
                          disabled={loading}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          {loading ? 'Subiendo...' : 'Subir Contenido'}
                        </Button>

                        {/* Mostrar contenido existente de la unidad */}
                        <div className="mt-6">
                          <h4 className="font-medium mb-3">Contenido actual de la unidad:</h4>
                          {contenidos.length > 0 ? (
                            <div className="space-y-3">
                              {contenidos.map((contenido: Contenido) => (
                                <div key={contenido.id} className="p-3 border rounded flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    {getIconoTipoContenido(contenido.tipoContenido)}
                                    <div>
                                      <p className="font-medium">{contenido.titulo}</p>
                                      <p className="text-sm text-gray-500">{contenido.tipoContenido}</p>
                                    </div>
                                  </div>
                                  <span className="text-xs text-gray-400">
                                    {new Date(contenido.fechaSubida).toLocaleDateString()}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">Esta unidad no tiene contenido aún</p>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-gray-500">
                          {cursoSeleccionado 
                            ? 'Selecciona una unidad para subir contenido' 
                            : 'Selecciona un curso y una unidad para comenzar'}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Usuarios Tab */}
          <TabsContent value="usuarios">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Usuarios</CardTitle>
                <CardDescription>Administra estudiantes y profesores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Buscar usuario por nombre o DNI..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredUsuarios.length > 0 ? (
                    filteredUsuarios.map((usuario: Usuario) => (
                      <div key={usuario.id} className="flex items-center justify-between p-4 border rounded">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold">
                            {usuario.nombres?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-medium">{usuario.nombres} {usuario.apellidos}</p>
                            <p className="text-sm text-gray-500">{usuario.email}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-xs px-2 py-1 rounded ${
                                usuario.tipoUsuario === 'administrador' 
                                  ? 'bg-red-100 text-red-700' 
                                  : usuario.tipoUsuario === 'profesor'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {usuario.tipoUsuario}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${
                                usuario.estado === 'activo' 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-gray-100 text-gray-700'
                              }`}>
                                {usuario.estado}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">Ver Perfil</Button>
                          <Button size="sm" variant="outline">Editar</Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      {searchTerm ? 'No se encontraron usuarios' : 'No hay usuarios registrados'}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pagos Tab */}
          <TabsContent value="pagos">
            <Card>
              <CardHeader>
                <CardTitle>Pagos Pendientes de Confirmación</CardTitle>
                <CardDescription>
                  {pagos.length} pagos requieren tu atención
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.isArray(pagos) && pagos.length > 0 ? (
                    pagos.map((pago: Pago) => (
                      <div key={pago.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="font-medium">
                              {pago.usuario?.nombres || 'Usuario'} {pago.usuario?.apellidos || ''}
                            </p>
                            <p className="text-sm text-gray-500">{pago.usuario?.email || 'Email no disponible'}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                                {pago.codigoTransaccion || 'Sin código'}
                              </span>
                              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                                {pago.tipoPago === 'matricula' ? 'Matrícula' : 'Curso'}
                              </span>
                              <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
                                {pago.metodoPago === 'yape' ? 'Yape' : pago.metodoPago === 'tarjeta' ? 'Transferencia' : 'Stripe'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">
                              Fecha: {pago.fechaPago ? new Date(pago.fechaPago).toLocaleDateString() : 'Fecha no disponible'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-green-600">
                              S/ {pago.monto ? Number(pago.monto).toFixed(2) : '0.00'}
                            </p>
                            <span className={`text-xs px-2 py-1 rounded ${
                              pago.estado === 'pendiente_validacion' 
                                ? 'bg-yellow-100 text-yellow-700' 
                                : pago.estado === 'completado'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {pago.estado || 'Desconocido'}
                            </span>
                          </div>
                        </div>
                        
                        {pago.referenciaExterna && (
                          <div className="mb-3">
                            <p className="text-sm">
                              <span className="font-medium">Referencia:</span> {pago.referenciaExterna}
                            </p>
                          </div>
                        )}

                        <div className="border-t pt-3 mt-3">
                          <div className="flex gap-2">
                            {pago.estado === 'pendiente_validacion' && (
                              <>
                                <Button 
                                  size="sm" 
                                  onClick={() => handleConfirmarPago(pago.id)}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Confirmar
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleRechazarPago(pago.id)}
                                  className="flex-1"
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Rechazar
                                </Button>
                              </>
                            )}
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleVerDetallesPago(pago)}
                              className="flex-1"
                            >
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Detalles
                            </Button>
                          </div>
                          
                          {pago.detallesPago && pago.estado === 'fallido' && (
                            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
                              <p className="text-sm text-red-700">
                                <AlertCircle className="h-4 w-4 inline mr-1" />
                                <span className="font-medium">Motivo del rechazo:</span> {pago.detallesPago.razonRechazo || 'No especificado'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
                      <p className="text-gray-500">No hay pagos pendientes</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Total de pagos completados: {estadisticas?.conteos?.pagos || 0}
                      </p>
                      <Button 
                        onClick={loadPagosPendientes} 
                        variant="outline" 
                        className="mt-4"
                      >
                        Reintentar carga
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profesores Asignados Tab - NUEVO */}
          <TabsContent value="profesores">
            <Card>
              <CardHeader>
                <CardTitle>Profesores Asignados</CardTitle>
                <CardDescription>Lista completa de profesores y los cursos a los que están asignados</CardDescription>
              </CardHeader>
              <CardContent>
                {cursos.length > 0 ? (
                  <div className="space-y-6">
                    {cursos.map((curso) => (
                      <div key={curso.id} className="border rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                          {curso.imagenPortada ? (
                            <img
                              src={curso.imagenPortada}
                              alt={curso.nombre}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center">
                              <BookOpen className="h-6 w-6 text-white" />
                            </div>
                          )}
                          <div>
                            <h3 className="font-semibold">{curso.nombre}</h3>
                            <p className="text-sm text-gray-500">{curso.codigoCurso}</p>
                          </div>
                        </div>
                        {curso.profesores && curso.profesores.length > 0 ? (
                          <div className="space-y-2">
                            {curso.profesores.map((asignacion: any) => (
                              <div key={asignacion.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                <div className="flex items-center gap-3">
                                  <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                                    <UserCheck className="h-4 w-4 text-green-600" />
                                  </div>
                                  <div>
                                    <p className="font-medium text-sm">
                                      {asignacion.profesor.nombres} {asignacion.profesor.apellidos}
                                    </p>
                                    <p className="text-xs text-gray-500">{asignacion.profesor.email}</p>
                                  </div>
                                </div>
                                {asignacion.esPrincipal && (
                                  <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                                    Principal
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">No hay profesores asignados a este curso</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <UserCheck className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No hay cursos disponibles</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modal para Detalles de Pago */}
        <Dialog open={isDetallesPagoOpen} onOpenChange={setIsDetallesPagoOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detalles del Pago</DialogTitle>
              <DialogDescription>
                Información completa de la transacción
              </DialogDescription>
            </DialogHeader>
            
            {pagoDetalle && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Código de Transacción</Label>
                    <p className="mt-1 text-sm">{pagoDetalle.codigoTransaccion}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Tipo de Pago</Label>
                    <p className="mt-1 text-sm">
                      {pagoDetalle.tipoPago === 'matricula' ? 'Matrícula' : 'Curso'}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Método de Pago</Label>
                    <p className="mt-1 text-sm">
                      {pagoDetalle.metodoPago === 'yape' 
                        ? 'Yape' 
                        : pagoDetalle.metodoPago === 'tarjeta' 
                        ? 'Transferencia' 
                        : 'Stripe'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Monto</Label>
                    <p className="mt-1 text-lg font-bold text-green-600">
                      S/ {typeof pagoDetalle.monto === 'number' 
                        ? pagoDetalle.monto.toFixed(2) 
                        : parseFloat(pagoDetalle.monto || '0').toFixed(2)}
                    </p>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-500">Estado</Label>
                  <span className={`mt-1 inline-block px-2 py-1 text-xs rounded ${
                    pagoDetalle.estado === 'pendiente_validacion' 
                      ? 'bg-yellow-100 text-yellow-700' 
                      : pagoDetalle.estado === 'completado'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {pagoDetalle.estado}
                  </span>
                </div>
                
                {pagoDetalle.referenciaExterna && (
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Referencia Externa</Label>
                    <p className="mt-1 text-sm">{pagoDetalle.referenciaExterna}</p>
                  </div>
                )}
                
                <div>
                  <Label className="text-sm font-medium text-gray-500">Fecha</Label>
                  <p className="mt-1 text-sm">
                    {new Date(pagoDetalle.fechaPago).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-500">Usuario</Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded">
                    <p className="font-medium">
                      {pagoDetalle.usuario?.nombres || 'N/A'} {pagoDetalle.usuario?.apellidos || ''}
                    </p>
                    <p className="text-sm text-gray-500">{pagoDetalle.usuario?.email || 'N/A'}</p>
                    <p className="text-sm text-gray-500">DNI: {pagoDetalle.usuario?.dni || 'N/A'}</p>
                    <p className="text-sm text-gray-500">Teléfono: {pagoDetalle.usuario?.telefono || 'N/A'}</p>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-gray-500">Comprobante de Pago</Label>
                  <div className="mt-2">
                    {pagoDetalle.comprobanteUrl ? (
                      <div className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium">Imagen del comprobante:</p>
                          <a 
                            href={pagoDetalle.comprobanteUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline flex items-center"
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Abrir en nueva pestaña
                          </a>
                        </div>
                        <div className="relative h-64 border rounded overflow-hidden bg-gray-100">
                          <img 
                            src={pagoDetalle.comprobanteUrl} 
                            alt="Comprobante de pago" 
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Imagen+no+disponible';
                            }}
                          />
                          <button 
                            onClick={() => {
                              window.open(pagoDetalle.comprobanteUrl, '_blank');
                            }}
                            className="absolute top-2 right-2 p-2 bg-white/80 rounded-full hover:bg-white"
                            title="Ver imagen completa"
                          >
                            <Maximize className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-2 flex justify-center gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => window.open(pagoDetalle.comprobanteUrl, '_blank')}
                            className="flex-1"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Ver imagen completa
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = pagoDetalle.comprobanteUrl || '';
                              link.download = `comprobante-${pagoDetalle.codigoTransaccion}.jpg`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                            className="flex-1"
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Descargar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="border rounded-lg p-4 text-center">
                        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500">No hay comprobante disponible</p>
                        <p className="text-sm text-gray-400 mt-1">
                          El usuario no ha subido imagen de comprobante
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                
                {pagoDetalle.detallesPago?.razonRechazo && pagoDetalle.estado === 'fallido' && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded">
                    <Label className="text-sm font-medium text-red-700">
                      <AlertCircle className="h-4 w-4 inline mr-1" />
                      Motivo del rechazo:
                    </Label>
                    <p className="mt-1 text-sm text-red-700">{pagoDetalle.detallesPago.razonRechazo}</p>
                  </div>
                )}
              </div>
            )}
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsDetallesPagoOpen(false)}
              >
                Cerrar
              </Button>
              {pagoDetalle?.estado === 'pendiente_validacion' && (
                <div className="flex gap-2">
                  <Button 
                    onClick={() => {
                      handleConfirmarPago(pagoDetalle.id);
                      setIsDetallesPagoOpen(false);
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Confirmar Pago
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      const razonRechazo = prompt('Motivo del rechazo:');
                      if (razonRechazo) {
                        handleRechazarPago(pagoDetalle.id);
                        setIsDetallesPagoOpen(false);
                      }
                    }}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Rechazar
                  </Button>
                </div>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminDashboard;