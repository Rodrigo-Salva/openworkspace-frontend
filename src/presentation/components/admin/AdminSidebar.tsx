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
    <aside className="w-64 h-screen bg-[#F7F8FC] dark:bg-[#202020] border-r border-[#1F232918] dark:border-[#373737] flex flex-col shrink-0 select-none z-20">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#1F232914] dark:border-[#373737] flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#144ac7] flex items-center justify-center p-1.5 shadow-sm shrink-0">
          <img src="/worksabero-icon.png" alt="WorkSabero" className="w-full h-full object-contain" />
        </div>
        <div className="overflow-hidden">
          <h2 className="text-xs font-bold text-[#333333] dark:text-[#e9e9e7] truncate">
            WorkSabero Admin
          </h2>
          <div className="flex items-center gap-1 mt-0.5">
            <Shield className="w-3 h-3 text-[#144ac7]" />
            <span className="text-[10px] text-[#113fa9] dark:text-[#5179d6] font-semibold">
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
                  ? 'bg-[#e0e7f8] text-[#113fa9] dark:bg-[#373737] dark:text-[#5179d6] font-semibold shadow-xs'
                  : 'text-[#333333] dark:text-[#e9e9e7] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f]',
              )}
            >
              <Icon className={clsx('w-4 h-4', active ? 'text-[#113fa9] dark:text-[#5179d6]' : 'text-[#828282]')} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Back Link */}
      <div className="p-3 border-t border-[#1F232914] dark:border-[#373737] bg-[#F7F8FC] dark:bg-[#202020]">
        <Link
          href="/app"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#4d4d4d] dark:text-[#9b9b9b] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Workspace</span>
        </Link>
      </div>
    </aside>
  );
}
