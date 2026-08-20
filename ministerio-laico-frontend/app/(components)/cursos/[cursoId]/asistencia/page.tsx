'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { asistenciaService } from '@/app/src/lib/api/profesor.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCheck, AlertTriangle, ArrowLeft, Router } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import EstudianteSidebar from '@/app/(components)/EstudianteSidebar';

export default function MiAsistenciaPage() {
  const { cursoId } = useParams();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarAsistencia();
  }, [cursoId]);

  const cargarAsistencia = async () => {
    try {
      setLoading(true);
      const response = await asistenciaService.obtenerMiAsistencia(Number(cursoId));
      setData(response?.data || null);
    } catch (error) {
      console.error('Error cargando mi asistencia:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
      </div>
    );
  }

  if (!data) return <p className="text-gray-500 py-12 text-center">No hay información de asistencia disponible.</p>;

  const { resumen, registros } = data;

  return (
    <div className="min-h-screen bg-gray-50 md:pl-50">
       <EstudianteSidebar/>
    
    <div className="space-y-6 max-w-6xl mx-auto py-16 px-4">

       

      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => router.back()}
        className="gap-2 -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver
      </Button>
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <UserCheck className="h-6 w-6 text-purple-600" />
        Mi Asistencia
      </h1>

      {/* Resumen */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-500">Total Clases</p>
              <p className="text-xl font-bold">{resumen.totalSesiones}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Presentes</p>
              <p className="text-xl font-bold text-green-600">{resumen.presentes}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Ausentes</p>
              <p className="text-xl font-bold text-red-600">{resumen.ausencias}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Justificadas</p>
              <p className="text-xl font-bold text-yellow-600">{resumen.justificadas}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">% Asistencia</p>
              <p className="text-xl font-bold text-purple-600">{resumen.porcentajeAsistencia}%</p>
            </div>
          </div>

          {resumen.pierdeDerechoExamen && (
            <div className="mt-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              Has superado el límite de inasistencias/tardanzas permitido. Esto podría afectar tu derecho al examen final.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Historial */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Historial de Clases</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Observación</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {registros.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      Aún no hay registros de asistencia
                    </td>
                  </tr>
                ) : (
                  registros.map((r: any) => (
                    <tr key={r.id}>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {new Date(r.fecha).toLocaleDateString('es-ES', { timeZone: 'UTC' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          r.estado === 'presente' ? 'bg-green-100 text-green-700' :
                          r.estado === 'ausente' ? 'bg-red-100 text-red-700' :
                          r.estado === 'justificado' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {r.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{r.observacion || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
    </div>
  );
}