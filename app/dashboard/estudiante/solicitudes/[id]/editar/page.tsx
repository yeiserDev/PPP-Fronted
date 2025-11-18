'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import LoadingSpinner from '@/components/common/LoadingSpinner';

export default function EditarSolicitudPage() {
  const router = useRouter();
  const params = useParams();
  const solicitudId = params.id as string;

  useEffect(() => {
    // Redirigir a la página de detalle que ya tiene la funcionalidad de editar
    router.replace(`/dashboard/estudiante/solicitudes/${solicitudId}`);
  }, [solicitudId, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
}
