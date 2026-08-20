// app/(components)/EstudianteSidebar.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/app/src/lib/store/authStore';
import {
  LayoutDashboard,
  BookOpen,
  HandCoins,
  Video,
  Award,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import FullScreenLoading from '@/app/(components)/FullScreenLoading';



const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/cursos', label: 'Cursos', icon: BookOpen },
  { href: '/estudiante/mis-pagos', label: 'Mis Pagos', icon: HandCoins },
  //{ href: '/estudiante/clases-en-vivo', label: 'Clases en vivo', icon: Video },
  { href: '/estudiante/certificados', label: 'Certificados', icon: Award }
];

export default function EstudianteSidebar() {
  const pathname = usePathname();
  const router = useRouter();
   
  const [abiertoMovil, setAbiertoMovil] = useState(false);

    const { isLoading } = useAuthStore();

  const handleLogout = () => {
    useAuthStore.getState().logout();
    router.push('/auth/login');
  };


   if (isLoading) {
    return <FullScreenLoading text="Verificando tu sesión..." />;
  }

  const contenidoNav = (
    <>
      <div className="flex items-center gap-3 px-6 py-9 border-b border-white/10">
        <img src="/logo.png" alt="Logo" className="h-10 w-10 object-contain flex-shrink-0" />
        <span className="font-bold text-lg leading-tight">
          Ministerio
          <br />
          Laico
        </span>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const activo = pathname === href || pathname?.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setAbiertoMovil(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activo
                  ? 'bg-yellow-400 text-green-900'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-6 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-red-500/20 hover:text-red-100 transition-colors w-full"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Cerrar Sesión
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Botón hamburguesa - solo en móvil */}
      <button
        onClick={() => setAbiertoMovil(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-green-800 text-white p-2 rounded-lg shadow-lg"
        aria-label="Abrir menú"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Sidebar fijo - desktop */}
      <aside className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:w-50 bg-gradient-to-b from-green-800 to-green-900 text-white z-40">
        {contenidoNav}
      </aside>

      {/* Overlay + drawer - móvil */}
      {abiertoMovil && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setAbiertoMovil(false)}
          />
          <aside className="relative flex flex-col w-64 bg-gradient-to-b from-green-800 to-green-900 text-white h-full">
            <button
              onClick={() => setAbiertoMovil(false)}
              className="absolute top-4 right-4 text-white/80 hover:text-white"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            {contenidoNav}
          </aside>
        </div>
      )}
    </>
  );
}