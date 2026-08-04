// app/(components)/estudiante/mis-pagos/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Receipt,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCcw,
  Image as ImageIcon
} from 'lucide-react';
import apiClient from '@/app/src/lib/api/client';

interface Pago {
  id: number;
  codigoTransaccion: string;
  tipoPago: 'matricula' | 'curso' | 'curso_adicional';
  monto: string | number;
  comision: string | number;
  montoTotal: string | number;
  metodoPago: string;
  estado: 'pendiente' | 'pendiente_validacion' | 'procesando' | 'completado' | 'fallido' | 'reembolsado';
  numeroOperacion?: string | null;
  comprobanteUrl?: string | null;
  fechaPago: string;
  fechaValidacion?: string | null;
  razonRechazo?: string | null;
}

interface Estadisticas {
  totalPagado: number;
  pagosCompletados: number;
  pagosPendientes: number;
  pagosRechazados: number;
}

const NOMBRES_METODO: Record<string, string> = {
  yape: 'Yape',
  transferencia_bancaria: 'Transferencia Bancaria',
  stripe: 'Tarjeta (Stripe)',
  paypal: 'PayPal',
  mercado_pago: 'Tarjeta (Mercado Pago)',
  niubiz: 'Tarjeta (Niubiz)'
};

const NOMBRES_TIPO: Record<string, string> = {
  matricula: 'Matrícula',
  curso: 'Curso',
  curso_adicional: 'Curso Adicional'
};

function infoEstado(estado: Pago['estado']) {
  switch (estado) {
    case 'completado':
      return {
        label: 'Completado',
        className: 'bg-green-100 text-green-800 border-green-200',
        icon: <CheckCircle className="h-4 w-4" />
      };
    case 'pendiente_validacion':
      return {
        label: 'En revisión',
        className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: <Clock className="h-4 w-4" />
      };
    case 'procesando':
      return {
        label: 'Procesando',
        className: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: <Loader2 className="h-4 w-4 animate-spin" />
      };
    case 'pendiente':
      return {
        label: 'Pendiente',
        className: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: <Clock className="h-4 w-4" />
      };
    case 'fallido':
      return {
        label: 'Rechazado',
        className: 'bg-red-100 text-red-800 border-red-200',
        icon: <XCircle className="h-4 w-4" />
      };
    case 'reembolsado':
      return {
        label: 'Reembolsado',
        className: 'bg-purple-100 text-purple-800 border-purple-200',
        icon: <RefreshCcw className="h-4 w-4" />
      };
    default:
      return {
        label: estado,
        className: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: <Clock className="h-4 w-4" />
      };
  }
}

export default function MisPagosPage() {
  const router = useRouter();
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await apiClient.get('/pagos/mi-historial');

      if (response.data.success) {
        setPagos(response.data.data.pagos || []);
        setEstadisticas(response.data.data.estadisticas || null);
      } else {
        setError(response.data.message || 'Error al cargar el historial de pagos');
      }
    } catch (err: any) {
      console.error('Error cargando historial de pagos:', err);
      setError(err.response?.data?.message || 'Error al cargar el historial de pagos');
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center py-16">
          <Loader2 className="h-10 w-10 animate-spin mx-auto text-purple-600" />
          <p className="mt-4 text-gray-600">Cargando tu historial de pagos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="mb-2 -ml-2 text-gray-600"
              onClick={() => router.push('/dashboard')}
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Volver
            </Button>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Receipt className="h-6 w-6" />
              Mis Pagos
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              Historial completo de tus pagos de matrícula y cursos
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={cargarHistorial}>
            <RefreshCcw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {estadisticas && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-sm text-gray-500">Total Pagado</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  S/. {Number(estadisticas.totalPagado).toFixed(2)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-sm text-gray-500">Completados</p>
                <p className="text-2xl font-bold mt-1">{estadisticas.pagosCompletados}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-sm text-gray-500">Pendientes</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {estadisticas.pagosPendientes}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-sm text-gray-500">Rechazados</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {estadisticas.pagosRechazados}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {pagos.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Receipt className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">Todavía no tienes pagos registrados</p>
              <p className="text-sm text-gray-500 mt-1">
                Cuando realices un pago de matrícula o curso, aparecerá aquí
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {pagos.map((pago) => {
              const estado = infoEstado(pago.estado);
              return (
                <Card key={pago.id}>
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">
                            {NOMBRES_TIPO[pago.tipoPago] || pago.tipoPago}
                          </span>
                          <Badge variant="outline" className={estado.className}>
                            <span className="flex items-center gap-1">
                              {estado.icon}
                              {estado.label}
                            </span>
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {NOMBRES_METODO[pago.metodoPago] || pago.metodoPago} · {pago.codigoTransaccion}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatearFecha(pago.fechaPago)}
                        </p>
                        {pago.estado === 'fallido' && pago.razonRechazo && (
                          <p className="text-sm text-red-600 mt-2">
                            Motivo: {pago.razonRechazo}
                          </p>
                        )}
                      </div>

                      <div className="text-right space-y-2">
                        <p className="text-xl font-bold">
                          S/. {Number(pago.montoTotal).toFixed(2)}
                        </p>
                        {Number(pago.comision) > 0 && (
                          <p className="text-xs text-gray-500">
                            Incluye S/. {Number(pago.comision).toFixed(2)} de comisión
                          </p>
                        )}
                        {pago.comprobanteUrl ? (
                          
                            <a href={pago.comprobanteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-purple-600 hover:underline"
                          >
                            <ImageIcon className="h-3 w-3" />
                            Ver comprobante
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}