'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import apiClient from '@/app/src/lib/api/client';
import {
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  Sparkles,
  Shield,
  Zap,
  Clock,
  BookOpen,
  Heart,
  MessageSquare,
  DollarSign,
  Loader2,
  Lock
} from 'lucide-react';

export default function MatricularsePage() {
  const router = useRouter();
  const [respuestas, setRespuestas] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [caracteres, setCaracteres] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (respuestas.trim().length < 10) {
      setError('Por favor, escribe al menos 10 caracteres para compartir tu motivación');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/matriculas/crear', {
        respuestasAdicionales: respuestas
      });

      console.log('Respuesta crear matrícula:', response.data);

      if (response.data.success) {
        router.push(`/estudiante/pagar-matricula/${response.data.data.matricula.id}`);
      } else {
        setError(response.data.message || 'Error al crear matrícula');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setRespuestas(text);
    setCaracteres(text.length);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br bg from-green-900 via-green-700 to-green-800 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
      

        {/* Card principal */}
        <Card className="shadow-2xl border-0 overflow-hidden backdrop-blur-sm bg-white/90">
          <div className="bg-gradient-to-r from-green-900  to-green-900 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/3" />
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-sm text-white/80 flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Matrícula 2024-2025
                </p>
                <h2 className="text-2xl font-bold text-white mt-1">
                  ¡Bienvenido al Ministerio Laico!
                </h2>
              </div>
              <Badge className="bg-white/20 text-white border-0 px-4 py-2 text-sm backdrop-blur-sm">
                <Shield className="h-4 w-4 mr-1" />
                Inscripción abierta
              </Badge>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Beneficios */}
             

              <Separator />

              {/* Información del costo */}
              <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 rounded-xl p-4 border border-indigo-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">Costo de Matrícula</p>
                      <p className="text-sm text-gray-600">Incluye acceso a todos los servicios</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-indigo-600">$50.00</p>
                    <p className="text-xs text-gray-500">Pago único</p>
                  </div>
                </div>
              </div>

              {/* Campo de texto */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="respuestas" className="text-base font-semibold text-gray-800 flex items-center gap-2">
                    
                    ¿Por qué deseas estudiar en nuestro programa?
                  </Label>
                  <span className={`text-xs ${caracteres > 0 ? 'text-indigo-600' : 'text-gray-400'}`}>
                    {caracteres} caracteres
                  </span>
                </div>
                
                <div className="relative bg-white">
                  <Textarea
                    id="respuestas"
                    value={respuestas}
                    onChange={handleTextChange}
                    placeholder="Comparte tus motivaciones, aspiraciones y lo que te inspira a unirte a nuestra comunidad..."
                    required
                    rows={6}
                    className="resize-none border-2 focus:border-indigo-400 focus:ring-indigo-400 transition-all duration-200 p-4 text-base"
                  />
                  <div className="absolute bottom-3 right-3">
                    <MessageSquare className={`h-4 w-4 ${respuestas.length > 0 ? 'text-indigo-500' : 'text-gray-300'}`} />
                  </div>
                </div>
                
                <div className="flex items-center b- gap-2">
                  <p className="text-xs text-gray-600">
                    {respuestas.trim().length < 10 && respuestas.length > 0 ? (
                      <span className="text-yellow-600">Mínimo 10 caracteres</span>
                    ) : respuestas.trim().length >= 10 ? (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        ¡Excelente motivación!
                      </span>
                    ) : (
                      'Comparte tu motivación (mínimo 10 caracteres)'
                    )}
                  </p>
                </div>
              </div>

              {/* Información importante */}
              

              {error && (
                <div className="bg-red-50 rounded-xl p-4 border border-red-200 animate-shake">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <span className="text-red-700 text-sm">{error}</span>
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300 transition-all duration-200"
                  onClick={() => router.back()}
                  disabled={loading}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  className="flex-[2] bg-gradient-to-r from-blue-600  to-blue-600 hover:from-green-500 hover:via-green-700 hover:to-green-600 text-white font-semibold py-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50"
                  disabled={loading || respuestas.trim().length < 10}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Lock className="mr-2 h-5 w-5" />
                      Continuar al Pago ($50.00)
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>

              {/* Seguridad */}
              <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Shield className="h-3 w-3" />
                  Pago seguro
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Datos encriptados
                </span>
                <span>•</span>
                <span>Sin comisiones ocultas</span>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-400">
          <p>Ministerio Laico · Educación con propósito</p>
        </div>
      </div>
    </div>
  );
}