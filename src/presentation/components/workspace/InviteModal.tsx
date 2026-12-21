'use client';

import React, { useEffect, useState } from 'react';
import { Mail, Trash2, Clock, Copy, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '../ui/modal';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { container } from '@/infrastructure/container';
import { WorkspaceInvite, WorkspaceMember } from '@/domain/entities/workspace.entity';
import { useAuthStore } from '@/presentation/stores/auth.store';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  workspaceName?: string;
}

const ROLE_OPTIONS = [
  { value: 2, label: 'Administrador' },
  { value: 3, label: 'Miembro' },
  { value: 4, label: 'Invitado' },
];

export function InviteModal({ isOpen, onClose, workspaceId, workspaceName }: InviteModalProps) {
  const { user } = useAuthStore();
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState(3);
  const [isSending, setIsSending] = useState(false);
  const [invites, setInvites] = useState<WorkspaceInvite[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [isLoadingLists, setIsLoadingLists] = useState(false);

  const myRole = members.find((m) => m.email === user?.email)?.role;
  const canManage = myRole === 'owner' || myRole === 'admin';

  const loadLists = async () => {
    if (!workspaceId) return;
    setIsLoadingLists(true);
    try {
      const [invitesRes, membersRes] = await Promise.all([
        container.workspace.listInvites(workspaceId),
        container.workspace.getMembers(workspaceId),
      ]);
      setInvites(invitesRes);
      setMembers(membersRes);
    } catch {
      // Silencioso: la lista es informativa
    } finally {
      setIsLoadingLists(false);
    }
  };

  useEffect(() => {
    if (isOpen) loadLists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, workspaceId]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSending(true);
    try {
      await container.workspace.inviteMember(workspaceId, email.trim(), roleId);
      toast.success(`Invitación enviada a ${email.trim()}`);
      setEmail('');
      loadLists();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo enviar la invitación');
    } finally {
      setIsSending(false);
    }
  };

  const handleRevoke = async (inviteId: string) => {
    try {
      await container.workspace.revokeInvite(workspaceId, inviteId);
      toast.success('Invitación revocada');
      loadLists();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo revocar la invitación');
    }
  };

  const handleRemoveMember = async (memberUuid?: string) => {
    if (!memberUuid) return;
    try {
      await container.workspace.removeMember(workspaceId, memberUuid);
      toast.success('Miembro eliminado del workspace');
      loadLists();
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo quitar al miembro');
    }
  };

  const copyAcceptUrl = (acceptUrl?: string) => {
    if (!acceptUrl) return;
    navigator.clipboard.writeText(acceptUrl);
    toast.success('Enlace de invitación copiado');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Compartir "${workspaceName || 'Workspace'}"`}
      description="Invita a alguien por correo electrónico para colaborar en este espacio de trabajo."
      maxWidth="lg"
    >
      <form onSubmit={handleInvite} className="flex items-end gap-2 mb-4">
        <div className="flex-1">
          <Input
            type="email"
            required
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <select
          value={roleId}
          onChange={(e) => setRoleId(Number(e.target.value))}
          className="text-sm px-2.5 py-2 border border-[var(--line-border,#bdbdbd)] dark:border-[#4d4d4d] rounded-lg bg-white dark:bg-[#191919] text-[#21232a] dark:text-[#e9e9e7] focus:outline-none focus:ring-2 focus:ring-[#144ac7]"
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <Button type="submit" isLoading={isSending} className="gap-1.5">
          <Mail className="w-3.5 h-3.5" />
          Invitar
        </Button>
      </form>

      <div className="space-y-4 max-h-80 overflow-y-auto">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 mb-2">
            <Clock className="w-3.5 h-3.5" /> Invitaciones pendientes
          </h4>
          {invites.length === 0 && !isLoadingLists && (
            <p className="text-xs text-gray-400">No hay invitaciones pendientes.</p>
          )}
          <ul className="space-y-1.5">
            {invites.map((i) => (
              <li
                key={i.inviteId}
                className="flex items-center justify-between text-xs bg-gray-50 dark:bg-gray-800/60 rounded-lg px-3 py-2"
              >
                <div className="truncate">
                  <span className="font-medium text-gray-800 dark:text-gray-200">{i.email}</span>
                  <span
                    className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      i.status === 'expired'
                        ? 'bg-red-100 text-red-600'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {i.status === 'expired' ? 'expirada' : 'pendiente'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {i.acceptUrl && (
                    <button
                      onClick={() => copyAcceptUrl(i.acceptUrl)}
                      className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      title="Copiar enlace"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleRevoke(i.inviteId)}
                    className="p-1 text-gray-400 hover:text-red-500"
                    title="Revocar invitación"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 mb-2">
            <Users className="w-3.5 h-3.5" /> Miembros actuales
          </h4>
          <ul className="space-y-1.5">
            {members.map((m) => (
              <li
                key={m.uid}
                className="flex items-center justify-between text-xs bg-gray-50 dark:bg-gray-800/60 rounded-lg px-3 py-2"
              >
                <div className="truncate">
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {m.name || m.email}
                  </span>
                  <span className="ml-2 text-gray-400">{m.role}</span>
                </div>
                {canManage && m.role !== 'owner' && (
                  <button
                    onClick={() => handleRemoveMember(m.uuid)}
                    className="p-1 text-gray-400 hover:text-red-500 shrink-0"
                    title="Quitar miembro"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Modal>
  );
}
