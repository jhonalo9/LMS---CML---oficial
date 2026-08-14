// app/(components)/estudiante/cursos/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/app/src/lib/store/authStore';
import { inscripcionesService } from '@/app/src/lib/api/inscripcionesService';
import EstudianteSidebar from '@/app/(components)/EstudianteSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BookOpen } from 'lucide-react';

export default function MisCursosPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [inscripciones, setInscripciones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    cargarCursos();
  }, [isAuthenticated, authLoading]);

  const cargarCursos = async () => {
    try {
      const res = await inscripcionesService.getMisInscripciones();
      if (res.success) {
        setInscripciones(res.data || []);
      }
    } catch (error) {
      console.error('Error cargando mis cursos:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 m-7 md:pl-60">
      <EstudianteSidebar />

      <div className="max-w-8xl mx-auto px-10 sm:px-10 lg:px-1 py-5">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Mis Cursos</h1>
          <Link href="/cursos">
            <Button variant="outline">+ Agregar</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {inscripciones.length === 0 ? (
            <div className="md:col-span-2 lg:col-span-3">
              <Card>
                <CardContent className="py-12 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No tienes cursos inscritos</h3>
                  <p className="text-gray-500 mb-4">
                    Explora nuestro catálogo y comienza tu formación
                  </p>
                  <Link href="/cursos">
                    <Button>Explorar Cursos</Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          ) : (
            inscripciones.map((inscripcion) => (
              <Link
                key={inscripcion.id}
                href={`/cursos/${inscripcion.cursoId}`}
                className="cursor-pointer"
              >
                <Card className="hover:shadow-xl transition-all duration-300 overflow-hidden rounded-md hover:scale-[1.02]">
                  <div className="relative h-48 bg-gradient-to-br from-yellow-300 to-yellow-400 overflow-hidden">
                    {inscripcion.curso.imagenPortada ? (
                      <img
                        src={inscripcion.curso.imagenPortada}
                        alt={inscripcion.curso.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="h-16 w-16 text-white/30" />
                      </div>
                    )}
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant={inscripcion.estadoCurso === 'en_progreso' ? 'default' : 'secondary'}
                        className="shadow-lg"
                      >
                        {inscripcion.estadoCurso === 'en_progreso'
                          ? 'En Progreso'
                          : inscripcion.estadoCurso === 'completado'
                          ? 'Completado'
                          : inscripcion.estadoCurso === 'no_iniciado'
                          ? 'No Iniciado'
                          : inscripcion.estadoCurso}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <Progress value={inscripcion.progresoPorcentaje} />
                    <div className="flex justify-between text-sm h-1 mt-1 mb-1 px-1">
                      <span className="font-medium">{inscripcion.progresoPorcentaje}%</span>
                    </div>
                  </div>

                  <CardHeader>
                    <CardTitle className="text-lg">{inscripcion.curso.nombre}</CardTitle>
                  </CardHeader>

                  <CardContent>
                    <div className="flex items-center gap-2 pt-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {inscripcion.curso.profesores?.[0]?.profesor?.fotoPerfil ? (
                          <img
                            src={inscripcion.curso.profesores[0].profesor.fotoPerfil}
                            alt={inscripcion.curso.profesores[0].profesor.nombres}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-xs font-semibold">
                            {inscripcion.curso.profesores?.[0]?.profesor?.nombres?.charAt(0) || 'P'}
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-600 truncate">
                        {inscripcion.curso.profesores?.[0]?.profesor
                          ? `${inscripcion.curso.profesores[0].profesor.nombres} ${inscripcion.curso.profesores[0].profesor.apellidos}`
                          : 'Profesor asignado'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}