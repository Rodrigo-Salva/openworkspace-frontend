'use client';

import React, { useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Mail,
  Copy,
  Check,
  User as UserIcon,
  ShieldAlert,
} from 'lucide-react';
import { AdminUser } from '@/domain/entities/admin.entity';
import { container } from '@/infrastructure/container';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Modal } from '../ui/modal';
import { Avatar } from '../ui/avatar';
import { toast } from 'sonner';

interface AdminUsersTableProps {
  initialUsers: AdminUser[];
}

export function AdminUsersTable({ initialUsers }: AdminUsersTableProps) {
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isCreating, setCreating] = useState(false);

  // Form fields
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Magic link popup state
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.email.toLowerCase().includes(q) ||
      (u.name && u.name.toLowerCase().includes(q))
    );
  });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newPassword.trim()) return;

    setCreating(true);
    try {
      const created = await container.admin.createUser({
        email: newEmail.trim(),
        name: newName.trim() || undefined,
        password: newPassword,
      });
      setUsers([created, ...users]);
      setCreateModalOpen(false);
      setNewEmail('');
      setNewName('');
      setNewPassword('');
      toast.success('Usuario creado exitosamente');
    } catch (err: any) {
      toast.error(err.message || 'Error al crear usuario');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = async (userId: string, email: string) => {
    if (!confirm(`¿Estás seguro de eliminar al usuario ${email}?`)) return;

    try {
      await container.admin.deleteUser(userId);
      setUsers(users.filter((u) => u.id !== userId));
      toast.success('Usuario eliminado');
    } catch {
      toast.error('Error al eliminar usuario');
    }
  };

  const handleGenerateMagicLink = async (email: string) => {
    try {
      const res = await container.admin.generateMagicLink(email);
      setGeneratedLink(res.link);
      toast.success('Magic link generado para ' + email);
    } catch {
      toast.error('Error al generar enlace');
    }
  };

  const handleCopyLink = () => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    toast.success('Enlace copiado al portapapeles');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por email o nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-[#202020] border border-[#1F232918] dark:border-[#373737] rounded-lg outline-none focus:ring-1 focus:ring-[#144ac7] text-[#333333] dark:text-[#e9e9e7]"
          />
        </div>

        <Button
          size="sm"
          onClick={() => setCreateModalOpen(true)}
          className="w-full sm:w-auto text-xs"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Nuevo Usuario
        </Button>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-xl border border-[#1F232918] dark:border-[#373737] bg-white dark:bg-[#191919] shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#F7F8FC] dark:bg-[#202020] border-b border-[#1F232918] dark:border-[#373737] text-[#828282] font-semibold select-none">
              <th className="py-3 px-4">Usuario</th>
              <th className="py-3 px-4">Correo Electrónico</th>
              <th className="py-3 px-4">Workspaces</th>
              <th className="py-3 px-4">Fecha de Registro</th>
              <th className="py-3 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F232910] dark:divide-[#373737]">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-400 text-xs">
                  No se encontraron usuarios
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-[#1F232906] dark:hover:bg-[#2f2f2f]/40 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={u.name || u.email} size="sm" />
                      <div>
                        <p className="font-semibold text-[#333333] dark:text-[#e9e9e7]">
                          {u.name || 'Sin nombre'}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">
                          ID: {u.id.substring(0, 8)}...
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#4d4d4d] dark:text-[#9b9b9b]">
                    {u.email}
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-[#e0e7f8] text-[#113fa9] dark:bg-[#0a2667]/40 dark:text-[#5179d6] px-2 py-0.5 rounded font-semibold text-[11px]">
                      {u.workspaces_count || 0} workspaces
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#828282] dark:text-[#9b9b9b] text-[11px]">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleGenerateMagicLink(u.email)}
                        title="Generar Magic Link de acceso"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-[#113fa9] hover:bg-[#e0e7f8]/50 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id, u.email)}
                        title="Eliminar usuario"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Crear Usuario */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Crear Nuevo Usuario"
        description="Añade un nuevo usuario con credenciales de acceso directo al sistema."
      >
        <form onSubmit={handleCreateUser} className="space-y-3.5">
          <Input
            label="Nombre Completo"
            placeholder="Rodrigo Salva"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Input
            label="Correo Electrónico"
            type="email"
            placeholder="usuario@empresa.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />
          <Input
            label="Contraseña Temporal"
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Crear Usuario
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Magic Link Generado */}
      {generatedLink && (
        <Modal
          isOpen={Boolean(generatedLink)}
          onClose={() => setGeneratedLink(null)}
          title="Magic Link Generado"
          description="Usa este enlace de un solo uso para iniciar sesión directamente con esta cuenta."
        >
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 font-mono text-[11px] break-all select-all text-gray-700 dark:text-gray-300">
              {generatedLink}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setGeneratedLink(null)}>
                Cerrar
              </Button>
              <Button onClick={handleCopyLink} className="gap-1.5">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado' : 'Copiar Enlace'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
