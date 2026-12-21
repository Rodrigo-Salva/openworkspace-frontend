'use client';

import React from 'react';
import { Users, Layers, FileText, HardDrive } from 'lucide-react';
import { AdminStats } from '@/domain/entities/admin.entity';

interface AdminStatsCardsProps {
  stats: AdminStats;
}

export function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const formatBytes = (bytesStr: string) => {
    const bytes = Number(bytesStr) || 0;
    if (bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(2)} GB`;
  };

  const cards = [
    {
      title: 'Usuarios Registrados',
      value: stats.total_users,
      icon: Users,
      color: 'bg-[#e0e7f8] text-[#113fa9] dark:bg-[#0a2667]/40 dark:text-[#5179d6]',
      sub: 'Cuentas activas en PostgreSQL',
    },
    {
      title: 'Espacios de Trabajo',
      value: stats.total_workspaces,
      icon: Layers,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
      sub: 'Workspaces colaborativos',
    },
    {
      title: 'Páginas y Vistas',
      value: stats.total_views,
      icon: FileText,
      color: 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400',
      sub: `${stats.total_collabs} documentos CRDT Yjs`,
    },
    {
      title: 'Almacenamiento S3',
      value: formatBytes(stats.total_storage_bytes),
      icon: HardDrive,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
      sub: `${stats.total_files} archivos en MinIO`,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-5 bg-white dark:bg-[#202020] rounded-xl border border-[#1F232914] dark:border-[#373737] shadow-xs flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#828282] dark:text-[#9b9b9b]">
                {card.title}
              </span>
              <div className={`p-2 rounded-lg ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-[#333333] dark:text-[#e9e9e7] tracking-tight">
                {card.value}
              </h3>
              <p className="text-[11px] text-[#828282] dark:text-[#9b9b9b] mt-1">
                {card.sub}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
