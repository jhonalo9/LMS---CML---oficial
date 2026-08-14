// components/estudiante/AsistenciaEstudiante.tsx
'use client';

import { useState, useEffect } from 'react';
import { estudianteAPI } from '@/app/src/lib/api/estudianteService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  UserCheck,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AsistenciaPorCurso {
  cursoId: number;
  cursoNombre: string;
  totalClases: number;
  presentes: number;
  ausentes: number;
  justificados: number;
  tardanzas: number;
  porcentajeAsistencia: number;
  historial: Array<{
    fecha: string;
    estado: 'presente' | 'ausente' | 'justificado' | 'tardanza';
  }>;
}

export function AsistenciaEstudiante({ cursoId }: { cursoId: number }) {
  const [asistencia, setAsistencia] = useState<AsistenciaPorCurso | null>(null);
  const [loading, setLoading] = useState(true);
  const [showHistorial, setShowHistorial] = useState(false);

  useEffect(() => {
    if (cursoId) {
      cargarAsistencia();
    }
  }, [cursoId]);

  const cargarAsistencia = async () => {
    try {
      setLoading(true);
      const response = await estudianteAPI.asistencia.obtenerMiAsistencia(cursoId);
      const data = response?.data || null;
      setAsistencia(data);
    } catch (error) {
      console.error('Error cargando asistencia:', error);
      setAsistencia(null);
    } finally {
      setLoading(false);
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

  const getEstadoIcon = (estado: string) => {
    const icons = {
      presente: <CheckCircle className="h-4 w-4 text-green-600" />,
      ausente: <XCircle className="h-4 w-4 text-red-600" />,
      justificado: <AlertCircle className="h-4 w-4 text-yellow-600" />,
      tardanza: <Clock className="h-4 w-4 text-orange-600" />
    };
    return icons[estado as keyof typeof icons] || null;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!asistencia) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <UserCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No hay registros de asistencia para este curso</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Clases</p>
                <p className="text-2xl font-bold">{asistencia.totalClases}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Presente</p>
                <p className="text-2xl font-bold text-green-600">{asistencia.presentes}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ausente</p>
                <p className="text-2xl font-bold text-red-600">{asistencia.ausentes}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">% Asistencia</p>
                <p className="text-2xl font-bold text-purple-600">
                  {asistencia.porcentajeAsistencia}%
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barra de progreso */}
      <Card>
        <CardContent className="p-4">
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
        </CardContent>
      </Card>

      {/* Detalle de estados */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Justificados</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-600">{asistencia.justificados}</p>
            <p className="text-xs text-gray-400">Faltas justificadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tardanzas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-600">{asistencia.tardanzas}</p>
            <p className="text-xs text-gray-400">Llegadas tarde</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Asistencia</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{asistencia.presentes}</p>
            <p className="text-xs text-gray-400">Días presentes</p>
          </CardContent>
        </Card>
      </div>

      {/* Historial */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Historial de Asistencia</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistorial(!showHistorial)}
            >
              {showHistorial ? 'Ocultar' : 'Ver'} historial
            </Button>
          </div>
        </CardHeader>
        {showHistorial && (
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {asistencia.historial.length === 0 ? (
                <p className="text-gray-500 text-sm">No hay registros en el historial</p>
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
                      <span className={`text-xs px-2 py-1 rounded-full ${getEstadoColor(item.estado)}`}>
                        {item.estado.charAt(0).toUpperCase() + item.estado.slice(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getEstadoIcon(item.estado)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}