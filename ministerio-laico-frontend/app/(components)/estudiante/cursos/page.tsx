// app/estudiante/cursos/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  AlertCircle, 
  ShoppingCart,
  Tag,
  CheckCircle,
  BookOpen,
  Users,
  Clock,
  Award,
  Sparkles,
  Zap,
  TrendingUp,
  ArrowRight,
  Gift,
  Percent,
  Shield,
  Wallet,
  InfoIcon,
  ArrowLeft
} from 'lucide-react';
import apiClient from '@/app/src/lib/api/client';

interface Curso {
  id: number;
  nombre: string;
  codigoCurso: string;
  precio: number;
  descripcion?: string;
  totalUnidades?: number;
  profesores?: any[];
  _count?: {
    unidades: number;
    evaluaciones: number;
    inscripciones: number;
  };
}

export default function CursosPage() {
  const router = useRouter();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [selectedCursos, setSelectedCursos] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCursos, setLoadingCursos] = useState(true);
  const [descuentoInfo, setDescuentoInfo] = useState<{
    tieneDescuento: boolean;
    porcentaje: number;
    montoDescuento: number;
    totalConDescuento: number;
  } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarCursos();
  }, []);

  useEffect(() => {
    calcularDescuento();
  }, [selectedCursos]);

  const cargarCursos = async () => {
    try {
      const response = await apiClient.get('/inscripciones/disponibles');
      if (response.data.success) {
        setCursos(response.data.data);
      }
    } catch (error) {
      console.error('Error cargando cursos:', error);
      setError('Error al cargar los cursos disponibles');
    } finally {
      setLoadingCursos(false);
    }
  };

  const calcularDescuento = async () => {
    if (selectedCursos.length === 0) {
      setDescuentoInfo(null);
      return;
    }

    try {
      const response = await apiClient.post('/inscripciones/calcular-descuento', {
        cursoIds: selectedCursos
      });

      if (response.data.success) {
        setDescuentoInfo({
          tieneDescuento: response.data.data.porcentajeDescuento > 0,
          porcentaje: response.data.data.porcentajeDescuento,
          montoDescuento: response.data.data.descuento,
          totalConDescuento: response.data.data.total
        });
      }
    } catch (error) {
      console.error('Error calculando descuento:', error);
      // Calcular básico
      const total = selectedCursos.reduce((sum, cursoId) => {
        const curso = cursos.find(c => c.id === cursoId);
        return sum + (curso?.precio || 0);
      }, 0);

      let descuento = 0;
      let porcentaje = 0;
      
      if (selectedCursos.length >= 3) {
        porcentaje = 10;
        descuento = total * 0.10;
      } else if (selectedCursos.length === 2) {
        porcentaje = 5;
        descuento = total * 0.05;
      }

      setDescuentoInfo({
        tieneDescuento: porcentaje > 0,
        porcentaje,
        montoDescuento: descuento,
        totalConDescuento: total - descuento
      });
    }
  };

  const handleInscribirMultiples = async () => {
    if (selectedCursos.length === 0) {
      alert('Selecciona al menos un curso');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/inscripciones/inscribir-multiples', {
        cursoIds: selectedCursos
      });

      if (response.data.success) {
        const inscripcionIds = response.data.data.inscripciones.map((insc: any) => insc.id);
        router.push(`/estudiante/resumen-pagos?inscripciones=${inscripcionIds.join(',')}`);
      }
    } catch (error: any) {
      console.error('Error inscribiendo a cursos múltiples:', error);
      setError(error.response?.data?.message || 'Error al inscribirse a los cursos');
      alert(error.response?.data?.message || 'Error al inscribirse a los cursos');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCurso = (cursoId: number) => {
    setSelectedCursos(prev => {
      if (prev.includes(cursoId)) {
        return prev.filter(id => id !== cursoId);
      } else {
        const MAX_SELECCION = 12;
        if (prev.length >= MAX_SELECCION) {
          alert(`Solo puedes seleccionar máximo ${MAX_SELECCION} cursos a la vez`);
          return prev;
        }
        return [...prev, cursoId];
      }
    });
  };

  // Calcular subtotal con validación de tipo
  const calcularSubtotal = (): number => {
    const total = selectedCursos.reduce((sum, cursoId) => {
      const curso = cursos.find(c => c.id === cursoId);
      const precio = curso?.precio || 0;
      return sum + (typeof precio === 'number' ? precio : parseFloat(precio) || 0);
    }, 0);
    return typeof total === 'number' ? total : parseFloat(total) || 0;
  };

  const subtotal = calcularSubtotal();

  const getDescuentoNivel = () => {
    const count = selectedCursos.length;
    if (count >= 3) { 
      return { 
        nivel: 'Máximo', 
        porcentaje: 10, 
        icon: <Gift className="h-4 w-4" />, 
        color: 'from-purple-500 to-pink-500' 
      };
    }
    if (count === 2) { 
      return { 
        nivel: 'Medio', 
        porcentaje: 5, 
        icon: <Percent className="h-4 w-4" />, 
        color: 'from-blue-500 to-indigo-500' 
      };
    }
    return { 
      nivel: 'Sin descuento', 
      porcentaje: 0, 
      icon: <TrendingUp className="h-4 w-4" />, 
      color: 'from-gray-400 to-gray-500' 
    };
  };

  // Función segura para formatear números
  const formatCurrency = (value: any): string => {
    const num = typeof value === 'number' ? value : parseFloat(value) || 0;
    return num.toFixed(2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 py-8 px-4">
      
      <div className="container mx-auto max-w-5xl">
        <Button
              variant="ghost"
              size="sm"
              className="mb-2 -ml-2 text-gray-600"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Volver
            </Button>
        {/* Header mejorado */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full px-4 py-1.5 mb-4">
            <Sparkles className="h-4 w-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-700">Catálogo de Cursos</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <BookOpen className="h-8 w-8 text-purple-600" />
            Selecciona tus Cursos
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Elige los cursos en los que deseas inscribirte. 
            <span className="text-purple-600 font-medium"> Inscripción múltiple = mejores descuentos</span>
          </p>
        </div>

        {/* Banner promocional moderno */}
        {selectedCursos.length === 0 && (
          <div className="relative overflow-hidden mb-6 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 p-1">
            <div className="relative bg-white/95 backdrop-blur-sm rounded-xl p-6">
              <div className="absolute top-0 right-0 w-48 h-48 bg-purple-100/20 rounded-full -translate-y-1/2 translate-x-1/3" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-100/20 rounded-full translate-y-1/2 -translate-x-1/3" />
              
              <div className="relative flex flex-col md:flex-row items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <Tag className="h-8 w-8 text-white" />
                  </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h4 className="text-lg font-bold text-gray-800 flex items-center justify-center md:justify-start gap-2">
                    <Zap className="h-5 w-5 text-yellow-500" />
                    ¡Ahorra con inscripción múltiple!
                  </h4>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2">
                    <Badge className="bg-purple-100 text-purple-800 border-0 px-3 py-1">
                      2 cursos → 5% OFF
                    </Badge>
                    <Badge className="bg-pink-100 text-pink-800 border-0 px-3 py-1">
                      3+ cursos → 10% OFF
                    </Badge>
                    <Badge className="bg-indigo-100 text-indigo-800 border-0 px-3 py-1">
                      Pago único
                    </Badge>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-xs font-bold text-purple-700">1</span>
                    </div>
                    <div className="w-8 h-8 bg-pink-200 rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-xs font-bold text-pink-700">2</span>
                    </div>
                    <div className="w-8 h-8 bg-indigo-200 rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-xs font-bold text-indigo-700">3</span>
                    </div>
                    <div className="w-8 h-8 bg-emerald-200 rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-xs font-bold text-emerald-700">+</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Card principal */}
        <Card className="shadow-2xl border-0 overflow-hidden backdrop-blur-sm bg-white/90">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-purple-100">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <ShoppingCart className="h-6 w-6 text-purple-600" />
                  Cursos Disponibles
                </CardTitle>
                <CardDescription className="text-base mt-1">
                  {cursos.length} cursos disponibles para inscripción
                </CardDescription>
              </div>
              {selectedCursos.length > 0 && (
                <Badge className="bg-purple-100 text-purple-800 border-0 px-4 py-2 text-base">
                  {selectedCursos.length} seleccionados
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            {error && (
              <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <span className="text-red-700">{error}</span>
                </div>
              </div>
            )}

            {loadingCursos ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                <p className="text-gray-600">Cargando cursos disponibles...</p>
              </div>
            ) : cursos.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="h-10 w-10 text-gray-400" />
                </div>
                <p className="text-gray-600 text-lg">No hay cursos disponibles</p>
                <Button 
                  onClick={() => router.push('/dashboard')} 
                  className="mt-4"
                  variant="outline"
                >
                  Volver al Dashboard
                </Button>
              </div>
            ) : (
              <>
                {/* Contador de selección mejorado */}
                {selectedCursos.length > 0 && (
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                          <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <span className="font-semibold text-gray-800">
                            {selectedCursos.length} curso(s) seleccionado(s)
                          </span>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span>Subtotal: ${formatCurrency(subtotal)}</span>
                            {descuentoInfo?.tieneDescuento && (
                              <Badge className="bg-green-100 text-green-800 border-0">
                                -${formatCurrency(descuentoInfo.montoDescuento)}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <Badge className={`bg-gradient-to-r ${getDescuentoNivel().color} text-white border-0 px-4 py-2 text-sm shadow-md`}>
                        {getDescuentoNivel().icon}
                        <span className="ml-1">
                          {getDescuentoNivel().porcentaje > 0 
                            ? `${getDescuentoNivel().porcentaje}% OFF`
                            : 'Sin descuento'}
                        </span>
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Lista de cursos mejorada */}
                <div className="grid gap-4">
                  {cursos.map((curso) => (
                    <div 
                      key={curso.id} 
                      className={`group relative transition-all duration-300 rounded-xl border-2 ${
                        selectedCursos.includes(curso.id) 
                          ? 'border-purple-500 bg-gradient-to-r from-purple-50/80 to-indigo-50/80 shadow-lg shadow-purple-100/50' 
                          : 'border-gray-100 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-100/30'
                      }`}
                    >
                      {/* Badge de selección */}
                      {selectedCursos.includes(curso.id) && (
                        <div className="absolute -top-2 -right-2">
                          <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                            <CheckCircle className="h-4 w-4 text-white" />
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-start gap-4 p-4">
                        <Checkbox
                          id={`curso-${curso.id}`}
                          checked={selectedCursos.includes(curso.id)}
                          onCheckedChange={() => handleToggleCurso(curso.id)}
                          className={`mt-1 w-5 h-5 ${selectedCursos.includes(curso.id) ? 'border-purple-500' : ''}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                            <div className="flex-1">
                              <Label 
                                htmlFor={`curso-${curso.id}`} 
                                className="font-semibold text-lg text-gray-800 cursor-pointer group-hover:text-purple-700 transition-colors"
                              >
                                {curso.nombre}
                              </Label>
                              <p className="text-sm text-gray-500">{curso.codigoCurso}</p>
                              
                              {curso.descripcion && (
                                <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                  {curso.descripcion}
                                </p>
                              )}
                              
                              <div className="flex flex-wrap gap-2 mt-3">
                                {curso._count && (
                                  <>
                                    <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                                      <BookOpen className="h-3 w-3 mr-1" />
                                      {curso._count.unidades || curso.totalUnidades || 4} unidades
                                    </Badge>
                                    <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                                      <Award className="h-3 w-3 mr-1" />
                                      {curso._count.evaluaciones || 4} evaluaciones
                                    </Badge>
                                    {curso._count.inscripciones && (
                                      <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                                        <Users className="h-3 w-3 mr-1" />
                                        {curso._count.inscripciones} estudiantes
                                      </Badge>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4 md:flex-col md:items-end flex-shrink-0">
                              <div className="text-right">
                                <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                                  ${formatCurrency(curso.precio)}
                                </p>
                                <p className="text-xs text-gray-400">por curso</p>
                              </div>
                              {selectedCursos.includes(curso.id) && (
                                <Badge className="bg-purple-100 text-purple-800 border-0 animate-pulse">
                                  Seleccionado
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Resumen de compra mejorado */}
                {selectedCursos.length > 0 && (
                  <>
                    <Separator className="my-4" />
                    
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl p-6 border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center shadow-md">
                          <Wallet className="h-5 w-5 text-white" />
                        </div>
                        <h3 className="font-bold text-xl text-gray-800">Resumen del Pedido</h3>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-gray-600">
                            <span>Subtotal ({selectedCursos.length} cursos)</span>
                            <span className="font-medium">${formatCurrency(subtotal)}</span>
                          </div>
                          
                          {descuentoInfo?.tieneDescuento && (
                            <div className="flex justify-between text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Gift className="h-4 w-4" />
                                <span>Descuento ({descuentoInfo.porcentaje}%)</span>
                              </div>
                              <span className="font-semibold">-${formatCurrency(descuentoInfo.montoDescuento)}</span>
                            </div>
                          )}
                          
                          <Separator className="my-2" />
                          
                          <div className="flex justify-between text-xl font-bold pt-2">
                            <span>Total a pagar</span>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                              ${formatCurrency(descuentoInfo?.totalConDescuento || subtotal)}
                            </span>
                          </div>
                        </div>

                        {/* Beneficios */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white rounded-xl p-4 border border-gray-100">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Shield className="h-4 w-4 text-green-500" />
                            <span>Pago único seguro</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Zap className="h-4 w-4 text-yellow-500" />
                            <span>Acceso inmediato</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <TrendingUp className="h-4 w-4 text-purple-500" />
                            <span>Progreso centralizado</span>
                          </div>
                        </div>

                        <Button 
                          onClick={handleInscribirMultiples} 
                          className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-700 hover:via-indigo-700 hover:to-pink-700 text-white font-semibold py-6 text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]"
                          disabled={loading || selectedCursos.length === 0}
                          size="lg"
                        >
                          {loading ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                              Procesando inscripción...
                            </>
                          ) : (
                            <>
                              Inscribirse a {selectedCursos.length} Curso(s)
                              <ArrowRight className="ml-2 h-5 w-5" />
                            </>
                          )}
                        </Button>
                        
                        <p className="text-xs text-gray-400 text-center">
                          * Serás redirigido a la página de pagos para completar tu inscripción
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {/* Información adicional mejorada */}
                <div className="bg-gradient-to-r from-blue-50/50 to-purple-50/50 rounded-xl p-4 border border-blue-100">
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <InfoIcon className="h-4 w-4 text-blue-600" />
                      </div>
                      <span>Puedes seleccionar de 1 a 6 cursos</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-purple-600" />
                      </div>
                      <span>Los cursos ya inscritos no aparecen</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                        <AlertCircle className="h-4 w-4 text-pink-600" />
                      </div>
                      <span>Consultas: admin@ministeriolaico.com</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Footer decorativo */}
        <div className="mt-8 text-center text-sm text-gray-400">
          <p className="flex items-center justify-center gap-2">
            <Shield className="h-4 w-4" />
            Sistema de inscripción seguro
            <span className="mx-2">·</span>
            <Clock className="h-4 w-4" />
            Disponible 24/7
          </p>
        </div>
      </div>
    </div>
  );
}