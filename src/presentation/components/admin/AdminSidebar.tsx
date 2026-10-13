'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Layers,
  KeyRound,
  ArrowLeft,
  Shield,
} from 'lucide-react';
import clsx from 'clsx';

export function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Panel General',
      href: '/admin',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      name: 'Gestión de Usuarios',
      href: '/admin/users',
      icon: Users,
    },
    {
      name: 'Espacios de Trabajo',
      href: '/admin/workspaces',
      icon: Layers,
    },
    {
      name: 'Proveedores SSO',
      href: '/admin/sso',
      icon: KeyRound,
    },
  ];

  const isActive = (item: typeof navItems[0]) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname.startsWith(item.href);
  };

  return (
    <aside className="w-64 h-screen bg-[#F7F8FC] dark:bg-[#232b38] border-r border-[#1F232918] dark:border-[#384967] flex flex-col shrink-0 select-none z-20">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#1F232914] dark:border-[#384967] flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#00bcf0] flex items-center justify-center p-1.5 shadow-sm shrink-0">
          <img src="/openworkspace.svg" alt="OpenWorkspace" className="w-full h-full object-contain" />
        </div>
        <div className="overflow-hidden">
          <h2 className="text-xs font-bold text-[#333333] dark:text-[#e2e9f2] truncate">
            OpenWorkspace Admin
          </h2>
          <div className="flex items-center gap-1 mt-0.5">
            <Shield className="w-3 h-3 text-[#00bcf0]" />
            <span className="text-[10px] text-[#0092d6] dark:text-[#52d1f4] font-semibold">
              Consola del Sistema
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-2.5 py-1 text-[10px] font-semibold text-[#828282] uppercase tracking-wider">
          Administración
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                active
                  ? 'bg-[#e0f8ff] text-[#0092d6] dark:bg-[#3c4557] dark:text-[#52d1f4] font-semibold shadow-xs'
                  : 'text-[#333333] dark:text-[#e2e9f2] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c]',
              )}
            >
              <Icon className={clsx('w-4 h-4', active ? 'text-[#0092d6] dark:text-[#52d1f4]' : 'text-[#828282]')} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Back Link */}
      <div className="p-3 border-t border-[#1F232914] dark:border-[#384967] bg-[#F7F8FC] dark:bg-[#232b38]">
        <Link
          href="/app"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#59647a] dark:text-[#87a0bf] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Workspace</span>
        </Link>
      </div>
    </aside>
  );
}
