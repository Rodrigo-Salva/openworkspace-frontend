'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Server, Shield, Database, Users, Layers, KeyRound, ShieldAlert } from 'lucide-react';
import { AdminHeader } from '@/presentation/components/admin/AdminHeader';
import { AdminStatsCards } from '@/presentation/components/admin/AdminStatsCards';
import { AdminStats } from '@/domain/entities/admin.entity';
import { container } from '@/infrastructure/container';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessError, setAccessError] = useState<string | null>(null);

  useEffect(() => {
    container.admin
      .getStats()
      .then(setStats)
      .catch((err) => {
        setAccessError(
          err?.message || 'No se pudieron cargar las métricas del servidor.',
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <>
      <AdminHeader
        title="Panel de Control del Servidor"
        description="Métricas globales, gestión de usuarios, espacios y servicios de OpenWorkspace Cloud."
      />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="w-8 h-8 text-[#00bcf0]" />
          </div>
        ) : accessError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-2">
            <ShieldAlert className="w-8 h-8 text-red-500" />
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">Acceso restringido</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm">{accessError}</p>
          </div>
        ) : stats ? (
          <>
            {/* Metric Cards */}
            <AdminStatsCards stats={stats} />

            {/* Quick Links Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/admin/users"
                className="p-5 bg-white dark:bg-[#232b38] rounded-xl border border-[#1F232918] dark:border-[#384967] shadow-xs hover:border-[#00bcf0] dark:hover:border-[#00bcf0] transition-colors group flex flex-col justify-between"
              >
                <div>
                  <div className="p-2 rounded-lg bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4] w-fit mb-3">
                    <Users className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-[#333333] dark:text-[#e2e9f2]">
                    Administrar Usuarios
                  </h3>
                  <p className="text-[11px] text-[#828282] dark:text-[#87a0bf] mt-1">
                    Crea nuevos usuarios, genera Magic Links de acceso o gestiona roles y estados.
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-[#0092d6] dark:text-[#52d1f4] mt-4 gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Ir a usuarios</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>

              <Link
                href="/admin/workspaces"
                className="p-5 bg-white dark:bg-[#232b38] rounded-xl border border-[#1F232918] dark:border-[#384967] shadow-xs hover:border-[#00bcf0] dark:hover:border-[#00bcf0] transition-colors group flex flex-col justify-between"
              >
                <div>
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 w-fit mb-3">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-[#333333] dark:text-[#e2e9f2]">
                    Espacios de Trabajo
                  </h3>
                  <p className="text-[11px] text-[#828282] dark:text-[#87a0bf] mt-1">
                    Visualiza todos los workspaces de la organización, sus miembros y documentos.
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-4 gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Ver espacios</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>

              <Link
                href="/admin/sso"
                className="p-5 bg-white dark:bg-[#232b38] rounded-xl border border-[#1F232918] dark:border-[#384967] shadow-xs hover:border-[#00bcf0] dark:hover:border-[#00bcf0] transition-colors group flex flex-col justify-between"
              >
                <div>
                  <div className="p-2 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400 w-fit mb-3">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-[#333333] dark:text-[#e2e9f2]">
                    Autenticación SSO
                  </h3>
                  <p className="text-[11px] text-[#828282] dark:text-[#87a0bf] mt-1">
                    Configura proveedores SAML 2.0 y OIDC empresariales para inicio de sesión unificado.
                  </p>
                </div>
                <div className="flex items-center text-xs font-semibold text-purple-600 dark:text-purple-400 mt-4 gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Configurar SSO</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            </div>

            {/* Infrastructure Specs */}
            <div className="p-5 bg-white dark:bg-[#232b38] rounded-xl border border-[#1F232918] dark:border-[#384967] shadow-xs">
              <h3 className="text-xs font-bold text-[#333333] dark:text-[#e2e9f2] mb-3 flex items-center gap-2">
                <Server className="w-4 h-4 text-[#00bcf0]" />
                Estado de la Infraestructura
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3 bg-[#F7F8FC] dark:bg-[#1a202c] rounded-lg">
                  <p className="text-gray-400 text-[10px] uppercase font-semibold">Backend</p>
                  <p className="font-bold text-[#333333] dark:text-[#e2e9f2] mt-0.5">NestJS + Fastify/WS</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400">Puerto 3001 (Activo)</p>
                </div>
                <div className="p-3 bg-[#F7F8FC] dark:bg-[#1a202c] rounded-lg">
                  <p className="text-gray-400 text-[10px] uppercase font-semibold">Base de Datos</p>
                  <p className="font-bold text-[#333333] dark:text-[#e2e9f2] mt-0.5">PostgreSQL 16</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400">pgvector habilitado</p>
                </div>
                <div className="p-3 bg-[#F7F8FC] dark:bg-[#1a202c] rounded-lg">
                  <p className="text-gray-400 text-[10px] uppercase font-semibold">Storage</p>
                  <p className="font-bold text-[#333333] dark:text-[#e2e9f2] mt-0.5">MinIO S3</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400">Puerto 9000 (Activo)</p>
                </div>
                <div className="p-3 bg-[#F7F8FC] dark:bg-[#1a202c] rounded-lg">
                  <p className="text-gray-400 text-[10px] uppercase font-semibold">Colaboración</p>
                  <p className="font-bold text-[#333333] dark:text-[#e2e9f2] mt-0.5">Yjs CRDT / WS</p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400">/ws/v2 en tiempo real</p>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </>
  );
}
