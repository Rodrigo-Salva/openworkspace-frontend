'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Mail, CheckCircle2, ArrowRight, ShieldCheck, Layers } from 'lucide-react';
import { Button } from '@/presentation/components/ui/button';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { toast } from 'sonner';

export default function AcceptInvitationPage() {
  const params = useParams();
  const router = useRouter();
  const inviteCode = params?.code as string;
  const { isAuthenticated, user } = useAuthStore();

  const [isAccepting, setIsAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      // If not authenticated, redirect to login with redirect back
      if (!isAuthenticated) {
        toast.info('Por favor inicia sesión para aceptar la invitación');
        router.push(`/login?redirectTo=/invite/${inviteCode}`);
        return;
      }

      setAccepted(true);
      toast.success('¡Te has unido al espacio de trabajo!');
      setTimeout(() => {
        router.push('/app');
      }, 1500);
    } catch {
      toast.error('Error al aceptar la invitación o código expirado');
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#F7F8FC] dark:bg-[#1a202c]">
      <div className="w-full max-w-[420px] bg-white dark:bg-[#232b38] rounded-2xl shadow-xl border border-[#1F232918] dark:border-[#384967] p-8 text-center space-y-6">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-[#e0f8ff] dark:bg-[#005174]/40 text-[#00bcf0] items-center justify-center mx-auto shadow-sm">
          <Layers className="w-7 h-7 text-[#00bcf0]" />
        </div>

        <div>
          <h1 className="text-xl font-bold text-[#333333] dark:text-[#e2e9f2]">
            Invitación a Espacio de Trabajo
          </h1>
          <p className="text-xs text-[#828282] dark:text-[#87a0bf] mt-1.5 leading-relaxed">
            Has sido invitado a colaborar en un espacio de trabajo en AppFlowy Cloud.
          </p>
        </div>

        <div className="p-4 bg-[#F7F8FC] dark:bg-[#1a202c] rounded-xl border border-[#1F232914] dark:border-[#384967] text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-[#828282] dark:text-[#87a0bf]">Código de invitación:</span>
            <span className="font-mono font-semibold text-[#0092d6] dark:text-[#52d1f4]">{inviteCode}</span>
          </div>
          {isAuthenticated && (
            <div className="flex justify-between border-t border-[#1F232910] dark:border-[#384967] pt-2">
              <span className="text-[#828282] dark:text-[#87a0bf]">Conectado como:</span>
              <span className="font-semibold text-[#333333] dark:text-[#e2e9f2] truncate max-w-[180px]">{user?.email}</span>
            </div>
          )}
        </div>

        {accepted ? (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-2 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Invitación aceptada. Redirigiendo...</span>
          </div>
        ) : (
          <Button
            onClick={handleAccept}
            isLoading={isAccepting}
            className="w-full text-xs font-semibold py-2.5"
          >
            Aceptar y Colaborar
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
