'use client';

import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b bg-white">
      <div className="flex h-16 items-center px-6">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold">Sistema PPP</h1>
        </div>

        <div className="ml-auto flex items-center space-x-4">
          {user && (
            <>
              <div className="text-sm">
                <p className="font-medium">{user.nombres} {user.apellidos}</p>
                <p className="text-muted-foreground capitalize">{user.rol}</p>
              </div>
              <Button variant="outline" onClick={logout}>
                Cerrar Sesión
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
