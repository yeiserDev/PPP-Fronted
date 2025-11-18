'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { ROLES } from '@/lib/constants';

interface NavItem {
  title: string;
  href: string;
  roles: string[];
}

const navItems: NavItem[] = [
  // Admin
  { title: 'Usuarios', href: '/admin/usuarios', roles: [ROLES.ADMIN] },
  { title: 'Supervisores', href: '/admin/supervisores', roles: [ROLES.ADMIN] },

  // Estudiante
  { title: 'Mis Solicitudes', href: '/estudiante/solicitudes', roles: [ROLES.ESTUDIANTE] },
  { title: 'Nueva Solicitud', href: '/estudiante/solicitudes/nueva', roles: [ROLES.ESTUDIANTE] },
  { title: 'Mis Prácticas', href: '/estudiante/practicas', roles: [ROLES.ESTUDIANTE] },

  // Coordinador
  { title: 'Validaciones', href: '/coordinador/validaciones', roles: [ROLES.COORDINADOR] },
  { title: 'Seguimiento', href: '/coordinador/seguimiento', roles: [ROLES.COORDINADOR] },
  { title: 'Resoluciones', href: '/coordinador/resoluciones', roles: [ROLES.COORDINADOR] },

  // Supervisor
  { title: 'Mis Estudiantes', href: '/supervisor/mis-estudiantes', roles: [ROLES.SUPERVISOR] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const filteredNavItems = navItems.filter(item =>
    user && item.roles.includes(user.rol)
  );

  return (
    <aside className="w-64 border-r bg-white">
      <nav className="space-y-1 p-4">
        {filteredNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'block rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              pathname === item.href
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            {item.title}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
