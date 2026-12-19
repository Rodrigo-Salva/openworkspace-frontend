'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle2, ArrowRight, Layers, AlertTriangle } from 'lucide-react';
import { Button } from '@/presentation/components/ui/button';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { container } from '@/infrastructure/container';
import { toast } from 'sonner';

interface InviteInfo {
  email: string;
  status: string;
  workspaceId: string;
  workspaceName: string;
  inviterName: string;
  expiresAt: string;
}

export default function AcceptInvitationPage() {
  const params = useParams();
  const router = useRouter();
  const inviteToken = params?.code as string;
  const { isAuthenticated, user, isLoading: isAuthLoading } = useAuthStore();

  const [invite, setInvite] = useState<InviteInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!inviteToken) return;
    container.workspace
      .getInviteInfo(inviteToken)
      .then((data) => setInvite(data))
      .catch((err) => setLoadError(err?.message || 'Invitación no encontrada o inválida'))
      .finally(() => setIsLoadingInfo(false));
  }, [inviteToken]);

  const handleAccept = async () => {
    if (!invite) return;
    setIsAccepting(true);
    try {
      if (!isAuthenticated) {
        toast.info('Por favor inicia sesión para aceptar la invitación');
        router.push(`/login?redirectTo=/invite/${inviteToken}`);
        return;
      }

      const result = await container.workspace.acceptInvite(inviteToken);
      setAccepted(true);
      toast.success(`¡Te has unido a "${result.workspaceName}"!`);
      setTimeout(() => {
        router.push(`/app/${result.workspaceId}`);
      }, 1200);
    } catch (err: any) {
      toast.error(err?.message || 'Error al aceptar la invitación o código expirado');
    } finally {
      setIsAccepting(false);
    }
  };

  const isUsable = invite && invite.status === 'pending';
  const emailMismatch =
    isAuthenticated && invite && user?.email && user.email.toLowerCase() !== invite.email.toLowerCase();

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#F7F8FC] dark:bg-[#1a202c]">
      <div className="w-full max-w-[420px] bg-white dark:bg-[#232b38] rounded-2xl shadow-xl border border-[#1F232918] dark:border-[#384967] p-8 text-center space-y-6">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-[#e0f8ff] dark:bg-[#005174]/40 text-[#00bcf0] items-center justify-center mx-auto shadow-sm">
          <Layers className="w-7 h-7 text-[#00bcf0]" />
        </div>

        {isLoadingInfo || isAuthLoading ? (
          <p className="text-xs text-[#828282] dark:text-[#87a0bf]">Cargando invitación...</p>
        ) : loadError || !invite ? (
          <div>
            <h1 className="text-xl font-bold text-[#333333] dark:text-[#e2e9f2]">Invitación inválida</h1>
            <p className="text-xs text-[#828282] dark:text-[#87a0bf] mt-1.5 leading-relaxed flex items-center justify-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              {loadError}
            </p>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-xl font-bold text-[#333333] dark:text-[#e2e9f2]">
                Invitación a Espacio de Trabajo
              </h1>
              <p className="text-xs text-[#828282] dark:text-[#87a0bf] mt-1.5 leading-relaxed">
                <strong>{invite.inviterName}</strong> te invitó a colaborar en{' '}
                <strong>&ldquo;{invite.workspaceName}&rdquo;</strong> en OpenWorkspace.
              </p>
            </div>

            <div className="p-4 bg-[#F7F8FC] dark:bg-[#1a202c] rounded-xl border border-[#1F232914] dark:border-[#384967] text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#828282] dark:text-[#87a0bf]">Invitación para:</span>
                <span className="font-mono font-semibold text-[#0092d6] dark:text-[#52d1f4]">
                  {invite.email}
                </span>
              </div>
              {isAuthenticated && (
                <div className="flex justify-between border-t border-[#1F232910] dark:border-[#384967] pt-2">
                  <span className="text-[#828282] dark:text-[#87a0bf]">Conectado como:</span>
                  <span className="font-semibold text-[#333333] dark:text-[#e2e9f2] truncate max-w-[180px]">
                    {user?.email}
                  </span>
                </div>
              )}
            </div>

            {!isUsable && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-700 dark:text-amber-300 text-xs font-semibold">
                Esta invitación ya fue {invite.status === 'accepted' ? 'utilizada' : invite.status === 'revoked' ? 'revocada' : 'expirada'}.
              </div>
            )}

            {emailMismatch && isUsable && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl text-amber-700 dark:text-amber-300 text-xs font-semibold">
                Esta invitación fue enviada a {invite.email}. Inicia sesión con esa cuenta para aceptarla.
              </div>
            )}

            {accepted ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-2 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Invitación aceptada. Redirigiendo...</span>
              </div>
            ) : (
              isUsable && (
                <Button
                  onClick={handleAccept}
                  isLoading={isAccepting}
                  disabled={Boolean(emailMismatch)}
                  className="w-full text-xs font-semibold py-2.5"
                >
                  Aceptar y Colaborar
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
