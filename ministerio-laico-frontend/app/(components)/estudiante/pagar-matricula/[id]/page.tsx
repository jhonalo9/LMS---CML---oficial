// app/estudiante/pagar-matricula/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CreditCard, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  XCircle,
  Shield,
  Zap,
  Lock,
  CircleCheckBig,
  ArrowRight,
  Building2,
  Smartphone,
  Wallet,
  InfoIcon,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import apiClient from '@/app/src/lib/api/client';
import LoadingSpinner from '@/app/(components)/LoadingSpinner';
import useNiubizCheckout from '@/app/src/hooks/useNiubizCheckout';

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

interface MatriculaResponse {
  matricula: {
    id: number;
    codigoMatricula: string;
    montoMatricula: number;
    estadoPago: string;
    activa: boolean;
    metodoPago?: string;
    fechaPago?: string;
  };
  metodosPago?: MetodoPago[];
  mensaje?: string;
}

export default function PagarMatriculaPage() {
  const params = useParams();
  const router = useRouter();
  const [metodoPago, setMetodoPago] = useState<string>('niubiz');
  const [metodosPago, setMetodosPago] = useState<MetodoPago[]>([]);
  const [matricula, setMatricula] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [dataCargada, setDataCargada] = useState(false);
  const [modalExitoOpen, setModalExitoOpen] = useState(false);

  const { abrirCheckout } = useNiubizCheckout();

  useEffect(() => {
    cargarMatricula();
  }, [params.id]);

  const cargarMatricula = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await apiClient.get(`/matriculas/mi-matricula`);
      
      if (response.data.success) {
        const matriculaData = response.data.data;
        console.log('Data recibida matrícula:', matriculaData);
        
        const matriculaObj = matriculaData.matricula || matriculaData;
        
        setMatricula(matriculaObj);
        
        if (matriculaObj.estadoPago === 'pagado') {
          console.log('Matrícula ya pagada, redirigiendo...');
          setTimeout(() => {
            router.push('/dashboard');
          }, 1000);
          return;
        } else if (matriculaObj.estadoPago === 'pendiente' && matriculaObj.metodoPago) {
          console.log('Matrícula con pago pendiente de verificación');
          setTimeout(() => {
            router.push('/estudiante/pago-en-revision?tipo=matricula&referencia=' + 
              matriculaObj.codigoMatricula + 
              '&monto=' + matriculaObj.montoMatricula);
          }, 1000);
          return;
        }
        
        // Crear solo método Niubiz
        const montoMatricula = parseFloat(matriculaObj.montoMatricula) || 50;
        const metodos = crearMetodosPagoNiubiz(montoMatricula);
        setMetodosPago(metodos);
        setMetodoPago('niubiz');
        setDataCargada(true);
      } else {
        setError(response.data.message || 'Error al cargar la matrícula');
      }
    } catch (err: any) {
      console.error('Error cargando matrícula:', err);
      setError(err.response?.data?.message || 'Error al cargar la información de pago');
    } finally {
      setLoading(false);
    }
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
        instrucciones: 'Pago seguro con tarjeta de crédito o débito vía Niubiz (VisaNet)'
      }
    ];
  };

  const handlePagar = async () => {
    if (!metodoPago) {
      setError('Por favor, selecciona un método de pago');
      return;
    }

    setProcesando(true);
    setError('');
    
    try {
      const metodoSeleccionado = metodosPago.find(m => m.metodoPago === metodoPago);
      
      if (!metodoSeleccionado) {
        throw new Error('Método de pago no válido');
      }

      // Iniciar pago con Niubiz
      const response = await apiClient.post('/pagos/gateway', {
        tipoPago: 'matricula',
        idReferencia: params.id,
        monto: parseFloat(metodoSeleccionado.montoFinal),
        metodoPago: 'niubiz',
        descripcion: 'Pago de matrícula'
      });

      if (!response.data.success) {
        setError(response.data.message || 'Error al crear la sesión de pago');
        setProcesando(false);
        return;
      }

      const { pagoId, sessionKey, merchantId, purchaseNumber } = response.data.data;

      // Abrir checkout de Niubiz
      const resultadoCheckout = await abrirCheckout({
        sessionKey,
        merchantId,
        purchaseNumber,
        amount: metodoSeleccionado.montoFinal
      });

      // Autorizar el pago
      const autorizacion = await apiClient.post('/pagos/gateway/niubiz/autorizar', {
        pagoId,
        transactionToken: resultadoCheckout.transactionToken
      });

      if (autorizacion.data.success) {
        setModalExitoOpen(true);
  setTimeout(() => {
    router.push('/estudiante/cursos');
  }, 1500);
      } else {
        setError(autorizacion.data.message || 'El pago no pudo ser autorizado');
      }
    } catch (err: any) {
      console.error('Error:', err);
      console.error('🔍 Detalle del backend:', JSON.stringify(err.response?.data)); 
      if (err.message === 'CANCELADO_USUARIO') {
        setError('Has cancelado el pago. Puedes intentarlo nuevamente.');
      } else {
        setError(err.response?.data?.message || err.message || 'Error al procesar el pago');
      }
    } finally {
      setProcesando(false);
    }
  };

  // Mostrar pantalla de carga mientras se verifica
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <LoadingSpinner 
          text="Verificando estado de matrícula..."
          size="lg"
        />
      </div>
    );
  }

  // Si la matrícula ya está pagada
  if (matricula?.estadoPago === 'pagado') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4">
        <Card className="max-w-md w-full shadow-2xl border-green-100">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                <CircleCheckBig className="h-10 w-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-800">¡Matrícula Pagada!</CardTitle>
            <CardDescription className="text-gray-600 text-base">
              Tu matrícula ya está activa y pagada
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-green-50 rounded-xl p-6 border border-green-200">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Código de matrícula</span>
                  <span className="font-semibold text-gray-800">{matricula.codigoMatricula}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estado</span>
                  <Badge className="bg-green-100 text-green-800 border-0 px-3 py-1">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Pagado
                  </Badge>
                </div>
                {matricula.fechaPago && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fecha de pago</span>
                    <span className="font-medium text-gray-800">
                      {new Date(matricula.fechaPago).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <Button 
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-6 text-lg"
              onClick={() => router.push('/dashboard')}
            >
              Ir al Dashboard
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Si la matrícula está pendiente con método de pago (en revisión)
  if (matricula?.estadoPago === 'pendiente' && matricula?.metodoPago) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 via-white to-orange-50 p-4">
        <Card className="max-w-md w-full shadow-2xl border-yellow-100">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                <Clock className="h-10 w-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-800">Pago en Revisión</CardTitle>
            <CardDescription className="text-gray-600 text-base">
              Tu pago de matrícula está siendo verificado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200">
              <div className="flex items-start gap-3">
                <InfoIcon className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-2">
                  <p className="font-medium text-yellow-800">Información del pago:</p>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li className="flex justify-between">
                      <span>Código:</span>
                      <span className="font-medium">{matricula.codigoMatricula}</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Monto:</span>
                      <span className="font-medium">${matricula.montoMatricula}</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Método:</span>
                      <span className="font-medium capitalize">{matricula.metodoPago}</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Estado:</span>
                      <Badge className="bg-yellow-100 text-yellow-800 border-0">
                        Pendiente de verificación
                      </Badge>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <p className="text-sm text-gray-600 text-center">
                Tu pago está siendo procesado por nuestro sistema.
                Te notificaremos cuando la verificación esté completa.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                <Clock className="h-4 w-4" />
                <span>Tiempo estimado: 24-48 horas hábiles</span>
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              <Button 
                variant="outline" 
                className="w-full border-yellow-300 hover:bg-yellow-50"
                onClick={() => router.push('/estudiante/pago-en-revision?tipo=matricula')}
              >
                Ver Estado
              </Button>
              <Button 
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                onClick={() => router.push('/dashboard')}
              >
                Volver al Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Si la matrícula fue rechazada
  if (matricula?.estadoPago === 'rechazado') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-rose-50 p-4">
        <Card className="max-w-md w-full shadow-2xl border-red-100">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-red-400 to-rose-500 rounded-full flex items-center justify-center shadow-lg">
                <XCircle className="h-10 w-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-red-700">Pago Rechazado</CardTitle>
            <CardDescription className="text-gray-600 text-base">
              Tu pago de matrícula fue rechazado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-red-50 rounded-xl p-6 border border-red-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800">Motivo del rechazo:</p>
                  <p className="text-red-700 mt-1">
                    {matricula.motivoRechazo || 'El pago no pudo ser procesado correctamente.'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <p className="text-sm font-medium text-gray-700">¿Qué puedes hacer?</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 text-sm text-gray-600">
                  <div className="h-6 w-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-gray-600">1</span>
                  </div>
                  <span>Verifica que los datos de tu tarjeta sean correctos</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-gray-600">
                  <div className="h-6 w-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-gray-600">2</span>
                  </div>
                  <span>Asegúrate de tener fondos suficientes en tu cuenta</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-gray-600">
                  <div className="h-6 w-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-gray-600">3</span>
                  </div>
                  <span>Contacta a soporte si el problema persiste</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <p className="text-sm font-medium text-gray-700 mb-3">Información de la matrícula:</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Código:</span>
                  <span className="font-medium">{matricula.codigoMatricula}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monto:</span>
                  <span className="font-medium">${matricula.montoMatricula}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estado:</span>
                  <Badge variant="outline" className="bg-red-100 text-red-800 border-0">
                    Rechazado
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              <Button 
                variant="outline" 
                className="w-full border-red-300 hover:bg-red-50"
                onClick={() => window.open('mailto:soporte@ministeriolaico.com?subject=Pago rechazado - ' + matricula.codigoMatricula, '_blank')}
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Contactar Soporte
              </Button>
              <Button 
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                onClick={() => {
                  setDataCargada(true);
                  setError('');
                }}
              >
                Intentar Nuevamente
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Página principal de pago con Niubiz
  return (
     <div className="min-h-screen relative overflow-hidden">

    {/* Imagen de fondo */}
    <img
      src="/fondo.png"
      alt="Fondo"
      className="absolute inset-0 w-full h-full object-cover blur-sm scale-110"
    />

    {/* Capa oscura */}
    <div className="absolute inset-0 bg-black/40"></div>

    {/* Contenido */}
    <div className="relative z-10 py-8 px-4">
      <div className="container mx-auto max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          
          <h1 className="text-4xl font-bold text-white mb-2">Pagar Matrícula</h1>
          <p className="text-gray-300 text-lg">Pago seguro con tarjeta de crédito o débito</p>
        </div>

        {/* Main Card */}
        <Card className="shadow-2xl border-0 overflow-hidden">
          {/* Matrícula Header */}
          <div className="bg-gradient-to-r from-indigo-900 via-purple-600 to-green-500 text-white p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/3" />
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-sm opacity-80 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Matrícula
                </p>
                <p className="text-xl font-semibold">{matricula?.codigoMatricula || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm opacity-80">Monto a pagar</p>
                  <p className="text-3xl font-bold">${(parseFloat(matricula?.montoMatricula) || 50).toFixed(2)}</p>
                </div>
                <Badge className="bg-white/20 text-white border-0 px-3 py-1 text-sm">
                  Pendiente
                </Badge>
              </div>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
           

            {/* Información del pago */}
           

            {/* Resumen del pago */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Lock className="h-4 w-4 text-indigo-600" />
                Resumen del pago
              </h4>
              
              {metodosPago.map(metodo => {
                const montoFinal = parseFloat(metodo.montoFinal);
                const montoBase = parseFloat(metodo.montoBase);
                
                return (
                  <div key={metodo.metodoPago} className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Monto de matrícula</span>
                      <span className="font-medium">${montoBase.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-green-600">
                      <span>Comisión</span>
                      <span className="font-medium">$0.00</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between items-center text-lg">
                      <span className="font-semibold text-gray-800">Total a pagar</span>
                      <span className="text-2xl font-bold text-indigo-600">
                        ${montoFinal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            

            {error && (
              <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <span className="text-red-700">{error}</span>
                </div>
              </div>
            )}

            {/* Botón de pago */}
            <Button 
              onClick={handlePagar} 
              className="w-full bg-gradient-to-r bg-indigo-800 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-semibold py-6 text-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
              disabled={procesando}
              size="lg"
            >
              {procesando ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Procesando pago...
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 h-5 w-5" />
                  Pagar
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>

            {/* Seguridad */}
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Pago seguro
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Shield className="h-3 w-3" />
                  Protegido por VisaNet
                </span>
                <span>•</span>
               
              </div>
              <p className="text-xs text-gray-400">
                Código de matrícula: {matricula?.codigoMatricula || 'No disponible'}
              </p>
            </div>
          </CardContent>
        </Card>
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