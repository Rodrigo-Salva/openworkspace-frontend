'use client';

import React, { useState } from 'react';
import { Layers, Search, FolderOpen } from 'lucide-react';
import { AdminWorkspace } from '@/domain/entities/admin.entity';

interface AdminWorkspacesTableProps {
  initialWorkspaces: AdminWorkspace[];
}

export function AdminWorkspacesTable({ initialWorkspaces }: AdminWorkspacesTableProps) {
  const [workspaces] = useState<AdminWorkspace[]>(initialWorkspaces);
  const [search, setSearch] = useState('');

  const filtered = workspaces.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.workspace_id.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative w-full sm:w-72">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Buscar por nombre o ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-[#232b38] border border-[#1F232918] dark:border-[#384967] rounded-lg outline-none focus:ring-1 focus:ring-[#00bcf0] text-[#333333] dark:text-[#e2e9f2]"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#1F232918] dark:border-[#384967] bg-white dark:bg-[#1a202c] shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#F7F8FC] dark:bg-[#232b38] border-b border-[#1F232918] dark:border-[#384967] text-[#828282] font-semibold select-none">
              <th className="py-3 px-4">Espacio de Trabajo</th>
              <th className="py-3 px-4">ID del Workspace</th>
              <th className="py-3 px-4">Miembros</th>
              <th className="py-3 px-4">Fecha de Creación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F232910] dark:divide-[#384967]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-400 text-xs">
                  No se encontraron espacios de trabajo
                </td>
              </tr>
            ) : (
              filtered.map((w) => (
                <tr
                  key={w.workspace_id}
                  className="hover:bg-[#1F232906] dark:hover:bg-[#2b394c]/40 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-[#333333] dark:text-[#e2e9f2]">
                        {w.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#59647a] dark:text-[#87a0bf]">
                    {w.workspace_id}
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded font-mono text-[11px]">
                      {w.member_count || 1} miembros
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#828282] dark:text-[#87a0bf] text-[11px]">
                    {new Date(w.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
