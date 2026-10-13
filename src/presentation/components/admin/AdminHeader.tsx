'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Moon, Sun, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { Avatar } from '../ui/avatar';

interface AdminHeaderProps {
  title: string;
  description?: string;
}

export function AdminHeader({ title, description }: AdminHeaderProps) {
  const { user } = useAuthStore();

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle('dark');
    if (isDark) {
      document.documentElement.setAttribute('data-dark-mode', 'true');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-dark-mode');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <header className="h-14 border-b border-[#1F232914] dark:border-[#384967] bg-white/80 dark:bg-[#1a202c]/80 backdrop-blur-md px-6 flex items-center justify-between z-10 shrink-0">
      <div>
        <h1 className="text-sm font-bold text-[#333333] dark:text-[#e2e9f2] flex items-center gap-2">
          <span>{title}</span>
          <span className="text-[10px] font-semibold bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4] px-2 py-0.5 rounded-full flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            Superadmin
          </span>
        </h1>
        {description && (
          <p className="text-[11px] text-[#828282] dark:text-[#87a0bf] mt-0.5">
            {description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg text-[#828282] hover:text-[#333333] dark:hover:text-[#e2e9f2] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] transition-colors"
          title="Cambiar tema claro/oscuro"
        >
          <Sun className="w-4 h-4 hidden dark:block" />
          <Moon className="w-4 h-4 dark:hidden" />
        </button>

        {/* User preview */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#1F232914] dark:border-[#384967]">
          <Avatar name={user?.name || user?.email || 'A'} size="sm" />
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-[#333333] dark:text-[#e2e9f2] leading-tight">
              {user?.name || 'Administrador'}
            </p>
            <p className="text-[10px] text-[#828282] dark:text-[#87a0bf]">
              {user?.email}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
