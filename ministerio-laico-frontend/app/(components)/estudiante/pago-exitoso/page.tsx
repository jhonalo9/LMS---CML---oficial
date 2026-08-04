// app/(components)/estudiante/pago-exitoso/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Home, BookOpen, Receipt, Loader2 } from 'lucide-react';
import apiClient from '@/app/src/lib/api/client';

export default function PagoExitosoPage() {
  const router = useRouter();
  const [verificando, setVerificando] = useState(true);
  const [matricula, setMatricula] = useState<any>(null);

  useEffect(() => {
    verificarEstado();
  }, []);

  const verificarEstado = async () => {
    try {
      const response = await apiClient.get('/matriculas/mi-matricula');
      if (response.data.success) {
        const data = response.data.data;
        setMatricula(data.matricula || data);
      }
    } catch (err) {
      console.error('Error verificando estado tras pago:', err);
    } finally {
      setVerificando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <Card className="border-green-200 shadow-lg">
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center border-4 border-white shadow-md">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl">¡Pago confirmado!</CardTitle>
            <CardDescription>
              Tu pago fue procesado y verificado correctamente
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 pt-4">
            {verificando ? (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500 py-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                Verificando estado de tu cuenta...
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Receipt className="h-4 w-4" />
                  Detalle
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  {matricula?.codigoMatricula && (
                    <p>
                      Código de matrícula: <strong>{matricula.codigoMatricula}</strong>
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <span>Estado:</span>
                    <Badge className="bg-green-100 text-green-800">Pagado</Badge>
                  </div>
                </div>
              </div>
            )}

            <Separator />

            <p className="text-sm text-gray-600 text-center">
              Ya puedes acceder a tu contenido. Si acabas de pagar un curso, este se
              activará automáticamente en tu panel.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => router.push('/estudiante/mis-pagos')}
              >
                <Receipt className="h-4 w-4 mr-2" />
                Ver Mis Pagos
              </Button>
              <Button className="flex-1" onClick={() => router.push('/dashboard')}>
                <Home className="h-4 w-4 mr-2" />
                Ir al Dashboard
              </Button>
            </div>

            <Button
              variant="ghost"
              className="w-full"
              onClick={() => router.push('/estudiante/cursos')}
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Explorar más cursos
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}