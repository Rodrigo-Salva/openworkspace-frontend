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
    <header className="h-14 border-b border-[#1F232914] dark:border-[#373737] bg-white/80 dark:bg-[#191919]/80 backdrop-blur-md px-6 flex items-center justify-between z-10 shrink-0">
      <div>
        <h1 className="text-sm font-bold text-[#333333] dark:text-[#e9e9e7] flex items-center gap-2">
          <span>{title}</span>
          <span className="text-[10px] font-semibold bg-[#e0e7f8] text-[#113fa9] dark:bg-[#0a2667]/40 dark:text-[#5179d6] px-2 py-0.5 rounded-full flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            Superadmin
          </span>
        </h1>
        {description && (
          <p className="text-[11px] text-[#828282] dark:text-[#9b9b9b] mt-0.5">
            {description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg text-[#828282] hover:text-[#333333] dark:hover:text-[#e9e9e7] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] transition-colors"
          title="Cambiar tema claro/oscuro"
        >
          <Sun className="w-4 h-4 hidden dark:block" />
          <Moon className="w-4 h-4 dark:hidden" />
        </button>

        {/* User preview */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#1F232914] dark:border-[#373737]">
          <Avatar name={user?.name || user?.email || 'A'} size="sm" />
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-[#333333] dark:text-[#e9e9e7] leading-tight">
              {user?.name || 'Administrador'}
            </p>
            <p className="text-[10px] text-[#828282] dark:text-[#9b9b9b]">
              {user?.email}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
