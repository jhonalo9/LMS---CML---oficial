// app/estudiante/resumen-pagos/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import apiClient from '@/app/src/lib/api/client';
import useNiubizCheckout from '@/app/src/hooks/useNiubizCheckout';
import {
  AlertCircle,
  CreditCard,
  Calendar,
  FileText,
  ArrowRight,
  Info,
  Loader2,
  CheckCircle,
  ShoppingBag,
  Trash2,
  Sparkles,
  Zap,
  Shield,
  Lock,
  Wallet,
  PlusCircle,
  BookOpen,
  Clock,
  AlertTriangle,
  XCircle
} from 'lucide-react';

interface Inscripcion {
  id: number;
  cursoId: number;
  curso: {
    nombre: string;
    codigoCurso: string;
    precio: number;
    imagenPortada?: string;
  };
  estadoPago: 'pendiente' | 'pagado' | 'cancelado';
  metodoPago?: string;
  montoCurso: number;
  fechaInscripcion: string;
}

interface MetodoPago {
  metodoPago: string;
  nombreTitular?: string;
  numeroCuenta?: string;
  nombreBanco?: string;
  tipoCuenta?: string;
  numeroCelular?: string;
  comisionPorcentaje?: string;
  comisionFija?: string;
  instrucciones?: string;
  esManual: boolean;
  tieneComision: boolean;
  comision: string;
  montoBase: string;
  montoFinal: string;
}

interface ResumenResponse {
  inscripciones: Inscripcion[];
  metodosPago?: MetodoPago[];
  resumen?: {
    cantidad: number;
    subtotal: number;
    descuento: number;
    porcentajeDescuento: number;
    montoConDescuento: number;
  };
  mensaje?: string;
}

export default function ResumenPagosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inscripcionIdsParam = searchParams.get('inscripciones');
  
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [metodosPago, setMetodosPago] = useState<MetodoPago[]>([]);
  const [metodoPagoSeleccionado, setMetodoPagoSeleccionado] = useState<string>('niubiz');
  const [loading, setLoading] = useState(true);
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [eliminandoCurso, setEliminandoCurso] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [dataCargada, setDataCargada] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const { abrirCheckout } = useNiubizCheckout();
  const [modalExitoOpen, setModalExitoOpen] = useState(false);

  // Estado para el modal de confirmación
  const [modalEliminar, setModalEliminar] = useState<{
    open: boolean;
    inscripcionId: number | null;
    cursoNombre: string;
    cursoCodigo: string;
    monto: number;
  }>({
    open: false,
    inscripcionId: null,
    cursoNombre: '',
    cursoCodigo: '',
    monto: 0
  });

  const [resumen, setResumen] = useState({
    cantidad: 0,
    subtotal: 0,
    descuento: 0,
    porcentajeDescuento: 0,
    montoConDescuento: 0
  });

  useEffect(() => {
    cargarResumen();
  }, []);

  const cargarResumen = async () => {
    try {
      setLoading(true);
      setError('');
      
      let url = '/inscripciones/pendientes-pago';
      if (inscripcionIdsParam) {
        url = `/inscripciones/pendientes-pago?ids=${inscripcionIdsParam}`;
      }

      const response = await apiClient.get(url);
      
      if (response.data.success) {
        const data: ResumenResponse = response.data.data;
        
        if (data.inscripciones && Array.isArray(data.inscripciones)) {
          setInscripciones(data.inscripciones);
          
          if (data.resumen) {
            setResumen(data.resumen);
          } else {
            calcularResumen(data.inscripciones);
          }
        } else {
          setInscripciones([]);
        }
        
        const montoBase = data.resumen?.montoConDescuento || resumen.montoConDescuento;
        const metodosNiubiz = crearMetodosPagoNiubiz(montoBase);
        setMetodosPago(metodosNiubiz);
        setMetodoPagoSeleccionado('niubiz');
        
        setDataCargada(true);
      } else {
        setError(response.data.message || 'Error al cargar el resumen de pagos');
      }
    } catch (err: any) {
      console.error('Error cargando resumen:', err);
      const metodosNiubiz = crearMetodosPagoNiubiz(0);
      setMetodosPago(metodosNiubiz);
      setMetodoPagoSeleccionado('niubiz');
      setError(err.response?.data?.message || 'Error al cargar la información de pagos');
    } finally {
      setLoading(false);
    }
  };

  const calcularResumen = (inscripcionesList: Inscripcion[]) => {
    const subtotal = inscripcionesList.reduce((sum, insc) => sum + Number(insc.montoCurso || 0), 0);
    const cantidad = inscripcionesList.length;
    
    let descuento = 0;
    let porcentajeDescuento = 0;
    
    if (cantidad >= 3) {
      porcentajeDescuento = 10;
      descuento = subtotal * 0.10;
    } else if (cantidad === 2) {
      porcentajeDescuento = 5;
      descuento = subtotal * 0.05;
    }
    
    const montoConDescuento = subtotal - descuento;
    
    setResumen({
      cantidad,
      subtotal,
      descuento,
      porcentajeDescuento,
      montoConDescuento
    });
  };

  const crearMetodosPagoNiubiz = (montoBase: number): MetodoPago[] => {
    return [
      {
        metodoPago: 'niubiz',
        esManual: false,
        tieneComision: false,
        comision: '0.00',
        montoBase: montoBase.toFixed(2),
        montoFinal: montoBase.toFixed(2),
        instrucciones: 'Pago seguro con tarjeta de crédito o débito vía Niubiz (VisaNet). Activación inmediata.'
      }
    ];
  };

  // Función para abrir el modal de confirmación
  const abrirModalEliminar = (inscripcion: Inscripcion) => {
    setModalEliminar({
      open: true,
      inscripcionId: inscripcion.id,
      cursoNombre: inscripcion.curso.nombre,
      cursoCodigo: inscripcion.curso.codigoCurso,
      monto: inscripcion.montoCurso
    });
  };

  // Función para cerrar el modal
  const cerrarModalEliminar = () => {
    setModalEliminar({
      open: false,
      inscripcionId: null,
      cursoNombre: '',
      cursoCodigo: '',
      monto: 0
    });
  };

  // Función para confirmar la eliminación
  const confirmarEliminarCurso = async () => {
    if (!modalEliminar.inscripcionId) return;

    const inscripcionId = modalEliminar.inscripcionId;
    setEliminandoCurso(inscripcionId);
    setError('');

    try {
      const response = await apiClient.delete(`/inscripciones/${inscripcionId}`);
      
      if (response.data.success) {
        const inscripcionesActualizadas = inscripciones.filter(insc => insc.id !== inscripcionId);
        setInscripciones(inscripcionesActualizadas);
        calcularResumen(inscripcionesActualizadas);
        
        const cursoEliminado = inscripciones.find(insc => insc.id === inscripcionId);
        const nuevoMontoBase = resumen.montoConDescuento - (cursoEliminado?.montoCurso || 0);
        const metodosActualizados = crearMetodosPagoNiubiz(nuevoMontoBase);
        setMetodosPago(metodosActualizados);
        
        setMensajeExito(`"${modalEliminar.cursoNombre}" eliminado correctamente`);
        setTimeout(() => setMensajeExito(''), 3000);

        cerrarModalEliminar();

        if (inscripcionesActualizadas.length === 0) {
          setTimeout(() => {
            router.push('/estudiante/cursos');
          }, 1500);
        }
      } else {
        setError(response.data.message || 'Error al eliminar el curso');
      }
    } catch (err: any) {
      console.error('Error eliminando curso:', err);
      setError(err.response?.data?.message || 'Error al eliminar el curso');
    } finally {
      setEliminandoCurso(null);
    }
  };

  const handlePagarTodo = async () => {
    if (inscripciones.length === 0) {
      setError('No hay cursos para pagar');
      return;
    }

    setProcesandoPago(true);
    setError('');

    try {
      const metodoSeleccionado = metodosPago.find(m => m.metodoPago === metodoPagoSeleccionado);
      
      if (!metodoSeleccionado) {
        throw new Error('Método de pago no válido');
      }

      const inscripcionIds = inscripciones.map(i => i.id);

      const response = await apiClient.post('/pagos/gateway', {
        tipoPago: 'curso',
        idReferencia: inscripcionIds[0],
        monto: parseFloat(metodoSeleccionado.montoFinal),
        metodoPago: 'niubiz',
        descripcion: `Pago de ${inscripcionIds.length} cursos`,
        inscripciones: inscripcionIds
      });

      if (!response.data.success) {
        setError(response.data.message || 'No se pudo iniciar el proceso de pago');
        setProcesandoPago(false);
        return;
      }

      const { pagoId, sessionKey, merchantId, purchaseNumber } = response.data.data;

      const resultadoCheckout = await abrirCheckout({
        sessionKey,
        merchantId,
        purchaseNumber,
        amount: metodoSeleccionado.montoFinal
      });

      const autorizacion = await apiClient.post('/pagos/gateway/niubiz/autorizar', {
        pagoId,
        transactionToken: resultadoCheckout.transactionToken
      });

      if (autorizacion.data.success) {
       setModalExitoOpen(true);
  setTimeout(() => {
    router.push('/dashboard');
  }, 1500); // 4 segund
      } else {
        setError(autorizacion.data.message || 'El pago no pudo ser autorizado');
      }
    } catch (err: any) {
      console.error('Error al procesar pago:', err);
      if (err.message === 'CANCELADO_USUARIO') {
        setError('Has cancelado el pago. Puedes intentarlo nuevamente.');
      } else {
        setError(err.response?.data?.message || err.message || 'Error al procesar el pago');
      }
    } finally {
      setProcesandoPago(false);
    }
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatCurrency = (value: any): string => {
    const num = typeof value === 'number' ? value : parseFloat(value) || 0;
    return num.toFixed(2);
  };

  const metodoActual = metodosPago.find(m => m.metodoPago === metodoPagoSeleccionado);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando resumen de pagos...</p>
        </div>
      </div>
    );
  }

  if (!dataCargada && inscripciones.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
        <Card className="max-w-md w-full shadow-2xl border-0">
          <CardHeader className="text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="h-10 w-10 text-gray-400" />
            </div>
            <CardTitle className="text-2xl">No hay cursos pendientes</CardTitle>
            <CardDescription>Todos tus cursos están al día</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="bg-red-50 rounded-xl p-4 border border-red-200 mb-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <p className="text-red-700">{error}</p>
                </div>
              </div>
            )}
            <Button 
              onClick={() => router.push('/estudiante/cursos')}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Ver Cursos Disponibles
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <ShoppingBag className="h-8 w-8 text-indigo-600" />
            Resumen de Pagos
          </h1>
          <p className="text-gray-600 text-lg">
            Revisa y completa el pago de tus cursos seleccionados
          </p>
        </div>

        {/* Mensaje de éxito */}
        {mensajeExito && (
          <div className="mb-6 bg-green-50 rounded-xl p-4 border border-green-200 animate-fade-in">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-green-700 font-medium">{mensajeExito}</span>
            </div>
          </div>
        )}

        {/* Grid de dos columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel Izquierdo - Cursos por Pagar */}
          <div className="lg:col-span-2">
            <Card className="shadow-2xl border-0 overflow-hidden backdrop-blur-sm bg-white/90 h-full">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                      <BookOpen className="h-6 w-6 text-indigo-600" />
                      Cursos por Pagar
                    </CardTitle>
                    <CardDescription className="text-base mt-1">
                      {resumen.cantidad} curso(s) pendientes de pago
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {resumen.porcentajeDescuento > 0 && (
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-4 py-2 text-sm shadow-md">
                        <Zap className="h-4 w-4 mr-1" />
                        {resumen.porcentajeDescuento}% Descuento
                      </Badge>
                    )}
                    <Badge variant="outline" className="px-3 py-1.5">
                      {inscripciones.length} cursos
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                <div className="space-y-4">
                  {inscripciones.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="h-8 w-8 text-green-500" />
                      </div>
                      <p className="text-gray-600 text-lg">No hay cursos pendientes</p>
                      <Button 
                        onClick={() => router.push('/estudiante/cursos')}
                        variant="outline"
                        className="mt-4"
                      >
                        Agregar Cursos
                      </Button>
                    </div>
                  ) : (
                    inscripciones.map((inscripcion) => (
                      <div 
                        key={inscripcion.id} 
                        className="group relative bg-white rounded-xl border-2 border-gray-100 hover:border-indigo-200 hover:shadow-lg transition-all duration-300 overflow-hidden"
                      >
                        <div className="flex items-start gap-4 p-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-800 group-hover:text-indigo-700 transition-colors text-lg">
                                  {inscripcion.curso.nombre}
                                </h4>
                                <p className="text-sm text-gray-500">{inscripcion.curso.codigoCurso}</p>
                                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-400">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {formatearFecha(inscripcion.fechaInscripcion)}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    Pendiente
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 flex-shrink-0">
                                <div className="text-right">
                                  <p className="text-xl font-bold text-indigo-700">
                                    ${formatCurrency(inscripcion.montoCurso)}
                                  </p>
                                  <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200">
                                    Pendiente
                                  </Badge>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                  onClick={() => abrirModalEliminar(inscripcion)}
                                  disabled={eliminandoCurso === inscripcion.id}
                                >
                                  {eliminandoCurso === inscripcion.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}

                  {/* Botón para agregar más cursos */}
                  {inscripciones.length > 0 && (
                    <Button
                      variant="outline"
                      className="w-full border-dashed border-2 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all"
                      onClick={() => router.push('/estudiante/cursos')}
                    >
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Agregar Más Cursos
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Panel Derecho - Resumen del Pago */}
          <div className="lg:col-span-1">
            <Card className="shadow-2xl border-0 overflow-hidden backdrop-blur-sm bg-white/90 h-full sticky top-8">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100">
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Wallet className="h-6 w-6 text-indigo-600" />
                  Resumen del Pago
                </CardTitle>
                <CardDescription>
                  Detalle de tu compra
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 space-y-6">
                {/* Detalle del resumen */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Cursos</span>
                    <span className="font-medium">{resumen.cantidad}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">${formatCurrency(resumen.subtotal)}</span>
                  </div>
                  
                  {resumen.porcentajeDescuento > 0 && (
                    <div className="flex justify-between text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                      <span className="flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Descuento ({resumen.porcentajeDescuento}%)
                      </span>
                      <span className="font-semibold">-${formatCurrency(resumen.descuento)}</span>
                    </div>
                  )}

                  <Separator className="my-2" />
                  
                  <div className="flex justify-between text-lg font-bold pt-2">
                    <span>Total</span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                      ${formatCurrency(metodoActual?.montoFinal || resumen.montoConDescuento)}
                    </span>
                  </div>
                </div>

                <Separator />

                {/* Método de pago - Niubiz */}
                

                

                

                {error && (
                  <div className="bg-red-50 rounded-xl p-3 border border-red-200">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-red-700">{error}</span>
                    </div>
                  </div>
                )}

                {/* Botón de pago */}
                <Button
                  className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-semibold py-5 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50"
                  onClick={handlePagarTodo}
                  disabled={procesandoPago || inscripciones.length === 0}
                  size="lg"
                >
                  {procesandoPago ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      Pagar Ahora
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <div className="text-center">
                  <p className="text-[10px] text-gray-400">
                    {inscripciones.length} curso(s) · Total: ${formatCurrency(metodoActual?.montoFinal || resumen.montoConDescuento)}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400">
                  <Shield className="h-3 w-3" />
                  <span>Pago seguro con VisaNet</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Modal de Confirmación para Eliminar Curso */}
        <Dialog open={modalEliminar.open} onOpenChange={cerrarModalEliminar}>
          <DialogContent className="sm:max-w-[425px] bg-white/95 backdrop-blur-sm border-0 shadow-2xl rounded-2xl p-0 overflow-hidden">
            <div className="relative">
              {/* Header con gradiente */}
              <div className="bg-gradient-to-r from-red-500 to-rose-600 p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                    <AlertTriangle className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <DialogTitle className="text-white text-xl font-bold">
                      ¿Eliminar curso?
                    </DialogTitle>
                    <DialogDescription className="text-white/80 text-sm">
                      Esta acción no se puede deshacer
                    </DialogDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white/70 hover:text-white hover:bg-white/10 rounded-full h-8 w-8 flex-shrink-0"
                    onClick={cerrarModalEliminar}
                  >
                    
                  </Button>
                </div>
              </div>

              {/* Contenido del modal */}
              <div className="p-6 space-y-4">
                <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <BookOpen className="h-4 w-4 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm">
                        {modalEliminar.cursoNombre}
                      </p>
                      <p className="text-xs text-gray-500">
                        {modalEliminar.cursoCodigo}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500">Monto</p>
                    <p className="text-sm font-bold text-gray-800">
                      ${formatCurrency(modalEliminar.monto)}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500">Estado</p>
                    <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200">
                      Pendiente
                    </Badge>
                  </div>
                </div>

                <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-amber-700">
                      Al eliminar este curso, se actualizará el total a pagar automáticamente.
                    </p>
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    variant="outline"
                    onClick={cerrarModalEliminar}
                    className="flex-1 border-gray-200 hover:bg-gray-50"
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={confirmarEliminarCurso}
                    className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                    disabled={eliminandoCurso === modalEliminar.inscripcionId}
                  >
                    {eliminandoCurso === modalEliminar.inscripcionId ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Eliminando...
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar Curso
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-400">
          <p>Powered by Niubiz VisaNet · Pago seguro con tecnología de encriptación</p>
        </div>
      </div>


      <Dialog open={modalExitoOpen} onOpenChange={() => {}}>
  <DialogContent 
    className="sm:max-w-md text-center border-0 shadow-2xl [&>button]:hidden"
  >
    <DialogHeader className="items-center space-y-4">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
        <CheckCircle2 className="h-9 w-9 text-green-600" />
      </div>
      <DialogTitle className="text-2xl font-bold text-gray-800">
        ¡Pago Exitoso!
      </DialogTitle>
      <DialogDescription className="text-base text-gray-600">
        Tu pago fue Exitoso.
      </DialogDescription>
    </DialogHeader>

    <Button
      className="w-full mt-4 bg-gradient-to-r from-green-600 via-emerald-600 to-yellow-500 hover:from-green-700 hover:via-emerald-700 hover:to-yellow-600 text-white font-bold"
      onClick={() => router.push('/dashboard')}
    >
      Ir al Dashboard
    </Button>
  </DialogContent>
</Dialog>
    </div>
  );
}