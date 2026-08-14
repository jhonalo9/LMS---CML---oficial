// components/estudiante/ActividadesEstudiante.tsx
'use client';

import { useState, useEffect } from 'react';
import { estudianteAPI } from '@/app/src/lib/api/estudianteService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  FileTextIcon,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
  Download,
  Calendar,
  User,
  FileCheck,
  XCircle
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface Actividad {
  id: number;
  titulo: string;
  descripcion?: string;
  tipo: 'tarea' | 'cuestionario' | 'foro' | 'proyecto';
  fechaLimite?: string;
  puntuacionMaxima?: number;
  instrucciones?: string;
  unidadId: number;
  unidad?: {
    titulo: string;
    numeroUnidad: number;
  };
  entregas?: Array<{
    id: number;
    fechaEntrega: string;
    estado: 'entregado' | 'calificado' | 'atrasado';
    calificacion?: number;
    retroalimentacion?: string;
    archivoUrl?: string;
  }>;
}

interface Entrega {
  id: number;
  actividadId: number;
  fechaEntrega: string;
  estado: 'entregado' | 'calificado' | 'atrasado';
  calificacion?: number;
  retroalimentacion?: string;
  archivoUrl?: string;
  actividad: {
    titulo: string;
    tipo: string;
    puntuacionMaxima?: number;
  };
}

export function ActividadesEstudiante({ cursoId }: { cursoId: number }) {
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedActividad, setSelectedActividad] = useState<Actividad | null>(null);
  const [showEntregaModal, setShowEntregaModal] = useState(false);
  const [showDetalleModal, setShowDetalleModal] = useState(false);
  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);
  const [comentario, setComentario] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  const [misEntregas, setMisEntregas] = useState<Entrega[]>([]);
  const [filter, setFilter] = useState<'todas' | 'pendientes' | 'entregadas' | 'calificadas'>('todas');

  useEffect(() => {
    if (cursoId) {
      cargarActividades();
      cargarMisEntregas();
    }
  }, [cursoId]);

  const cargarActividades = async () => {
    try {
      setLoading(true);
      const response = await estudianteAPI.actividades.listarActividadesCurso(cursoId);
      const data = response?.data || [];
      setActividades(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error cargando actividades:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarMisEntregas = async () => {
    try {
      const response = await estudianteAPI.actividades.obtenerMisEntregas(cursoId);
      const data = response?.data || [];
      setMisEntregas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error cargando mis entregas:', error);
      setMisEntregas([]);
    }
  };

  const handleEntregar = async () => {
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

      await estudianteAPI.actividades.entregarActividad(selectedActividad.id, formData);
      
      // Actualizar estado
      await cargarActividades();
      await cargarMisEntregas();
      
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

  const getEstadoEntrega = (actividadId: number) => {
    const entrega = misEntregas.find(e => e.actividadId === actividadId);
    if (!entrega) return null;
    return entrega;
  };

  const getIconoTipo = (tipo: string) => {
    const icons = {
      tarea: '📝',
      cuestionario: '📋',
      foro: '💬',
      proyecto: '📊'
    };
    return icons[tipo as keyof typeof icons] || '📄';
  };

  const getColorEstado = (estado: string) => {
    const colors = {
      entregado: 'bg-yellow-100 text-yellow-700',
      calificado: 'bg-green-100 text-green-700',
      atrasado: 'bg-red-100 text-red-700'
    };
    return colors[estado as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const filtrarActividades = () => {
    if (filter === 'todas') return actividades;
    
    return actividades.filter(act => {
      const entrega = getEstadoEntrega(act.id);
      if (filter === 'pendientes') return !entrega || entrega.estado === 'atrasado';
      if (filter === 'entregadas') return entrega && entrega.estado === 'entregado';
      if (filter === 'calificadas') return entrega && entrega.estado === 'calificado';
      return true;
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const actividadesFiltradas = filtrarActividades();

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {['todas', 'pendientes', 'entregadas', 'calificadas'].map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(f as any)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </Button>
        ))}
      </div>

      {actividadesFiltradas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileTextIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No hay actividades en esta categoría</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {actividadesFiltradas.map((actividad) => {
            const entrega = getEstadoEntrega(actividad.id);
            const estaVencida = actividad.fechaLimite && new Date(actividad.fechaLimite) < new Date();
            const puedeEntregar = !entrega || (entrega.estado === 'atrasado' && !estaVencida);

            return (
              <Card key={actividad.id} className="hover:shadow-md transition">
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-lg">{getIconoTipo(actividad.tipo)}</span>
                        <h4 className="font-semibold text-gray-800">{actividad.titulo}</h4>
                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                          {actividad.tipo}
                        </span>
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
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getColorEstado(entrega.estado)}`}>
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
                          variant="default"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => {
                            setSelectedActividad(actividad);
                            setArchivoSeleccionado(null);
                            setComentario('');
                            setShowEntregaModal(true);
                          }}
                         disabled={!archivoSeleccionado || subiendo} 
                        >
                          <Upload className="h-4 w-4 mr-1" />
                          Entregar
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal de Entrega */}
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
            <Button onClick={handleEntregar} disabled={!archivoSeleccionado || subiendo}>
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

      {/* Modal de Detalle */}
      <Dialog open={showDetalleModal} onOpenChange={setShowDetalleModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileTextIcon className="h-5 w-5 text-blue-600" />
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